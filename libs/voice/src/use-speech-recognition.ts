"use client";

import * as React from "react";
import { recognitionConstructor, type Recognition } from "./speech-types";
import { blobToBase64, recordingSupported, recordUntilQuiet, type Recording } from "./recorder";
import type { EndOfSpeechOptions } from "./end-of-speech";
import { cleanTranscript } from "./transcript";

export type RecognitionProblem = "denied" | "no-speech" | "no-microphone" | "network" | "failed";

const PROBLEM: Record<string, RecognitionProblem> = {
  "not-allowed": "denied",
  "service-not-allowed": "denied",
  "no-speech": "no-speech",
  "audio-capture": "no-microphone",
  network: "network",
};

export const PROBLEM_TEXT: Record<RecognitionProblem, string> = {
  denied: "The microphone is blocked. Allow it for this site in the browser's address bar, then try again.",
  "no-speech": "Nothing was heard. Select the microphone and speak.",
  "no-microphone": "No microphone was found.",
  network: "The speech service could not be reached. Type the question instead.",
  failed: "Voice could not start. Type the question instead.",
};

/** A recording as the application's own speech server takes it; returns the words (or throws when it cannot). */
export type Transcribe = (recording: { audio: string; mimeType: string; language: string }) => Promise<string>;

/**
 * One spoken question at a time. By default the browser's own recognition listens (`start` … until the person stops
 * speaking, `interim` shows the words as they come). With `transcribe`, the microphone is recorded instead — in memory
 * only, until a quiet moment — and the application's own speech server turns it into words, so the audio never goes to a
 * browser company. Either way `onHeard` is called once with the final words, cleaned. This module keeps nothing of the audio.
 */
export function useSpeechRecognition({
  language,
  onHeard,
  transcribe,
  recording: recordingOptions,
  keepLayout = false,
}: {
  language: string;
  onHeard: (heard: string) => void;
  transcribe?: Transcribe;
  /** When a recording stops (server engine only); a note's dictation waits longer than a question. */
  recording?: EndOfSpeechOptions;
  /** Keep line breaks and length in what is heard (dictation) instead of cleaning it into one short question. */
  keepLayout?: boolean;
}) {
  const [supported, setSupported] = React.useState(false);
  const [listening, setListening] = React.useState(false);
  const [transcribing, setTranscribing] = React.useState(false);
  const [interim, setInterim] = React.useState("");
  const [problem, setProblem] = React.useState<RecognitionProblem | null>(null);
  const recognition = React.useRef<Recognition | null>(null);
  const recording = React.useRef<Recording | null>(null);
  const onHeardRef = React.useRef(onHeard);
  const transcribeRef = React.useRef(transcribe);
  const serverEngine = transcribe !== undefined;
  React.useEffect(() => {
    onHeardRef.current = onHeard;
    transcribeRef.current = transcribe;
  });
  React.useEffect(() => {
    setSupported(serverEngine ? recordingSupported() : recognitionConstructor() !== null);
    return () => {
      recognition.current?.abort();
      recording.current?.abort();
    };
  }, [serverEngine]);

  const startRecorded = React.useCallback(async () => {
    if (recording.current) return;
    setProblem(null);
    setInterim("");
    let current: Recording;
    try {
      current = await recordUntilQuiet(recordingOptions);
    } catch (error) {
      setProblem(
        (error as { name?: string }).name === "NotFoundError" ? "no-microphone" : (error as { name?: string }).name === "NotAllowedError" ? "denied" : "failed",
      );
      return;
    }
    recording.current = current;
    setListening(true);
    const outcome = await current.done;
    recording.current = null;
    setListening(false);
    if (outcome.kind === "none") {
      if (outcome.reason === "no-speech") setProblem("no-speech");
      return;
    }
    const send = transcribeRef.current;
    if (!send) return;
    setTranscribing(true);
    try {
      const heard = await send({ audio: await blobToBase64(outcome.blob), mimeType: outcome.mimeType, language });
      const text = keepLayout ? heard.replace(/[ \t]+/g, " ").trim() : cleanTranscript(heard);
      if (text) onHeardRef.current(text);
      else setProblem("no-speech");
    } catch {
      setProblem("network");
    } finally {
      setTranscribing(false);
    }
  }, [language, recordingOptions, keepLayout]);

  const startBrowser = React.useCallback(() => {
    const Ctor = recognitionConstructor();
    if (!Ctor || recognition.current) return;
    const r = new Ctor();
    r.lang = language;
    r.continuous = false;
    r.interimResults = true;
    r.maxAlternatives = 1;
    let final = "";
    let failed = false;
    r.onresult = (event) => {
      let live = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (!result) continue;
        const text = result[0]?.transcript ?? "";
        if (result.isFinal) final += ` ${text}`;
        else live += text;
      }
      setInterim(cleanTranscript(`${final} ${live}`));
    };
    r.onerror = (event) => {
      failed = true;
      setProblem(PROBLEM[event.error] ?? (event.error === "aborted" ? null : "failed"));
    };
    r.onend = () => {
      recognition.current = null;
      setListening(false);
      setInterim("");
      const heard = cleanTranscript(final);
      if (heard && !failed) onHeardRef.current(heard);
    };
    setProblem(null);
    setInterim("");
    recognition.current = r;
    try {
      r.start();
      setListening(true);
    } catch {
      recognition.current = null;
      setProblem("failed");
    }
  }, [language]);

  const start = React.useCallback(() => {
    if (serverEngine) void startRecorded();
    else startBrowser();
  }, [serverEngine, startRecorded, startBrowser]);
  const stop = React.useCallback(() => {
    recognition.current?.stop();
    recording.current?.stop();
  }, []);
  return { supported, listening, transcribing, interim, problem, start, stop, clearProblem: () => setProblem(null) };
}
