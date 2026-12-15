/** What a speech recognizer returns: the words, nothing else (no audio, no confidence the platform would act on). */
export interface Transcription {
  text: string;
}

export interface TranscribeInput {
  audio: Buffer;
  /** `audio/webm`, `audio/ogg`, `audio/mp4` or `audio/wav`. */
  mimeType: string;
  /** `en-PH` or `fil-PH`. */
  language: string;
  /** Words the recognizer should expect (the application's own vocabulary), never anything about a person. */
  prompt?: string;
}

/** The recognizer could not be reached or refused the audio: never a verdict on what was said. */
export class SpeechUnavailableError extends Error {}

/**
 * Speech recognition port (docs/architecture/voice.md, "Self-hosted speech"). The platform ships a client for any server that
 * offers the OpenAI-compatible `POST /v1/audio/transcriptions` shape (self-hosted Whisper servers do) and an "unconfigured"
 * default; unconfigured, the staff app keeps using the browser's own recognition.
 */
export interface SpeechToText {
  readonly configured: boolean;
  transcribe(input: TranscribeInput): Promise<Transcription>;
}

export const SPEECH_TO_TEXT = Symbol("SPEECH_TO_TEXT");

export class UnconfiguredSpeechToText implements SpeechToText {
  readonly configured = false;
  async transcribe(): Promise<Transcription> {
    throw new SpeechUnavailableError("not_configured");
  }
}

export interface WhisperHttpOptions {
  /** Base address of the speech server, e.g. `http://speech:8000` (no path). */
  baseUrl: string;
  /** The model the server should use; omitted from the request when unset (the server's own default). */
  model?: string;
  apiKey?: string;
  timeoutMs: number;
  /** Replaceable for tests. */
  fetchFn?: typeof fetch;
}

const LANGUAGE_CODE: Record<string, string> = { "en-PH": "en", "fil-PH": "tl" };
const EXTENSION: Record<string, string> = { "audio/webm": "webm", "audio/ogg": "ogg", "audio/mp4": "mp4", "audio/wav": "wav" };

/**
 * Client for an OpenAI-compatible transcription endpoint on the organization's own server. The audio goes only to the
 * configured address; nothing is logged or kept here. A connection problem, a refusal or an unreadable answer is
 * "unavailable" (never an empty verdict).
 */
export class WhisperHttpSpeechToText implements SpeechToText {
  readonly configured = true;
  private readonly fetchFn: typeof fetch;

  constructor(private readonly options: WhisperHttpOptions) {
    this.fetchFn = options.fetchFn ?? fetch;
  }

  async transcribe(input: TranscribeInput): Promise<Transcription> {
    const form = new FormData();
    const extension = EXTENSION[input.mimeType] ?? "webm";
    form.append("file", new Blob([new Uint8Array(input.audio)], { type: input.mimeType }), `speech.${extension}`);
    if (this.options.model) form.append("model", this.options.model);
    form.append("language", LANGUAGE_CODE[input.language] ?? "en");
    form.append("response_format", "json");
    form.append("temperature", "0");
    if (input.prompt) form.append("prompt", input.prompt);
    let response: Response;
    try {
      response = await this.fetchFn(`${this.options.baseUrl.replace(/\/+$/, "")}/v1/audio/transcriptions`, {
        method: "POST",
        headers: this.options.apiKey ? { Authorization: `Bearer ${this.options.apiKey}` } : undefined,
        body: form,
        signal: AbortSignal.timeout(this.options.timeoutMs),
      });
    } catch {
      throw new SpeechUnavailableError("unreachable");
    }
    if (!response.ok) throw new SpeechUnavailableError(`status_${response.status}`);
    const body = (await response.json().catch(() => null)) as { text?: unknown } | null;
    if (typeof body?.text !== "string") throw new SpeechUnavailableError("unreadable_answer");
    return { text: body.text };
  }
}
