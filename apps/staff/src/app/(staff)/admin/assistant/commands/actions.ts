"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { actionResult, type ActionResult } from "@/lib/api/action-result";
import { api } from "@/lib/api/client";
import type { VoiceCommand } from "@/lib/api/types";

const step = z.object({
  questionId: z.string().regex(/^[a-z0-9][a-z0-9.-]{1,80}$/),
  period: z
    .string()
    .regex(/^[a-z0-9.-]{1,40}$/)
    .optional(),
  compare: z.enum(["previous", "last-year"]).optional(),
});
const common = {
  phrase: z.string().trim().min(2, "Say what people will say (at least 2 letters).").max(80),
  title: z.string().trim().min(1, "Give it a title.").max(80),
  active: z.boolean(),
};
const schema = z.discriminatedUnion("kind", [
  z.object({
    ...common,
    kind: z.literal("screen"),
    href: z
      .string()
      .regex(/^\/[^/]/, "Choose a screen.")
      .max(200),
  }),
  z.object({ ...common, kind: z.literal("report"), steps: z.array(step).min(1, "Add at least one question.").max(6) }),
]);
export type VoiceCommandForm = z.input<typeof schema>;

/** Adds a command, or changes one with the version the form was opened on (the API authorizes with assistant.configure and audits). */
export async function saveVoiceCommand(input: VoiceCommandForm, existing?: { id: string; version: number }): Promise<ActionResult<VoiceCommand>> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the command." };
  const result = await actionResult(() =>
    existing
      ? api<VoiceCommand>(`/assistant/voice-commands/${existing.id}`, { method: "PUT", body: { ...parsed.data, expectedVersion: existing.version } })
      : api<VoiceCommand>("/assistant/voice-commands", { method: "POST", body: parsed.data }),
  );
  revalidatePath("/admin/assistant/commands");
  return result;
}
