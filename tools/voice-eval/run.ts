/**
 * Voice evaluation (docs/runbooks/voice-evaluation.md): sends recorded test phrases through the API's own speech routes
 * and the assistant's question reader, and reports how many words were wrong, how many key terms (names, drugs, doses)
 * were heard and how many phrases were taken as the question they were meant to be.
 *
 *   node -r @swc-node/register tools/voice-eval/run.ts <folder with manifest.json> [--json report.json] [--min-understood 0.9] [--check]
 *
 * Environment: VOICE_EVAL_API (default http://localhost:3333/api/v1), VOICE_EVAL_EMAIL and VOICE_EVAL_PASSWORD (a staff
 * account without two-step verification that holds voice.use, assistant.ask and, for dictation cases, encounter.write),
 * VOICE_EVAL_FACILITY_ID (the facility the questions are read at) and, if the account belongs to several, VOICE_EVAL_ORGANIZATION_ID.
 * Use invented phrases and invented names only: never a real patient's name or details.
 */
import { readFileSync, existsSync } from "node:fs";
import { dirname, extname, join, resolve } from "node:path";
import { z } from "zod";
import { type CaseResult, keyTermsHeard, sameWords, summariseRun, wordErrorRate } from "../../libs/voice/src/evaluation";

const caseSchema = z.object({
  id: z.string().min(1),
  /** The recording, relative to the manifest: .webm, .ogg, .mp4/.m4a or .wav, 650 KB at most. */
  file: z.string().min(1),
  /** What was said, as it should be heard. */
  says: z.string().min(1),
  language: z.enum(["en-PH", "fil-PH"]).default("en-PH"),
  /** A label the report groups by: "english", "taglish", "drug-names", "numbers"… */
  group: z.string().default("all"),
  /** `question` goes through the question route; `dictation` through the note dictation route (longer text, other prompt). */
  purpose: z.enum(["question", "dictation"]).default("question"),
  /** Names, drugs and doses that must be heard (one slip allowed per five letters). */
  keyTerms: z.array(z.string()).default([]),
  /** The question the reader should take the heard words as; leave out for cases that are not questions. */
  asks: z.object({ questionId: z.string(), period: z.string().optional(), compare: z.string().optional() }).optional(),
});
const manifestSchema = z.object({ cases: z.array(caseSchema).min(1) });
type Case = z.infer<typeof caseSchema>;

const MIME: Record<string, string> = { ".webm": "audio/webm", ".ogg": "audio/ogg", ".mp4": "audio/mp4", ".m4a": "audio/mp4", ".wav": "audio/wav" };
const MAX_BYTES = 650_000;
/** Requests a minute the routes allow a person; the tool stays under with room to spare. */
const PER_MINUTE = { question: 20, dictation: 10 } as const;

function argValue(name: string): string | undefined {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : undefined;
}
const flag = (name: string) => process.argv.includes(name);
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const pct = (n: number | null) => (n === null ? "—" : `${(n * 100).toFixed(0)}%`);

async function call<T>(base: string, path: string, init: { token?: string; facility?: string; body?: unknown }): Promise<{ status: number; body: T }> {
  const response = await fetch(`${base}${path}`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(init.token ? { authorization: `Bearer ${init.token}` } : {}),
      ...(init.facility ? { "x-facility-id": init.facility } : {}),
    },
    body: JSON.stringify(init.body ?? {}),
  });
  return { status: response.status, body: (await response.json().catch(() => ({}))) as T };
}

