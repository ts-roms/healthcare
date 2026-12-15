import { Inject, Injectable } from "@nestjs/common";
import { AuditService } from "@healthcare/audit";
import {
  type Actor,
  asPgError,
  BusinessRuleError,
  ConflictError,
  DATABASE,
  type Database,
  NotFoundError,
  PgErrorCode,
  toCsv,
  VersionConflictError,
} from "@healthcare/core";
import { and, asc, eq } from "drizzle-orm";
import { askQuestion } from "../ask/ask-catalogue";
import { AskService } from "../ask/ask.service";
import { assistantVoiceCommand, type VoiceCommandStep } from "./voice-command.schema";
import type { z } from "zod";
import type { voiceCommandSchema } from "./voice-command.dto";

export type VoiceCommandInput = z.infer<typeof voiceCommandSchema>;

/** A phrase as it is compared: lower case letters, digits and single spaces, without a leading "open" (the staff app does the same). */
export function normaliseCommandPhrase(text: string): string {
  const plain = text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
  return plain.replace(/^(?:please |pls )?(?:open|go to|go|show|take me to|launch|buksan|punta sa|punta) /, "").trim();
}

const view = (row: typeof assistantVoiceCommand.$inferSelect) => ({
  id: row.id,
  phrase: row.phrase,
  title: row.title,
  kind: row.kind,
  href: row.href,
  steps: row.steps,
  active: row.active,
  version: row.version,
});

/**
 * The organization's own phrases for opening a screen or running a report (docs/domains/assistant.md, "Commands").
 * Administrators define them; nothing here reads a figure. A report is only a list of Ask's catalogue questions, which
 * the staff app asks one by one as the person speaking, so each answer keeps that person's permissions and audit.
 */
@Injectable()
export class VoiceCommandService {
  constructor(
    @Inject(DATABASE) private readonly db: Database,
    private readonly audit: AuditService,
    private readonly ask: AskService,
  ) {}

  /** The active commands, for everyone who may ask (the staff app matches what is said against them). */
  async active(actor: Actor) {
    const rows = await this.db
      .select()
      .from(assistantVoiceCommand)
      .where(and(eq(assistantVoiceCommand.organizationId, actor.organizationId), eq(assistantVoiceCommand.active, true)))
      .orderBy(asc(assistantVoiceCommand.phrase));
    return rows.map(view);
  }

  /** Every command, switched off ones too, for the administrator's page. */
  async all(actor: Actor) {
    const rows = await this.db
      .select()
      .from(assistantVoiceCommand)
      .where(eq(assistantVoiceCommand.organizationId, actor.organizationId))
      .orderBy(asc(assistantVoiceCommand.phrase), asc(assistantVoiceCommand.createdAt));
    return rows.map(view);
  }

  async create(actor: Actor, input: VoiceCommandInput) {
    const values = this.valid(input);
    try {
      return await this.db.transaction(async (tx) => {
        const [row] = await tx
          .insert(assistantVoiceCommand)
          .values({ organizationId: actor.organizationId, ...values, createdBy: actor.userId, updatedBy: actor.userId })
          .returning();
        await this.audit.record(tx, actor, {
          action: "assistant.voice-command.create",
          resourceType: "assistant_voice_command",
          resourceId: row!.id,
          metadata: { phrase: values.phrase, kind: values.kind, steps: values.steps.length },
        });
        return view(row!);
      });
    } catch (error) {
      if (asPgError(error)?.code === PgErrorCode.uniqueViolation)
        throw new ConflictError("Another command already uses that phrase.", undefined, "phrase_in_use");
      throw error;
    }
  }

  async update(actor: Actor, id: string, input: VoiceCommandInput & { expectedVersion: number }) {
    const values = this.valid(input);
    try {
      return await this.db.transaction(async (tx) => {
        const [current] = await tx
          .select()
          .from(assistantVoiceCommand)
          .where(and(eq(assistantVoiceCommand.id, id), eq(assistantVoiceCommand.organizationId, actor.organizationId)))
          .for("update");
        if (!current) throw new NotFoundError("Voice command");
        if (current.version !== input.expectedVersion) throw new VersionConflictError("Voice command", input.expectedVersion);
        const [row] = await tx
          .update(assistantVoiceCommand)
          .set({ ...values, version: current.version + 1, updatedBy: actor.userId, updatedAt: new Date() })
          .where(eq(assistantVoiceCommand.id, id))
          .returning();
        await this.audit.record(tx, actor, {
          action: "assistant.voice-command.update",
          resourceType: "assistant_voice_command",
          resourceId: id,
          metadata: { phrase: values.phrase, kind: values.kind, steps: values.steps.length, active: values.active, version: row!.version },
        });
        return view(row!);
      });
    } catch (error) {
      if (asPgError(error)?.code === PgErrorCode.uniqueViolation)
        throw new ConflictError("Another command already uses that phrase.", undefined, "phrase_in_use");
      throw error;
    }
  }

