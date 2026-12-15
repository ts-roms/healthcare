"use client";

import * as React from "react";
import { Loader2Icon, MicIcon, SquareIcon } from "lucide-react";
import { Button } from "@healthcare/ui/primitives";
import { PROBLEM_TEXT, type Transcribe, useSpeechRecognition } from "./use-speech-recognition";
import { useVoicePreference } from "./use-voice-preference";

/** A dictated clip waits for a longer pause than a question and may run longer. */
const DICTATION_RECORDING = { silenceMs: 2500, noSpeechMs: 8000, maxMs: 45_000 } as const;

/**
 * A microphone for dictating into a text field. Unlike `VoiceInput` it works only with the organization's own speech
 * server (`transcribe` is required): clinical words are never handed to a browser company's recognition. It records
 * until a longer pause, hands the words to `onText`, and shows nothing else; where they go, and the reading and
 * correcting of them, belong to the app.
 */
export function DictationButton({
  transcribe,
  onText,
  label,
  disabled,
  className,
}: {
  transcribe: Transcribe;
  onText: (text: string) => void;
  /** What is being dictated into, for the button's name ("Subjective"). */
  label: string;
  disabled?: boolean;
  className?: string;
}) {
  const [preference] = useVoicePreference();
  const { supported, listening, transcribing, problem, start, stop, clearProblem } = useSpeechRecognition({
    language: preference.language,
    onHeard: onText,
    transcribe,
    recording: DICTATION_RECORDING,
    keepLayout: true,
  });
  if (!supported) return null;
  return (
    <span className={className}>
      <Button
        type="button"
        variant={listening ? "default" : "ghost"}
        size="icon-sm"
        aria-label={listening ? `Stop dictating ${label}` : `Dictate ${label}`}
        aria-pressed={listening}
        title={listening ? "Stop dictating" : `Dictate ${label}`}
        disabled={disabled || transcribing}
        onClick={() => (listening ? stop() : start())}
      >
        {transcribing ? (
          <Loader2Icon aria-hidden className="animate-spin" />
        ) : listening ? (
          <SquareIcon aria-hidden className="animate-pulse" />
        ) : (
          <MicIcon aria-hidden />
        )}
      </Button>
      <span role="status" aria-live="polite" className="sr-only">
        {transcribing ? "Reading what you said…" : listening ? "Listening…" : ""}
      </span>
      {problem ? (
        <span role="alert" className="ml-2 text-meta text-warning-foreground">
          {PROBLEM_TEXT[problem]}{" "}
          <button type="button" className="underline" onClick={clearProblem}>
            Dismiss
          </button>
        </span>
      ) : null}
    </span>
  );
}
