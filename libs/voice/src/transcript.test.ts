import { describe, expect, it } from "vitest";
import { cleanTranscript, editDistance, likelyMishearings, vocabularyOf } from "./transcript";

describe("cleanTranscript", () => {
  it("collapses spaces and drops the punctuation a recognizer adds", () => {
    expect(cleanTranscript("  No-shows   last week. ")).toBe("No-shows last week");
    expect(cleanTranscript("How many patients, yesterday?")).toBe("How many patients yesterday");
  });
  it("keeps punctuation inside words and numbers", () => {
    expect(cleanTranscript("revenue 1.5 million")).toBe("revenue 1.5 million");
  });
  it("cuts to the length the question box allows", () => {
    expect(cleanTranscript("a ".repeat(300)).length).toBeLessThanOrEqual(200);
  });
});

describe("editDistance", () => {
  it("ignores case and accents", () => {
    expect(editDistance("Café", "cafe")).toBe(0);
    expect(editDistance("revenue", "revenew")).toBe(2);
    expect(editDistance("stock", "shock")).toBe(1);
  });
});

describe("likelyMishearings", () => {
  const vocabulary = vocabularyOf(["No-shows last week", "Revenue this month", "Waiting time yesterday", "Low stock"]);
  it("suggests the known word for a near miss, replacing nothing", () => {
    expect(likelyMishearings("revenew this month", vocabulary)).toEqual([{ heard: "revenew", meant: "revenue" }]);
    expect(likelyMishearings("waitting time", vocabulary)).toEqual([{ heard: "waitting", meant: "waiting" }]);
  });
  it("leaves exact words, short words and unknown words alone", () => {
    expect(likelyMishearings("revenue this month", vocabulary)).toEqual([]);
    expect(likelyMishearings("the cat sat", vocabulary)).toEqual([]);
    expect(likelyMishearings("zebra mongoose", vocabulary)).toEqual([]);
  });
});

describe("vocabularyOf", () => {
  it("lists each longer word once, in lower case", () => {
    expect(vocabularyOf(["No-shows last week", "Last week revenue"])).toEqual(["shows", "last", "week", "revenue"]);
  });
});
