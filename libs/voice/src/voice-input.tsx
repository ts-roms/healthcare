"use client";

import * as React from "react";
import { Loader2Icon, MicIcon, SquareIcon, Volume2Icon, VolumeXIcon } from "lucide-react";
import { Button } from "@healthcare/ui/primitives";
import { cn } from "@healthcare/ui/lib/utils";
import { PROBLEM_TEXT, type Transcribe, useSpeechRecognition } from "./use-speech-recognition";
import { useVoicePreference } from "./use-voice-preference";

const VOICE_LABEL = { default: "Default voice", female: "Female voice", male: "Male voice" } as const;
const NEXT_VOICE = { default: "female", female: "male", male: "default" } as const;

/**
 * A microphone button for a question box. Click, speak, and the words are handed to `onHeard` (the app fills its own
 * box and shows what was heard before anything runs). The first use explains that the browser's own speech service
 * handles the audio. Renders nothing where the browser has no speech recognition, so a page loses nothing.
 */
export function VoiceInput({
  onHeard,
  disabled,
  className,
  showSpeakToggle = false,
  onListening,
  scope = "figures",
  transcribe,
}: {
  onHeard: (heard: string) => void;
  disabled?: boolean;
  className?: string;
  /** Also offers the switch that reads answers aloud (the app reads the preference with `useVoicePreference`). */
  showSpeakToggle?: boolean;
  /** Told what is being heard while listening (empty while waiting for speech), and `null` when not listening, so the app can show it where it likes. */
  onListening?: (interim: string | null) => void;
  /**
   * What may be spoken. `figures` (default): questions about figures, with the first-use note. `patients`: patient names
   * too, which needs a second, stronger acknowledgement because the browser's speech service hears the names.
   */
  scope?: "figures" | "patients";
  /**
   * The organization's own speech server. With it the microphone is recorded and sent there (never to a browser company),
   * so the note says so and spoken patient names need no second acknowledgement; without it the browser's own
   * recognition listens.
   */
  transcribe?: Transcribe;
}) {
  const [preference, setPreference] = useVoicePreference();
  const [explaining, setExplaining] = React.useState(false);
  const { supported, listening, transcribing, interim, problem, start, stop, clearProblem } = useSpeechRecognition({
    language: preference.language,
    onHeard,
    transcribe,
  });
  const ownServer = transcribe !== undefined;
  React.useEffect(() => onListening?.(listening ? interim : transcribing ? "…" : null), [listening, transcribing, interim, onListening]);
  if (!supported) return null;

  const press = () => {
    if (listening) return stop();
    if (!preference.accepted || (scope === "patients" && !ownServer && !preference.patientNames)) return setExplaining(true);
    start();
  };

  return (
    <div className={cn("grid gap-1.5", className)}>
      <div className="flex items-center gap-1">
        <Button
          type="button"
          variant={listening ? "default" : "outline"}
          size="icon"
          className="size-10 shrink-0"
          aria-label={listening ? "Stop listening" : "Ask by voice"}
          aria-pressed={listening}
          title={listening ? "Stop listening" : "Ask by voice"}
          disabled={disabled || transcribing}
          onClick={press}
        >
          {transcribing ? (
            <Loader2Icon aria-hidden className="animate-spin" />
          ) : listening ? (
            <SquareIcon aria-hidden className="animate-pulse" />
          ) : (
            <MicIcon aria-hidden />
          )}
        </Button>
        {showSpeakToggle ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-10 shrink-0"
            aria-label={preference.speak ? "Do not read answers aloud" : "Read answers aloud"}
            aria-pressed={preference.speak}
            title={preference.speak ? "Answers are read aloud" : "Answers are not read aloud"}
            onClick={() => setPreference({ speak: !preference.speak })}
          >
            {preference.speak ? <Volume2Icon aria-hidden /> : <VolumeXIcon aria-hidden />}
          </Button>
        ) : null}
        {showSpeakToggle && preference.speak ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="shrink-0 text-meta"
            aria-label={`Answer voice: ${VOICE_LABEL[preference.voice]}. Change`}
            title="Change the voice answers are read in"
            onClick={() => setPreference({ voice: NEXT_VOICE[preference.voice] })}
          >
            {VOICE_LABEL[preference.voice]}
          </Button>
        ) : null}
        <p role="status" aria-live="polite" className="sr-only">
          {transcribing ? "Reading what you said…" : listening ? (interim ? `Hearing: ${interim}` : "Listening…") : ""}
        </p>
      </div>
      {problem ? (
        <p role="alert" className="text-meta text-warning-foreground">
          {PROBLEM_TEXT[problem]}{" "}
          <button type="button" className="underline" onClick={clearProblem}>
            Dismiss
          </button>
        </p>
      ) : null}
      {explaining ? (
        <div role="group" aria-label="Before you use voice" className="grid gap-2 rounded-md border bg-muted p-2.5 text-meta">
          {ownServer ? (
            <p>
              Your voice is sent to your organization&apos;s own speech server to be turned into words. It is not sent to the browser&apos;s company. This
              application keeps no audio and no spoken words.
            </p>
          ) : scope === "patients" ? (
            <p>
              Spoken patient names are heard by your browser&apos;s speech service, which may send the audio to the browser&apos;s company (Google in Chrome,
              Microsoft in Edge) outside this application. Use this only where your organization allows it, in a place others cannot overhear, and say a name
              only when you need it. This application keeps no audio and no spoken words. You can always type instead.
            </p>
          ) : (
            <p>
              Voice uses your browser&apos;s speech service, which may send the audio to the browser&apos;s company (Google in Chrome, Microsoft in Edge). Speak
              only questions about figures — never a patient&apos;s name or details. This application keeps no audio.
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-1.5">
              Language
              <select
                className="rounded border bg-background px-1.5 py-0.5"
                value={preference.language}
                onChange={(e) => setPreference({ language: e.target.value === "fil-PH" ? "fil-PH" : "en-PH" })}
              >
                <option value="en-PH">English</option>
                <option value="fil-PH">Filipino</option>
              </select>
            </label>
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setPreference(scope === "patients" && !ownServer ? { accepted: true, patientNames: true } : { accepted: true });
                setExplaining(false);
                // The browser asks for the microphone when listening starts.
                queueMicrotask(start);
              }}
            >
              Understood, start
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setExplaining(false)}>
              Not now
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
