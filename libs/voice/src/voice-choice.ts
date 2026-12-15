export type VoiceGender = "female" | "male";
/** What the person picked: the browser's own voice, or the best voice of one kind. */
export type VoiceChoice = "default" | VoiceGender;

/** The part of a browser voice this needs, so tests need no browser. */
export interface VoiceLike {
  name: string;
  lang: string;
}

/**
 * Browsers do not say whether a voice is a man's or a woman's, so it is read from the name the system gave it. The lists
 * cover common voices that ship with Windows, macOS, Android and Chrome; a voice in neither list is never chosen for a
 * kind (the choice then only changes the pitch of the default voice). Check them against the voices on your own devices.
 */
const FEMALE_NAMES =
  /\b(female|woman|zira|aria|jenny|michelle|ana|eva|hazel|susan|linda|heera|catherine|samantha|karen|moira|tessa|veronica|victoria|allison|ava|serena|fiona|kate|amy|emma|joanna|salli|kimberly|ivy|kendra|nicole|olivia|sonia|libby|natasha|clara|blossom|blessica|rosa)\b/i;
const MALE_NAMES =
  /\b(male|man|david|mark|guy|james|george|richard|ryan|christopher|eric|roger|steven|alex|daniel|fred|tom|oliver|aaron|arthur|rishi|ravi|sean|brian|matthew|joey|justin|kevin|liam|thomas|william|angelo)\b/i;

/** Whether the voice's name says which it is. "Female" is tested first: it contains "male". */
export function voiceGender(voice: VoiceLike): VoiceGender | null {
  if (/\bfemale\b/i.test(voice.name) || FEMALE_NAMES.test(voice.name)) return "female";
  return MALE_NAMES.test(voice.name) ? "male" : null;
}

/** How much higher or lower the default voice is spoken when none of the chosen kind speaks the language. */
export const FALLBACK_PITCH: Record<VoiceGender, number> = { female: 1.15, male: 0.8 };

export interface ChosenVoice<T extends VoiceLike> {
  /** The voice to use, or null to leave the browser's default. */
  voice: T | null;
  pitch: number;
}

/** The best voice of the chosen kind in the language asked for (an exact tag first, then the same language). */
export function chooseVoice<T extends VoiceLike>(voices: readonly T[], choice: VoiceChoice, language: string): ChosenVoice<T> {
  if (choice === "default") return { voice: null, pitch: 1 };
  const wanted = language.toLowerCase();
  const base = wanted.split("-")[0] ?? wanted;
  const rank = (voice: T): number => {
    const own = voice.lang.toLowerCase().replace("_", "-");
    return own === wanted ? 0 : own === base || own.startsWith(`${base}-`) ? 1 : 2;
  };
  // A voice in another language would mispronounce the answer, so it is never used.
  const best = voices.filter((voice) => voiceGender(voice) === choice && rank(voice) < 2).sort((a, b) => rank(a) - rank(b))[0];
  return best ? { voice: best, pitch: 1 } : { voice: null, pitch: FALLBACK_PITCH[choice] };
}
