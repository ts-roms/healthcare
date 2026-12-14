import { describe, expect, it } from "vitest";
import { createEndOfSpeech } from "./end-of-speech";

describe("createEndOfSpeech", () => {
  it("keeps listening while someone speaks, then ends after a quiet moment", () => {
    const e = createEndOfSpeech({ silenceMs: 1000 });
    expect(e.sample(0.2, 0)).toBe("listening");
    expect(e.sample(0.3, 500)).toBe("listening");
    expect(e.sample(0.0, 1200)).toBe("listening");
    expect(e.sample(0.0, 1500)).toBe("done");
  });

  it("does not end on a pause shorter than the quiet moment", () => {
    const e = createEndOfSpeech({ silenceMs: 1000 });
    e.sample(0.2, 0);
    expect(e.sample(0.0, 900)).toBe("listening");
    expect(e.sample(0.2, 950)).toBe("listening");
    expect(e.sample(0.0, 1900)).toBe("listening");
  });

  it("gives up when nothing is said", () => {
    const e = createEndOfSpeech({ noSpeechMs: 3000 });
    expect(e.sample(0.0, 0)).toBe("listening");
    expect(e.sample(0.01, 2999)).toBe("listening");
    expect(e.sample(0.0, 3000)).toBe("no-speech");
  });

  it("stops a long recording", () => {
    const e = createEndOfSpeech({ maxMs: 5000, silenceMs: 99999 });
    e.sample(0.5, 0);
    expect(e.sample(0.5, 5000)).toBe("too-long");
  });
});
