/**
 * @healthcare/voice — speak a question, hear a short answer. A self-contained module: it knows nothing of the API,
 * patients or the staff app; an app passes the heard words to its own question reader and gives `speak` the sentence it
 * wants read. Remove it by deleting this library and the app's one adapter file (docs/architecture/voice.md).
 */
export { VoiceInput } from "./voice-input";
export { VoiceSettings } from "./voice-settings";
export { DictationButton } from "./dictation-button";
export { applyLayoutWords, insertDictation, type Insertion } from "./dictation";
export { useSpeechRecognition, PROBLEM_TEXT, type RecognitionProblem, type Transcribe } from "./use-speech-recognition";
export { useSpeechOutput } from "./use-speech-output";
export { useVoicePreference } from "./use-voice-preference";
export { DEFAULT_PREFERENCE, readPreference, writePreference, type VoicePreference } from "./preference";
export { chosenOption, cleanTranscript, editDistance, spokenDigits, spokenNumbers } from "./transcript";
export { toSpeakable } from "./speakable";
export { chooseVoice, voiceGender, FALLBACK_PITCH, type VoiceChoice, type VoiceGender } from "./voice-choice";
export { createEndOfSpeech, type EndOfSpeech } from "./end-of-speech";
export { recognitionConstructor } from "./speech-types";
