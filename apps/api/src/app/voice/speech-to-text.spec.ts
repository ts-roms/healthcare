import { SpeechUnavailableError, UnconfiguredSpeechToText, WhisperHttpSpeechToText } from "./speech-to-text";

const audio = Buffer.from("not really audio");

describe("WhisperHttpSpeechToText", () => {
  it("posts the recording to the configured server and returns the words", async () => {
    const calls: Array<{ url: string; init: RequestInit }> = [];
    const fetchFn = (async (url: string, init: RequestInit) => {
      calls.push({ url, init });
      return new Response(JSON.stringify({ text: " no-shows last week " }), { status: 200 });
    }) as unknown as typeof fetch;
    const stt = new WhisperHttpSpeechToText({ baseUrl: "http://speech:8000/", model: "m", apiKey: "k", timeoutMs: 1000, fetchFn });
    await expect(stt.transcribe({ audio, mimeType: "audio/webm", language: "fil-PH", prompt: "clinic" })).resolves.toEqual({ text: " no-shows last week " });
    expect(calls[0]?.url).toBe("http://speech:8000/v1/audio/transcriptions");
    expect((calls[0]?.init.headers as Record<string, string>).Authorization).toBe("Bearer k");
    const form = calls[0]?.init.body as FormData;
    expect(form.get("language")).toBe("tl");
    expect(form.get("model")).toBe("m");
    expect(form.get("prompt")).toBe("clinic");
    expect((form.get("file") as File).name).toBe("speech.webm");
  });

  it("omits the model and key when none is configured", async () => {
    let init: RequestInit | undefined;
    const fetchFn = (async (_url: string, i: RequestInit) => {
      init = i;
      return new Response(JSON.stringify({ text: "x" }), { status: 200 });
    }) as unknown as typeof fetch;
    await new WhisperHttpSpeechToText({ baseUrl: "http://s", timeoutMs: 1000, fetchFn }).transcribe({ audio, mimeType: "audio/ogg", language: "en-PH" });
    expect(init?.headers).toBeUndefined();
    expect((init?.body as FormData).has("model")).toBe(false);
  });

  it.each([
    ["a refusal", async () => new Response("no", { status: 503 })],
    ["an unreadable answer", async () => new Response("<html>", { status: 200 })],
    [
      "a connection failure",
      async () => {
        throw new Error("ECONNREFUSED");
      },
    ],
  ])("is unavailable on %s, never an empty verdict", async (_name, handler) => {
    const stt = new WhisperHttpSpeechToText({ baseUrl: "http://s", timeoutMs: 1000, fetchFn: handler as unknown as typeof fetch });
    await expect(stt.transcribe({ audio, mimeType: "audio/webm", language: "en-PH" })).rejects.toBeInstanceOf(SpeechUnavailableError);
  });
});

describe("UnconfiguredSpeechToText", () => {
  it("is not configured and refuses", async () => {
    const stt = new UnconfiguredSpeechToText();
    expect(stt.configured).toBe(false);
    await expect(stt.transcribe()).rejects.toBeInstanceOf(SpeechUnavailableError);
  });
});
