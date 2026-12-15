"use server";

import { z } from "zod";
import { actionResult, type ActionResult } from "@/lib/api/action-result";
import { api } from "@/lib/api/client";

/** Which engine turns speech into words here: the organization's own server, or only the browser's recognition. */
export async function voiceEngine(): Promise<"server" | "browser"> {
  const result = await actionResult(() => api<{ engine: "server" | "browser" }>("/voice/status"));
  // Without `voice.use` (or if the API cannot be reached) the browser's own recognition stays the engine.
  return result.ok ? result.data.engine : "browser";
}

const spokenSchema = z.object({
  audio: z.string().min(100).max(880_000),
  mimeType: z.enum(["audio/webm", "audio/ogg", "audio/mp4", "audio/wav"]),
  language: z.enum(["en-PH", "fil-PH"]),
});

/** A short recording to the API, which has the organization's own speech server turn it into words. Nothing is kept here. */
export async function transcribeSpeech(input: z.input<typeof spokenSchema>): Promise<ActionResult<{ text: string }>> {
  const parsed = spokenSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "That recording could not be read. Try again." };
  return actionResult(() => api<{ text: string }>("/voice/transcribe", { method: "POST", body: parsed.data }));
}

/** A clip dictated into a consultation note: the API (needs `encounter.write`) has the organization's own server turn it into words. */
export async function dictateSpeech(input: z.input<typeof spokenSchema>): Promise<ActionResult<{ text: string }>> {
  const parsed = spokenSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "That recording could not be read. Try again." };
  return actionResult(() => api<{ text: string }>("/voice/dictate", { method: "POST", body: parsed.data }));
}
