import type { VoiceChoice } from "./voice-choice";

const KEY = "voice.preference.v1";

/** What the person chose about voice in this browser: only these choices, never a word that was said. */
export interface VoicePreference {
  /** The browser's speech service has been explained and accepted. */
  accepted: boolean;
  /** Patient names may be spoken: the person understands the browser's speech service hears them (a separate, stronger step). */
  patientNames: boolean;
  /** Answers are read aloud. */
  speak: boolean;
  /** Recognition language tag: `en-PH` or `fil-PH`. */
  language: "en-PH" | "fil-PH";
  /** The voice answers are read in: the browser's own, or the best female or male one. */
  voice: VoiceChoice;
  /** A spoken question is sent when the person stops speaking (unless a word looks mis-heard). */
  autoSend: boolean;
}

export const DEFAULT_PREFERENCE: VoicePreference = { accepted: false, patientNames: false, speak: true, language: "en-PH", voice: "default", autoSend: true };

export function readPreference(storage: Pick<Storage, "getItem"> | undefined = safeStorage()): VoicePreference {
  try {
    const parsed = JSON.parse(storage?.getItem(KEY) ?? "null") as Partial<VoicePreference> | null;
    return {
      accepted: parsed?.accepted === true,
      patientNames: parsed?.patientNames === true,
      speak: parsed?.speak !== false,
      language: parsed?.language === "fil-PH" ? "fil-PH" : "en-PH",
      autoSend: parsed?.autoSend !== false,
      voice: parsed?.voice === "female" || parsed?.voice === "male" ? parsed.voice : "default",
    };
  } catch {
    return DEFAULT_PREFERENCE;
  }
}

export function writePreference(value: VoicePreference, storage: Pick<Storage, "setItem"> | undefined = safeStorage()): void {
  try {
    storage?.setItem(KEY, JSON.stringify(value));
  } catch {
    /* storage is blocked: the choice lasts until the page is closed */
  }
}

function safeStorage(): Storage | undefined {
  try {
    return typeof window === "undefined" ? undefined : window.localStorage;
  } catch {
    return undefined;
  }
}