  /**
   * A report command's figures as one CSV: its questions are asked as the caller (each with its own permissions, withheld
   * wording and audit, exactly as in the Ask chat) and written one row per figure, with a row saying so when a question's
   * figures are withheld or unavailable. Counts, amounts and item names only, never a patient. The download is audited
   * with the command and the outcome of each question, never the figures.
   */
  async exportCsv(actor: Actor, id: string): Promise<{ filename: string; body: Buffer }> {
    const [command] = await this.db
      .select()
      .from(assistantVoiceCommand)
      .where(and(eq(assistantVoiceCommand.id, id), eq(assistantVoiceCommand.organizationId, actor.organizationId), eq(assistantVoiceCommand.active, true)));
    if (!command || command.kind !== "report") throw new NotFoundError("Report command");
    const rows: Array<Array<string | number | null>> = [
      ["Report", "Question", "Period", "Compared with", "Scope", "Status", "Figure", "Value", "Previous", "Change"],
    ];
    const outcomes: string[] = [];
    // One at a time: each is an answer of its own, audited as the Ask chat's are.
    for (const step of command.steps) {
      const answer = await this.ask.answer(actor, { questionId: step.questionId, period: step.period, compare: step.compare });
      outcomes.push(`${step.questionId}:${answer.status}`);
      const lead = [command.title, answer.question.title, answer.period?.text ?? "", answer.comparison?.text ?? "", answer.scope.name, answer.status];
      if (answer.status !== "answered" || answer.rows.length === 0) rows.push([...lead, answer.sentence, "", "", ""]);
      else for (const row of answer.rows) rows.push([...lead, row.label, row.value, row.previous ?? "", row.change?.text ?? ""]);
    }
    await this.audit.recordStandalone(actor, {
      action: "assistant.voice-command.export",
      resourceType: "assistant_voice_command",
      resourceId: id,
      metadata: { phrase: command.phrase, steps: command.steps.length, outcomes },
    });
    const slug = command.phrase.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "report";
    return { filename: `${slug}-${new Date().toISOString().slice(0, 10)}.csv`, body: Buffer.from(toCsv(rows), "utf-8") };
  }

  /** The row's values, after the rules the database cannot hold: a number-only phrase, an unknown question, a period the question does not take. */
  private valid(input: VoiceCommandInput) {
    const phrase = normaliseCommandPhrase(input.phrase);
    if (phrase.length < 2 || phrase.length > 40 || !/\p{L}/u.test(phrase)) {
      throw new BusinessRuleError("Use 2 to 40 characters with at least one letter: numbers alone are read as patient numbers.", "invalid_phrase");
    }
    if (input.kind === "screen") {
      if (!input.href) throw new BusinessRuleError("A screen command names its screen.", "screen_required");
      return { phrase, title: input.title, kind: "screen" as const, href: input.href, steps: [] as VoiceCommandStep[], active: input.active };
    }
    if (!input.steps?.length) throw new BusinessRuleError("A report names one to six questions.", "questions_required");
    const steps = input.steps.map((s): VoiceCommandStep => {
      const question = askQuestion(s.questionId);
      if (!question) throw new BusinessRuleError("That question is not one Ask answers.", "unknown_question");
      if (s.compare && !question.comparable) throw new BusinessRuleError(`${question.title} cannot be compared with another period.`, "compare_not_allowed");
      if (s.period && question.period === "none") throw new BusinessRuleError(`${question.title} does not take a period.`, "period_not_allowed");
      return { questionId: s.questionId, ...(s.period ? { period: s.period } : {}), ...(s.compare ? { compare: s.compare } : {}) };
    });
    return { phrase, title: input.title, kind: "report" as const, href: null, steps, active: input.active };
  }
}
