import { COMPARE_MODES, PERIOD_KEY } from "@healthcare/core";
import { createZodDto } from "nestjs-zod";
import { z } from "zod";

const step = z.object({
  questionId: z.string().regex(/^[a-z0-9][a-z0-9.-]{1,80}$/),
  period: z.string().regex(PERIOD_KEY, "A period key").optional(),
  compare: z.enum(COMPARE_MODES).optional(),
});

const fields = z.object({
  phrase: z.string().trim().min(2).max(80),
  title: z.string().trim().min(1).max(80),
  active: z.boolean().default(true),
  /** What it does: open a screen of the staff app, or run a report. */
  kind: z.enum(["screen", "report"]),
  /** A screen's address such as /billing (never a full URL). */
  href: z
    .string()
    .regex(/^\/[^/]/, "A screen address such as /billing")
    .max(200)
    .optional(),
  /** A report's questions, from Ask's catalogue. */
  steps: z.array(step).max(6).optional(),
});

/** A screen command names its screen and no questions; a report names one to six questions and no screen. */
const rule = (value: z.infer<typeof fields>, ctx: z.RefinementCtx) => {
  if (value.kind === "screen" && (!value.href || (value.steps?.length ?? 0) > 0))
    ctx.addIssue({ code: "custom", path: ["href"], message: "A screen command names its screen." });
  if (value.kind === "report" && (value.href || !value.steps?.length))
    ctx.addIssue({ code: "custom", path: ["steps"], message: "A report names one to six questions." });
};

export const voiceCommandSchema = fields.superRefine(rule);
export class VoiceCommandDto extends createZodDto(voiceCommandSchema) {}

export const voiceCommandUpdateSchema = fields.extend({ expectedVersion: z.number().int().positive() }).superRefine(rule);
export class VoiceCommandUpdateDto extends createZodDto(voiceCommandUpdateSchema) {}
