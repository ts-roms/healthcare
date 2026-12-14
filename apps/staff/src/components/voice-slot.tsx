/**
 * The staff app's only door to `@healthcare/voice` (docs/architecture/voice.md). Everything voice-related in the app imports
 * from here. To remove voice: delete `libs/voice`, its dependency in package.json and `transpilePackages`, and replace this
 * file's body with stubs of the four exports that do nothing (`VoiceInput` renders null, `mishearingsFor` returns [],
 * `correctWord` returns its input, `useVoiceAnswers` has no-op functions) — no other file changes.
 */
"use client";

import { chosenOption, likelyMishearings, spokenDigits, useSpeechOutput, useVoicePreference, vocabularyOf, VoiceInput } from "@healthcare/voice";

export { VoiceInput };

/** Reads an answer's own sentence aloud when the question was asked by voice and the person has not muted answers. */
export function useVoiceAnswers() {
  const [preference] = useVoicePreference();
  const { speak, cancel } = useSpeechOutput(preference.language);
  return {
    speakAnswer: (sentence: string) => {
      if (preference.speak) speak(sentence);
    },
    cancel,
  };
}

/** Words of what was heard that are close to a word the questions use, to offer as "Did you mean…?" (never applied alone). */
export function mishearingsFor(heard: string, knownPhrases: readonly string[]) {
  return likelyMishearings(heard, vocabularyOf(knownPhrases));
}

/** Replaces one heard word with the suggested one. */
export function correctWord(heard: string, from: string, to: string): string {
  return heard
    .split(" ")
    .map((w) => (w === from ? to : w))
    .join(" ");
}

/** What was heard, ready to be read as a command: runs of spoken digits become digits ("zero zero four two" → "0042"). */
export function heardAsCommand(heard: string): string {
  return spokenDigits(heard);
}

/** Which of `count` listed results a heard phrase chooses ("two", "the second one"), or null when it is not a choice. */
export function chooseByVoice(heard: string, count: number): number | null {
  return chosenOption(heard, count);
}
