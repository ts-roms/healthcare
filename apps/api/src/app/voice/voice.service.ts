import { Inject, Injectable } from "@nestjs/common";
import { AuditService } from "@healthcare/audit";
import { type Actor, BusinessRuleError } from "@healthcare/core";
import { SPEECH_TO_TEXT, SpeechUnavailableError, type SpeechToText } from "./speech-to-text";

/** Longest question the question boxes take. */
const MAX_TEXT = 200;

/**
 * Words the recognizer should expect: the application's own vocabulary, so "no-shows" is not heard as "no shows" or a
 * nearby name. Fixed here; nothing about any person is ever put in it.
 */
export const VOCABULARY_PROMPT =
  "Questions and commands for a clinic system: no-shows, revenue, collections, waiting time, turnaround, stock, expiring, appointments, queue, laboratory, billing, open, book, check in, Patient 360, today, tomorrow, last week, this month.";

@Injectable()
export class VoiceService {
  constructor(
    @Inject(SPEECH_TO_TEXT) private readonly speech: SpeechToText,
    private readonly audit: AuditService,
  ) {}

  status() {
    return { engine: this.speech.configured ? ("server" as const) : ("browser" as const) };
  }

  /**
   * Turns a short recording into words. Audited without the audio or the words (size, language and outcome only: what
   * was said may name a patient). Nothing is stored.
   */
  async transcribe(actor: Actor, input: { audio: string; mimeType: string; language: string }): Promise<{ text: string }> {
    if (!this.speech.configured) {
      throw new BusinessRuleError("Spoken questions are not available on the server; use the browser's own recognition", "integration_not_configured");
    }
    const audio = Buffer.from(input.audio, "base64");
    let outcome: "heard" | "nothing_heard" | "unavailable" = "unavailable";
    try {
      const { text } = await this.speech.transcribe({ audio, mimeType: input.mimeType, language: input.language, prompt: VOCABULARY_PROMPT });
      const cleaned = text.replace(/\s+/g, " ").trim().slice(0, MAX_TEXT).trim();
      outcome = cleaned ? "heard" : "nothing_heard";
      return { text: cleaned };
    } catch (error) {
      if (error instanceof SpeechUnavailableError) {
        throw new BusinessRuleError("The speech service could not be reached. Type the question instead.", "speech_unavailable");
      }
      throw error;
    } finally {
      await this.audit.recordStandalone(actor, {
        action: "voice.transcribe",
        resourceType: "voice",
        metadata: { bytes: audio.length, language: input.language, outcome },
      });
    }
  }
}
