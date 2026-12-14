import { describe, expect, it } from "vitest";
import { chosenOption, cleanTranscript, editDistance, likelyMishearings, spokenDigits, vocabularyOf, spokenNumbers } from "./transcript";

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

describe("spokenDigits", () => {
  it("joins runs of two or more spoken digits", () => {
    expect(spokenDigits("patient zero zero four two")).toBe("patient 0042");
    expect(spokenDigits("open P oh oh 4 2 labs")).toBe("open P 0042 labs");
    expect(spokenDigits("isa dalawa tatlo")).toBe("123");
  });
  it("leaves a single digit word alone", () => {
    expect(spokenDigits("two")).toBe("two");
    expect(spokenDigits("Lima Santos")).toBe("Lima Santos");
  });
});

describe("chosenOption", () => {
  it("reads a choice among the listed results", () => {
    expect(chosenOption("two", 3)).toBe(1);
    expect(chosenOption("Number one.", 3)).toBe(0);
    expect(chosenOption("the second one", 3)).toBe(1);
    expect(chosenOption("ikatlo po", 3)).toBe(2);
  });
  it("does not treat a name, a number beyond the list or a phrase as a choice", () => {
    expect(chosenOption("two", 1)).toBeNull();
    expect(chosenOption("Maria Santos", 3)).toBeNull();
    expect(chosenOption("book Reyes tomorrow", 3)).toBeNull();
    expect(chosenOption("", 3)).toBeNull();
  });
});

describe("spokenNumbers", () => {
  it("turns number words from ten to ninety-nine into digits", () => {
    expect(spokenNumbers("revenue last thirty days")).toBe("revenue last 30 days");
    expect(spokenNumbers("no-shows in the last twenty one days")).toBe("no-shows in the last 21 days");
    expect(spokenNumbers("last twenty-one days")).toBe("last 21 days");
    expect(spokenNumbers("Ninety")).toBe("90");
    expect(spokenNumbers("fifteen patients and eleven visits")).toBe("15 patients and 11 visits");
  });
  it("leaves single digit words and everything else as spoken", () => {
    expect(spokenNumbers("which one is late")).toBe("which one is late");
    expect(spokenNumbers("twenty and one")).toBe("20 and one");
    expect(spokenNumbers("one hundred")).toBe("one hundred");
    expect(spokenNumbers("Open Reyes labs")).toBe("Open Reyes labs");
  });
});
