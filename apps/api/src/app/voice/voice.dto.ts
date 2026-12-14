import { createZodDto } from "nestjs-zod";
import { z } from "zod";

/** About 650 KB of audio once decoded: ten or so seconds of speech in a browser's compressed format, well under the 1 MB body limit. */
export const MAX_BASE64_LENGTH = 880_000;

export const transcribeSchema = z.object({
  audio: z
    .string()
    .min(100)
    .max(MAX_BASE64_LENGTH)
    .regex(/^[A-Za-z0-9+/]+={0,2}$/, "audio is base64"),
  mimeType: z.enum(["audio/webm", "audio/ogg", "audio/mp4", "audio/wav"]),
  language: z.enum(["en-PH", "fil-PH"]).default("en-PH"),
});
export class TranscribeDto extends createZodDto(transcribeSchema) {}
