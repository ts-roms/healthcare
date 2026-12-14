const KEY = "voice.preference.v1";

/** What the person chose about voice in this browser: only these three flags, never a word that was said. */
export interface VoicePreference {
  /** The browser's speech service has been explained and accepted. */
  accepted: boolean;
  /** Answers are read aloud. */
  speak: boolean;
  /** Recognition language tag: `en-PH` or `fil-PH`. */
  language: "en-PH" | "fil-PH";
}

export const DEFAULT_PREFERENCE: VoicePreference = { accepted: false, speak: true, language: "en-PH" };

export function readPreference(storage: Pick<Storage, "getItem"> | undefined = safeStorage()): VoicePreference {
  try {
    const parsed = JSON.parse(storage?.getItem(KEY) ?? "null") as Partial<VoicePreference> | null;
    return {
      accepted: parsed?.accepted === true,
      speak: parsed?.speak !== false,
      language: parsed?.language === "fil-PH" ? "fil-PH" : "en-PH",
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
