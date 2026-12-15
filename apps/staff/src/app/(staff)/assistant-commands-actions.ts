"use server";

import { actionResult, type ActionResult } from "@/lib/api/action-result";
import { api } from "@/lib/api/client";
import type { VoiceCommand } from "@/lib/api/types";

/** The organization's active commands, for the command bar and the Ask chat to match what a person says or types. */
export async function loadVoiceCommands(): Promise<ActionResult<VoiceCommand[]>> {
  return actionResult(() => api<VoiceCommand[]>("/assistant/voice-commands"));
}
