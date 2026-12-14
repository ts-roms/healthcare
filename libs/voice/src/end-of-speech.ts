export interface EndOfSpeechOptions {
  /** Level (0–1) above which sound counts as speech. */
  threshold?: number;
  /** Quiet this long after speech ends the recording. */
  silenceMs?: number;
  /** No speech at all within this long ends it as "nothing heard". */
  noSpeechMs?: number;
  /** A recording never runs longer than this. */
  maxMs?: number;
}

export type EndOfSpeech = "listening" | "done" | "no-speech" | "too-long";

/**
 * Decides when a recording should stop, from the sound level sampled over time. Pure, so the timing is testable: feed it
 * `(level, nowMs)` and act on what it answers.
 */
export function createEndOfSpeech(options: EndOfSpeechOptions = {}) {
  const threshold = options.threshold ?? 0.04;
  const silenceMs = options.silenceMs ?? 1200;
  const noSpeechMs = options.noSpeechMs ?? 6000;
  const maxMs = options.maxMs ?? 12000;
  let startedAt: number | null = null;
  let lastSpeechAt: number | null = null;
  return {
    sample(level: number, now: number): EndOfSpeech {
      startedAt ??= now;
      if (level >= threshold) lastSpeechAt = now;
      if (now - startedAt >= maxMs) return lastSpeechAt === null ? "no-speech" : "too-long";
      if (lastSpeechAt === null) return now - startedAt >= noSpeechMs ? "no-speech" : "listening";
      return now - lastSpeechAt >= silenceMs ? "done" : "listening";
    },
  };
}
