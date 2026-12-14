"use client";

import * as React from "react";
import { recognitionConstructor, type Recognition } from "./speech-types";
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
  "no-speech": "Nothing was heard. Hold the button and speak.",
  "no-microphone": "No microphone was found.",
  network: "The browser's speech service could not be reached. Type the question instead.",
  failed: "Voice could not start. Type the question instead.",
};

/**
 * One spoken question at a time. `start` listens until the person stops speaking (or `stop`), shows the words as they
 * come (`interim`) and calls `onHeard` once with the final words, cleaned. Audio is handled by the browser's own speech
 * service; this module keeps nothing of it.
 */
export function useSpeechRecognition({ language, onHeard }: { language: string; onHeard: (heard: string) => void }) {
  const [supported, setSupported] = React.useState(false);
  const [listening, setListening] = React.useState(false);
  const [interim, setInterim] = React.useState("");
  const [problem, setProblem] = React.useState<RecognitionProblem | null>(null);
  const recognition = React.useRef<Recognition | null>(null);
  const onHeardRef = React.useRef(onHeard);
  React.useEffect(() => {
    onHeardRef.current = onHeard;
  });
  React.useEffect(() => {
    setSupported(recognitionConstructor() !== null);
    return () => recognition.current?.abort();
  }, []);

  const start = React.useCallback(() => {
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

  const stop = React.useCallback(() => recognition.current?.stop(), []);
  return { supported, listening, interim, problem, start, stop, clearProblem: () => setProblem(null) };
}
