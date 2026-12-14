import { describe, expect, it } from "vitest";
import { DEFAULT_PREFERENCE, readPreference, writePreference } from "./preference";

describe("voice preference", () => {
  it("starts unaccepted, speaking, in English", () => {
    expect(readPreference({ getItem: () => null })).toEqual(DEFAULT_PREFERENCE);
  });
  it("survives a round trip and ignores bad data", () => {
    let stored = "";
    writePreference({ accepted: true, patientNames: true, speak: false, language: "fil-PH" }, { setItem: (_k, v) => (stored = v) });
    expect(readPreference({ getItem: () => stored })).toEqual({ accepted: true, patientNames: true, speak: false, language: "fil-PH" });
    expect(readPreference({ getItem: () => "{bad" })).toEqual(DEFAULT_PREFERENCE);
    expect(readPreference({ getItem: () => JSON.stringify({ accepted: "yes", language: "xx" }) }).accepted).toBe(false);
  });
});
