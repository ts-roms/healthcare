import { editDistance } from "./transcript";
import { spokenDigits } from "./transcript";

/**
 * Measures how well speech was recognised, for the voice evaluation tool (docs/runbooks/voice-evaluation.md). Pure and
 * free of the browser, so a Node script can use it.
 */

/** Words as compared: lower case, accents and punctuation dropped, hyphens as spaces, spoken digit runs as digits. */
export function normaliseWords(text: string): string[] {
  const folded = spokenDigits(text.normalize("NFD").replace(/[̀-ͯ]/g, "")).toLowerCase();
  return folded
    .replace(/[-–—_/]/g, " ")
    .replace(/[^\p{L}\p{N}\s.]/gu, "")
    .replace(/(?<!\d)\.|\.(?!\d)/g, "")
    .split(/\s+/)
    .filter(Boolean);
}

/** Word error rate: word-level edit distance over the number of words said (0 is perfect; it can pass 1). */
export function wordErrorRate(said: string, heard: string): number {
  const ref = normaliseWords(said);
  const hyp = normaliseWords(heard);
  if (ref.length === 0) return hyp.length === 0 ? 0 : 1;
  let previous = Array.from({ length: hyp.length + 1 }, (_, j) => j);
  for (let i = 1; i <= ref.length; i++) {
    const current = [i];
    for (let j = 1; j <= hyp.length; j++) {
      current[j] = Math.min((previous[j] ?? 0) + 1, (current[j - 1] ?? 0) + 1, (previous[j - 1] ?? 0) + (ref[i - 1] === hyp[j - 1] ? 0 : 1));
    }
    previous = current;
  }
  return (previous[hyp.length] ?? 0) / ref.length;
}

/** Whether the words were recognised exactly as said (after the same normalising). */
export function sameWords(said: string, heard: string): boolean {
  return normaliseWords(said).join(" ") === normaliseWords(heard).join(" ");
}

/**
 * Which of the key terms (a name, a drug, a dose) were heard. A term is heard when every one of its words matches a heard
 * word, allowing one slip per five letters (so "paracetamol" tolerates two), never for words of three letters or fewer.
 */
export function keyTermsHeard(heard: string, terms: readonly string[]): { heard: string[]; missed: string[] } {
  const words = normaliseWords(heard);
  const result = { heard: [] as string[], missed: [] as string[] };
  for (const term of terms) {
    const parts = normaliseWords(term);
    const found = parts.length > 0 && parts.every((p) => words.some((w) => editDistance(p, w) <= (p.length <= 3 ? 0 : Math.floor(p.length / 5))));
    (found ? result.heard : result.missed).push(term);
  }
  return result;
}

export interface CaseResult {
  group: string;
  wer: number;
  exact: boolean;
  keyTerms: { heard: number; total: number };
  /** Whether the question reader took the words as the expected question; null when the case expects none. */
  understood: boolean | null;
  /** The recognizer or the route failed for this case (counted as not understood, with a word error rate of 1). */
  failed: boolean;
}

export interface Summary {
  cases: number;
  failed: number;
  meanWer: number;
  exactRate: number;
  /** Key terms heard over key terms expected; null when none were expected. */
  keyTermRecall: number | null;
  /** Cases the reader understood over cases that expect a question; null when none do. */
  understoodRate: number | null;
}

function summarise(results: readonly CaseResult[]): Summary {
  const n = results.length;
  const terms = results.reduce((s, r) => s + r.keyTerms.total, 0);
  const asked = results.filter((r) => r.understood !== null);
  return {
    cases: n,
    failed: results.filter((r) => r.failed).length,
    meanWer: n ? results.reduce((s, r) => s + r.wer, 0) / n : 0,
    exactRate: n ? results.filter((r) => r.exact).length / n : 0,
    keyTermRecall: terms ? results.reduce((s, r) => s + r.keyTerms.heard, 0) / terms : null,
    understoodRate: asked.length ? asked.filter((r) => r.understood).length / asked.length : null,
  };
}

/** The whole run and each group (language, drug names, Taglish…) separately. */
export function summariseRun(results: readonly CaseResult[]): { overall: Summary; byGroup: Record<string, Summary> } {
  const groups = [...new Set(results.map((r) => r.group))].sort();
  return { overall: summarise(results), byGroup: Object.fromEntries(groups.map((g) => [g, summarise(results.filter((r) => r.group === g))])) };
}
