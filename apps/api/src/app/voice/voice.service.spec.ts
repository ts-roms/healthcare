import type { AuditService } from "@healthcare/audit";
import type { Actor } from "@healthcare/core";
import { type SpeechToText, SpeechUnavailableError } from "./speech-to-text";
import { VoiceService } from "./voice.service";

const actor = { userId: "u", organizationId: "o" } as unknown as Actor;
const input = { audio: Buffer.from("a".repeat(300)).toString("base64"), mimeType: "audio/webm", language: "en-PH" };

function setup(speech: Partial<SpeechToText> & { configured: boolean }) {
  const recorded: Array<{ action: string; metadata?: Record<string, unknown> }> = [];
  const audit = {
    recordStandalone: async (_a: Actor, e: { action: string; metadata?: Record<string, unknown> }) => void recorded.push(e),
  } as unknown as AuditService;
  return { service: new VoiceService(speech as SpeechToText, audit), recorded };
}

describe("VoiceService", () => {
  it("reports the engine in use", () => {
    expect(setup({ configured: true }).service.status()).toEqual({ engine: "server" });
    expect(setup({ configured: false }).service.status()).toEqual({ engine: "browser" });
  });

  it("returns cleaned words and audits size, language and outcome only", async () => {
    const { service, recorded } = setup({ configured: true, transcribe: async () => ({ text: "  open   Reyes labs " }) });
    await expect(service.transcribe(actor, input)).resolves.toEqual({ text: "open Reyes labs" });
    expect(recorded).toHaveLength(1);
    expect(recorded[0]?.metadata).toEqual({ bytes: 300, language: "en-PH", outcome: "heard" });
    expect(JSON.stringify(recorded)).not.toContain("Reyes");
  });

  it("answers nothing heard as empty text", async () => {
    const { service, recorded } = setup({ configured: true, transcribe: async () => ({ text: "  " }) });
    await expect(service.transcribe(actor, input)).resolves.toEqual({ text: "" });
    expect(recorded[0]?.metadata?.outcome).toBe("nothing_heard");
  });

  it("refuses when no server recognizer is configured", async () => {
    const { service } = setup({ configured: false });
    await expect(service.transcribe(actor, input)).rejects.toMatchObject({ code: "integration_not_configured" });
  });

  it("turns an unreachable recognizer into speech_unavailable and still audits", async () => {
    const { service, recorded } = setup({
      configured: true,
      transcribe: async () => {
        throw new SpeechUnavailableError("unreachable");
      },
    });
    await expect(service.transcribe(actor, input)).rejects.toMatchObject({ code: "speech_unavailable" });
    expect(recorded[0]?.metadata?.outcome).toBe("unavailable");
  });

  it("dictation keeps a longer text, uses its own prompt and is audited as voice.dictate", async () => {
    let prompt: string | undefined;
    const { service, recorded } = setup({
      configured: true,
      transcribe: async (i) => {
        prompt = i.prompt;
        return { text: "word ".repeat(500) };
      },
    });
    const { text } = await service.dictate(actor, input);
    expect(text.length).toBeGreaterThan(200);
    expect(text.length).toBeLessThanOrEqual(4000);
    expect(prompt).toContain("Clinical note");
    expect(recorded[0]?.action).toBe("voice.dictate");
    expect(JSON.stringify(recorded)).not.toContain("word word");
  });
});
