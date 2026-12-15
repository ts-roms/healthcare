"use client";

import * as React from "react";
import { toSpeakable } from "./speakable";
import { chooseVoice, type VoiceChoice } from "./voice-choice";

/**
 * Reads a short sentence aloud with the browser's own voices, in the voice the person chose when the browser has one of
 * that kind. The sentence is made speakable first (pesos, percentages, no markup). Newer speech replaces older speech;
 * nothing queues.
 */
export function useSpeechOutput(language: string, choice: VoiceChoice = "default") {
  const [supported, setSupported] = React.useState(false);
  const [voices, setVoices] = React.useState<SpeechSynthesisVoice[]>([]);
  React.useEffect(() => {
    const available = typeof window !== "undefined" && "speechSynthesis" in window;
    setSupported(available);
    if (!available) return;
    const load = () => setVoices(window.speechSynthesis.getVoices());
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", load);
      window.speechSynthesis.cancel();
    };
  }, []);
  const speak = React.useCallback(
    (text: string) => {
      const sentence = toSpeakable(text);
      if (typeof window === "undefined" || !("speechSynthesis" in window) || !sentence) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(sentence);
      utterance.lang = language;
      const chosen = chooseVoice(voices, choice, language);
      if (chosen.voice) utterance.voice = chosen.voice;
      utterance.pitch = chosen.pitch;
      window.speechSynthesis.speak(utterance);
    },
    [language, choice, voices],
  );
  const cancel = React.useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
  }, []);
  return { supported, speak, cancel };
}
