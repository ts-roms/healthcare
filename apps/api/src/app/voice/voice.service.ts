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

/**
 * What the recognizer should expect when a clinician dictates a note: plain clinical speech in English or Filipino. A
 * neutral prompt; it never carries anything about the patient or the consultation.
 */
export const DICTATION_PROMPT =
  "Clinical note dictated by a doctor in a Philippine clinic, in English or Filipino, with medical terms, drug names and measurements.";

/** Longest text one dictated recording may add to a note. */
const MAX_DICTATED_TEXT = 4000;

type Purpose = { action: "voice.transcribe" | "voice.dictate"; prompt: string; maxText: number };
const QUESTION: Purpose = { action: "voice.transcribe", prompt: VOCABULARY_PROMPT, maxText: MAX_TEXT };
const DICTATION: Purpose = { action: "voice.dictate", prompt: DICTATION_PROMPT, maxText: MAX_DICTATED_TEXT };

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
  transcribe(actor: Actor, input: { audio: string; mimeType: string; language: string }): Promise<{ text: string }> {
    return this.run(actor, input, QUESTION);
  }

  /**
   * Words for a note a clinician is dictating (a longer recording, a longer text). Transcription only: nothing is
   * summarised, coded or saved — the text goes into the note editor, where the clinician reads and corrects it. Audited
   * as `voice.dictate` without the audio or the words.
   */
  dictate(actor: Actor, input: { audio: string; mimeType: string; language: string }): Promise<{ text: string }> {
    return this.run(actor, input, DICTATION);
  }

  private async run(actor: Actor, input: { audio: string; mimeType: string; language: string }, purpose: Purpose): Promise<{ text: string }> {
    if (!this.speech.configured) {
      throw new BusinessRuleError("Spoken questions are not available on the server; use the browser's own recognition", "integration_not_configured");
    }
    const audio = Buffer.from(input.audio, "base64");
    let outcome: "heard" | "nothing_heard" | "unavailable" = "unavailable";
    try {
      const { text } = await this.speech.transcribe({ audio, mimeType: input.mimeType, language: input.language, prompt: purpose.prompt });
      const cleaned = text.replace(/\s+/g, " ").trim().slice(0, purpose.maxText).trim();
      outcome = cleaned ? "heard" : "nothing_heard";
      return { text: cleaned };
    } catch (error) {
      if (error instanceof SpeechUnavailableError) {
        throw new BusinessRuleError("The speech service could not be reached. Type the question instead.", "speech_unavailable");
      }
      throw error;
    } finally {
      await this.audit.recordStandalone(actor, {
        action: purpose.action,
        resourceType: "voice",
        metadata: { bytes: audio.length, language: input.language, outcome },
      });
    }
  }
}
