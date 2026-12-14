import { createEndOfSpeech, type EndOfSpeech, type EndOfSpeechOptions } from "./end-of-speech";

const MIME_CANDIDATES = ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"] as const;

/** Whether this browser can record the microphone (the engine that sends speech to the organization's own server). */
export function recordingSupported(): boolean {
  return typeof window !== "undefined" && typeof MediaRecorder !== "undefined" && !!navigator.mediaDevices?.getUserMedia;
}

function pickMimeType(): string {
  return MIME_CANDIDATES.find((m) => MediaRecorder.isTypeSupported(m)) ?? "";
}

export type RecordingOutcome = { kind: "audio"; blob: Blob; mimeType: string } | { kind: "none"; reason: EndOfSpeech | "stopped-early" };

export interface Recording {
  /** Ends the recording now (the person stopped it); the outcome still resolves. */
  stop(): void;
  /** Throws the recording away without an outcome of audio. */
  abort(): void;
  done: Promise<RecordingOutcome>;
}

/**
 * Records until the person stops speaking (a quiet moment), they stop it, or it runs too long. Everything is released —
 * the microphone, the audio context, the recorder — whatever the ending. The audio exists only in memory.
 */
export async function recordUntilQuiet(options: EndOfSpeechOptions = {}): Promise<Recording> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
  const mimeType = pickMimeType();
  const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
  const chunks: Blob[] = [];
  const context = new AudioContext();
  const analyser = context.createAnalyser();
  analyser.fftSize = 1024;
  context.createMediaStreamSource(stream).connect(analyser);
  const samples = new Uint8Array(analyser.fftSize);
  const endOfSpeech = createEndOfSpeech(options);
  let reason: EndOfSpeech | "stopped-early" = "stopped-early";
  let discarded = false;

  const release = () => {
    clearInterval(timer);
    stream.getTracks().forEach((t) => t.stop());
    void context.close().catch(() => undefined);
  };
  const timer = setInterval(() => {
    analyser.getByteTimeDomainData(samples);
    let peak = 0;
    for (const s of samples) peak = Math.max(peak, Math.abs(s - 128) / 128);
    const state = endOfSpeech.sample(peak, performance.now());
    if (state !== "listening" && recorder.state === "recording") {
      reason = state;
      recorder.stop();
    }
  }, 100);

  const done = new Promise<RecordingOutcome>((resolve) => {
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data);
    };
    recorder.onstop = () => {
      release();
      const type = recorder.mimeType || mimeType || "audio/webm";
      if (discarded || reason === "no-speech" || chunks.length === 0) resolve({ kind: "none", reason: discarded ? "stopped-early" : reason });
      else resolve({ kind: "audio", blob: new Blob(chunks, { type }), mimeType: type.split(";")[0] ?? type });
    };
    recorder.onerror = () => {
      release();
      resolve({ kind: "none", reason: "stopped-early" });
    };
  });
  recorder.start();
  return {
    stop: () => {
      if (recorder.state === "recording") {
        reason = "done";
        recorder.stop();
      }
    },
    abort: () => {
      discarded = true;
      if (recorder.state === "recording") recorder.stop();
      else release();
    },
    done,
  };
}

/** A recording as base64 text, for a JSON request. */
export async function blobToBase64(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  return btoa(binary);
}
