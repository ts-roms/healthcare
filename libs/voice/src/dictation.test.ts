import { describe, expect, it } from "vitest";
import { applyLayoutWords, insertDictation } from "./dictation";

describe("applyLayoutWords", () => {
  it("reads new line and new paragraph, and nothing else, as layout", () => {
    expect(applyLayoutWords("Fever for three days new line cough new paragraph No rash")).toBe("Fever for three days\ncough\n\nNo rash");
    expect(applyLayoutWords("bagong linya sakit ng ulo")).toBe("sakit ng ulo");
  });
  it("never reads a clinical word as punctuation", () => {
    expect(applyLayoutWords("Her last menstrual period was in March")).toBe("Her last menstrual period was in March");
  });
});

describe("insertDictation", () => {
  it("appends to existing text with a space, keeping the caret's neighbours", () => {
    const r = insertDictation("Cough for 3 days.", 17, 17, "no fever", 100);
    expect(r?.value).toBe("Cough for 3 days. No fever");
    expect(r && r.value.slice(r.selectStart, r.selectEnd)).toBe("No fever");
  });
  it("does not capitalise mid-sentence and joins with a space", () => {
    expect(insertDictation("Patient reports", 15, 15, "mild cough", 100)?.value).toBe("Patient reports mild cough");
  });
  it("starts an empty field with a capital and no leading space", () => {
    expect(insertDictation("", 0, 0, "afebrile", 100)?.value).toBe("Afebrile");
  });
  it("replaces a selection and keeps the text after it apart", () => {
    const r = insertDictation("BP high.", 0, 2, "Blood pressure", 100);
    expect(r?.value).toBe("Blood pressure high.");
  });
  it("refuses rather than cutting text off past the limit", () => {
    expect(insertDictation("a".repeat(95), 95, 95, "too much text here", 100)).toBeNull();
    expect(insertDictation("x", 1, 1, "   ", 100)).toBeNull();
  });
});
