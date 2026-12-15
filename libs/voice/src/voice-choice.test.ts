import { describe, expect, it } from "vitest";
import { chooseVoice, FALLBACK_PITCH, voiceGender } from "./voice-choice";

const voices = [
  { name: "Microsoft David Desktop - English (United States)", lang: "en-US" },
  { name: "Microsoft Zira Desktop - English (United States)", lang: "en-US" },
  { name: "Microsoft Blessica - Filipino (Philippines)", lang: "fil-PH" },
  { name: "Google US English", lang: "en-US" },
  { name: "Microsoft Hazel - English (Great Britain)", lang: "en_GB" },
];

describe("voiceGender", () => {
  it("reads the kind from the name, female first", () => {
    expect(voiceGender({ name: "Google UK English Female", lang: "en-GB" })).toBe("female");
    expect(voiceGender({ name: "Google UK English Male", lang: "en-GB" })).toBe("male");
    expect(voiceGender({ name: "Microsoft David", lang: "en-US" })).toBe("male");
    expect(voiceGender({ name: "Microsoft Zira", lang: "en-US" })).toBe("female");
    expect(voiceGender({ name: "Google US English", lang: "en-US" })).toBeNull();
  });
});

describe("chooseVoice", () => {
  it("leaves the browser's own voice alone by default", () => {
    expect(chooseVoice(voices, "default", "en-PH")).toEqual({ voice: null, pitch: 1 });
  });
  it("picks the best voice of the kind in the language, exact tag first", () => {
    expect(chooseVoice(voices, "male", "en-US").voice?.name).toContain("David");
    expect(chooseVoice(voices, "female", "en-PH").voice?.name).toMatch(/Zira|Hazel/);
    expect(chooseVoice(voices, "female", "fil-PH").voice?.name).toContain("Blessica");
  });
  it("never uses a voice in another language, and shifts the pitch instead", () => {
    expect(chooseVoice(voices, "male", "fil-PH")).toEqual({ voice: null, pitch: FALLBACK_PITCH.male });
    expect(chooseVoice([], "female", "en-PH")).toEqual({ voice: null, pitch: FALLBACK_PITCH.female });
  });
});
