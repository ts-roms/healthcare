import type { VoiceCommand } from "@/lib/api/types";

/**
 * The organization's own commands (settings → Assistant commands): what is said or typed is compared with each command's
 * phrase. The same reading as the API's `normaliseCommandPhrase` (lower case words, a leading "open" dropped), so a phrase
 * entered by an administrator matches what a person says. No part of voice: typed words match too.
 */
export function normalisePhrase(text: string): string {
  const plain = text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
  return plain.replace(/^(?:please |pls )?(?:open|go to|go|show|take me to|launch|buksan|punta sa|punta) /, "").trim();
}

/**
 * The command whose phrase is exactly what was said or typed. A screen command only counts when the person may open that
 * screen (`allowedHrefs`: the screens their permissions list); a report is checked question by question when it is run.
 */
export function commandFor(text: string, commands: readonly VoiceCommand[], allowedHrefs: ReadonlySet<string>): VoiceCommand | null {
  const said = normalisePhrase(text);
  if (!said) return null;
  const found = commands.find((c) => c.active && c.phrase === said);
  if (!found) return null;
  return found.kind === "screen" && !(found.href && allowedHrefs.has(found.href)) ? null : found;
}

/** The periods an administrator may give a report's question (a key the API reads; "" = the question's own usual period). */
export const REPORT_PERIODS: ReadonlyArray<{ key: string; label: string }> = [
  { key: "", label: "Its usual period" },
  { key: "today", label: "Today" },
  { key: "yesterday", label: "Yesterday" },
  { key: "this-week", label: "This week" },
  { key: "last-week", label: "Last week" },
  { key: "last-7-days", label: "Last 7 days" },
  { key: "this-month", label: "This month" },
  { key: "last-month", label: "Last month" },
  { key: "last-30-days", label: "Last 30 days" },
  { key: "this-year", label: "This year" },
];

/** The periods a question takes: a "now" or "none" question takes none, a "day" question a single day. */
export function periodsFor(period: "none" | "now" | "day" | "range"): typeof REPORT_PERIODS {
  if (period === "range") return REPORT_PERIODS;
  if (period === "day") return REPORT_PERIODS.filter((p) => ["", "today", "yesterday"].includes(p.key));
  return [];
}