async function main() {
  const folder = process.argv[2];
  if (!folder || folder.startsWith("--")) throw new Error("Usage: run.ts <folder with manifest.json> [--json report.json] [--min-understood 0.9] [--check]");
  const manifestPath = join(resolve(folder), "manifest.json");
  const manifest = manifestSchema.parse(JSON.parse(readFileSync(manifestPath, "utf-8")));
  const base = (process.env.VOICE_EVAL_API ?? "http://localhost:3333/api/v1").replace(/\/+$/, "");
  const root = dirname(manifestPath);

  const missing = manifest.cases.filter((c) => !existsSync(join(root, c.file)) || !MIME[extname(c.file).toLowerCase()]);
  if (missing.length) throw new Error(`Missing or unsupported recordings: ${missing.map((c) => c.file).join(", ")} (use ${Object.keys(MIME).join(" ")})`);
  if (flag("--check")) {
    console.log(`${manifest.cases.length} cases, every recording found.`);
    return;
  }

  const email = process.env.VOICE_EVAL_EMAIL;
  const password = process.env.VOICE_EVAL_PASSWORD;
  if (!email || !password) throw new Error("Set VOICE_EVAL_EMAIL and VOICE_EVAL_PASSWORD (a staff account without two-step verification).");
  const login = await call<{ status?: string; accessToken?: string }>(base, "/auth/login", {
    body: { email, password, ...(process.env.VOICE_EVAL_ORGANIZATION_ID ? { organizationId: process.env.VOICE_EVAL_ORGANIZATION_ID } : {}) },
  });
  if (login.body.status !== "authenticated" || !login.body.accessToken) {
    throw new Error(
      login.body.status === "mfa_required"
        ? "That account uses two-step verification; use one without it for the evaluation."
        : `Sign-in failed (${login.status}).`,
    );
  }
  const token = login.body.accessToken;
  const facility = process.env.VOICE_EVAL_FACILITY_ID;

  const results: CaseResult[] = [];
  const rows: string[] = [];
  const lastSent: Record<Case["purpose"], number> = { question: 0, dictation: 0 };
  for (const c of manifest.cases) {
    // Stay under the routes' per-minute limits.
    const gap = Math.ceil(60_000 / PER_MINUTE[c.purpose]) + 200;
    const sinceLast = Date.now() - lastSent[c.purpose];
    if (sinceLast < gap) await wait(gap - sinceLast);
    lastSent[c.purpose] = Date.now();

    const bytes = readFileSync(join(root, c.file));
    let heard = "";
    let failure: string | null = null;
    if (bytes.length > MAX_BYTES) failure = `recording is ${bytes.length} bytes (limit ${MAX_BYTES})`;
    else {
      const response = await call<{ text?: string; error?: { code?: string } }>(base, c.purpose === "dictation" ? "/voice/dictate" : "/voice/transcribe", {
        token,
        body: { audio: bytes.toString("base64"), mimeType: MIME[extname(c.file).toLowerCase()], language: c.language },
      });
      if (response.status === 200 && typeof response.body.text === "string") heard = response.body.text;
      else failure = `${response.status} ${response.body.error?.code ?? ""}`.trim();
    }

    let understood: boolean | null = null;
    let readAs = "";
    if (c.asks && !failure) {
      const read = await call<{ kind?: string; questionId?: string; period?: string; compare?: string }>(base, "/assistant/ask/interpret", {
        token,
        facility,
        body: { text: heard },
      });
      readAs =
        read.body.kind === "question"
          ? `${read.body.questionId}${read.body.period ? ` · ${read.body.period}` : ""}`
          : (read.body.kind ?? `status ${read.status}`);
      understood =
        read.body.kind === "question" &&
        read.body.questionId === c.asks.questionId &&
        (!c.asks.period || read.body.period === c.asks.period) &&
        (!c.asks.compare || read.body.compare === c.asks.compare);
    } else if (c.asks) understood = false;

    const terms = keyTermsHeard(heard, c.keyTerms);
    results.push({
      group: c.group,
      wer: failure ? 1 : wordErrorRate(c.says, heard),
      exact: !failure && sameWords(c.says, heard),
      keyTerms: { heard: terms.heard.length, total: c.keyTerms.length },
      understood,
      failed: failure !== null,
    });
    rows.push(
      `| ${c.id} | ${c.group} | ${c.says} | ${failure ? `(failed: ${failure})` : heard || "(nothing heard)"} | ${pct(results.at(-1)!.wer)} | ${
        terms.missed.length ? `missed: ${terms.missed.join(", ")}` : c.keyTerms.length ? "all heard" : "—"
      } | ${c.asks ? (understood ? `yes (${readAs})` : `NO (${readAs || "not read"})`) : "—"} |`,
    );
  }

  const { overall, byGroup } = summariseRun(results);
  const line = (name: string, s: typeof overall) =>
    `| ${name} | ${s.cases} | ${s.failed} | ${pct(s.meanWer)} | ${pct(s.exactRate)} | ${pct(s.keyTermRecall)} | ${pct(s.understoodRate)} |`;
  console.log(["| Case | Group | Said | Heard | Word errors | Key terms | Understood as |", "|---|---|---|---|---|---|---|", ...rows].join("\n"));
  console.log(
    [
      "",
      "| Group | Cases | Failed | Word errors | Heard exactly | Key terms heard | Understood |",
      "|---|---|---|---|---|---|---|",
      line("**All**", overall),
      ...Object.entries(byGroup).map(([g, s]) => line(g, s)),
    ].join("\n"),
  );
  const jsonPath = argValue("--json");
  if (jsonPath) (await import("node:fs")).writeFileSync(jsonPath, JSON.stringify({ overall, byGroup, results }, null, 2));

  const min = argValue("--min-understood");
  if (min !== undefined && (overall.understoodRate ?? 0) < Number(min)) {
    console.error(`\nUnderstood ${pct(overall.understoodRate)}, below the ${pct(Number(min))} asked for.`);
    process.exitCode = 1;
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
