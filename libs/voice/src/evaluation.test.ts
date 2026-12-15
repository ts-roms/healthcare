import { describe, expect, it } from "vitest";
import { type CaseResult, keyTermsHeard, normaliseWords, sameWords, summariseRun, wordErrorRate } from "./evaluation";

describe("normaliseWords", () => {
  it("folds case, accents, punctuation, hyphens and spoken digits", () => {
    expect(normaliseWords("No-shows, last week!")).toEqual(["no", "shows", "last", "week"]);
    expect(normaliseWords("Café Reyes zero zero four two")).toEqual(["cafe", "reyes", "0042"]);
    expect(normaliseWords("give 2.5 mg")).toEqual(["give", "2.5", "mg"]);
  });
});

describe("wordErrorRate", () => {
  it("is 0 for the same words and counts substitutions, insertions and deletions", () => {
    expect(wordErrorRate("no-shows last week", "No shows last week.")).toBe(0);
    expect(wordErrorRate("no shows last week", "no shows past week")).toBeCloseTo(0.25);
    expect(wordErrorRate("one two", "one two three four")).toBe(1);
    expect(wordErrorRate("open Reyes labs", "open labs")).toBeCloseTo(1 / 3);
    expect(wordErrorRate("", "")).toBe(0);
    expect(wordErrorRate("", "something")).toBe(1);
  });
  it("tells an exact recognition from a near one", () => {
    expect(sameWords("Revenue this month", "revenue this month.")).toBe(true);
    expect(sameWords("Revenue this month", "revenue this months")).toBe(false);
  });
});

describe("keyTermsHeard", () => {
  it("finds terms with a slip allowed per five letters, never for short words", () => {
    const r = keyTermsHeard("give paracetamol five hundred mg to sanchez", ["paracetamol", "Santos", "500 mg", "mg"]);
    expect(r.heard).toEqual(["paracetamol", "mg"]);
    expect(r.missed).toEqual(["Santos", "500 mg"]);
    expect(keyTermsHeard("open rayes labs", ["Reyes"]).heard).toEqual(["Reyes"]);
    expect(keyTermsHeard("paracetamul", ["paracetamol"]).heard).toEqual(["paracetamol"]);
    expect(keyTermsHeard("ma", ["mg"]).missed).toEqual(["mg"]);
  });
});

describe("summariseRun", () => {
  const ok = (group: string, extra: Partial<CaseResult> = {}): CaseResult => ({
    group,
    wer: 0,
    exact: true,
    keyTerms: { heard: 1, total: 1 },
    understood: true,
    failed: false,
    ...extra,
  });
  it("summarises overall and by group", () => {
    const { overall, byGroup } = summariseRun([
      ok("english"),
      ok("taglish", { wer: 0.5, exact: false, keyTerms: { heard: 0, total: 1 }, understood: false }),
      ok("dictation", { understood: null, keyTerms: { heard: 0, total: 0 } }),
    ]);
    expect(overall).toMatchObject({ cases: 3, failed: 0, exactRate: 2 / 3 });
    expect(overall.meanWer).toBeCloseTo(1 / 6);
    expect(overall.keyTermRecall).toBe(0.5);
    expect(overall.understoodRate).toBe(0.5);
    expect(byGroup["taglish"]).toMatchObject({ cases: 1, understoodRate: 0 });
    expect(byGroup["dictation"]?.understoodRate).toBeNull();
    expect(byGroup["dictation"]?.keyTermRecall).toBeNull();
  });
});
