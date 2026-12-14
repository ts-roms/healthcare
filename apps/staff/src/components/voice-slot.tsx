/**
 * The staff app's only door to `@healthcare/voice` (docs/architecture/voice.md). Everything voice-related in the app imports
 * from here. To remove voice: delete `libs/voice`, its dependency in package.json and `transpilePackages`, and replace this
 * file's body with stubs of its exports that do nothing (`VoiceInput` renders null, `mishearingsFor` returns [],
 * `correctWord`, `heardAsCommand` and `heardAsQuestion` return their input, `chooseByVoice` returns null, `DictationButton` renders null, `placeDictation` returns null, `useVoiceAnswers` has no-op
 * functions) and delete `app/(staff)/voice-actions.ts`. The API side is the folder `apps/api/src/app/voice`.
 */
"use client";

import * as React from "react";
import {
  chosenOption,
  DictationButton as DictateButton,
  insertDictation,
  likelyMishearings,
  spokenDigits,
  spokenNumbers,
  useSpeechOutput,
  useVoicePreference,
  vocabularyOf,
  VoiceInput as VoiceButton,
} from "@healthcare/voice";
import { dictateSpeech, transcribeSpeech, voiceEngine } from "@/app/(staff)/voice-actions";

let engineRequest: Promise<"server" | "browser"> | null = null;

/** Which engine the organization uses, asked once per page load. Null while it is not known yet. */
function useVoiceEngine(): "server" | "browser" | null {
  const [engine, setEngine] = React.useState<"server" | "browser" | null>(null);
  React.useEffect(() => {
    engineRequest ??= voiceEngine().catch(() => "browser" as const);
    void engineRequest.then(setEngine);
  }, []);
  return engine;
}

/** Speech to the organization's own server (the API's `/voice/transcribe`); returns the words or throws. */
async function transcribeOnServer(recording: { audio: string; mimeType: string; language: string }): Promise<string> {
  const result = await transcribeSpeech(recording as Parameters<typeof transcribeSpeech>[0]);
  if (!result.ok) throw new Error(result.message);
  return result.data.text;
}

/**
 * The microphone. With a speech server configured (`SPEECH_URL` on the API) the recording goes there and never to a
 * browser company; otherwise the browser's own recognition listens. Shown once the engine is known.
 */
export function VoiceInput(props: Omit<React.ComponentProps<typeof VoiceButton>, "transcribe">) {
  const engine = useVoiceEngine();
  if (engine === null) return null;
  return <VoiceButton {...props} transcribe={engine === "server" ? transcribeOnServer : undefined} />;
}

/** Reads an answer's own sentence aloud when the question was asked by voice and the person has not muted answers. */
export function useVoiceAnswers() {
  const [preference] = useVoicePreference();
  const { speak, cancel } = useSpeechOutput(preference.language, preference.voice);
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

/** What was heard, ready to be read as a question: number words become digits ("last thirty days" → "last 30 days"). */
export function heardAsQuestion(heard: string): string {
  return spokenNumbers(heard);
}

/** Which of `count` listed results a heard phrase chooses ("two", "the second one"), or null when it is not a choice. */
export function chooseByVoice(heard: string, count: number): number | null {
  return chosenOption(heard, count);
}

async function dictateOnServer(recording: { audio: string; mimeType: string; language: string }): Promise<string> {
  const result = await dictateSpeech(recording as Parameters<typeof dictateSpeech>[0]);
  if (!result.ok) throw new Error(result.message);
  return result.data.text;
}

/**
 * Dictation into a text field. Offered only when the organization has its own speech server: clinical words are never
 * sent to a browser company's recognition, so with the browser engine nothing is shown.
 */
export function DictationButton(props: Omit<React.ComponentProps<typeof DictateButton>, "transcribe">) {
  const engine = useVoiceEngine();
  if (engine !== "server") return null;
  return <DictateButton {...props} transcribe={dictateOnServer} />;
}

/** Dictated words placed in a field at the caret; null when they would not fit (see `insertDictation` in the voice module). */
export function placeDictation(current: string, selectionStart: number, selectionEnd: number, dictated: string, maxLength: number) {
  return insertDictation(current, selectionStart, selectionEnd, dictated, maxLength);
}
