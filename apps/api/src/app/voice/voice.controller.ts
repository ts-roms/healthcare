import { Body, Controller, Get, HttpCode, Post } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { type Actor, CurrentActor, RequirePermissions } from "@healthcare/core";
import { RateLimitPerPerson } from "../rate-limit.guard";
import { TranscribeDto } from "./voice.dto";
import { VoiceService } from "./voice.service";

/** Recordings a person may send a minute (each is a few seconds of speech). */
const TRANSCRIBE_LIMIT = 20;
/** Dictated clips a person may send a minute (each up to about a minute of speech). */
const DICTATE_LIMIT = 10;

/**
 * Spoken questions (docs/architecture/voice.md, "Self-hosted speech"): turns a short recording into words on the
 * organization's own speech server. It reads no record and returns only text; the words then go through the same readers
 * and permission-checked routes as typed ones.
 */
@ApiTags("voice")
@ApiBearerAuth()
@RequirePermissions("voice.use")
@Controller({ path: "voice", version: "1" })
export class VoiceController {
  constructor(private readonly voice: VoiceService) {}

  @Get("status")
  @ApiOperation({ summary: "Whether speech is recognised on the server (`server`) or only by the browser (`browser`)" })
  status() {
    return this.voice.status();
  }

  @Post("transcribe")
  @HttpCode(200)
  @RateLimitPerPerson(TRANSCRIBE_LIMIT)
  @ApiOperation({ summary: "Words from a short recording (kept nowhere; audited without the audio or the words)" })
  transcribe(@CurrentActor() actor: Actor, @Body() body: TranscribeDto) {
    return this.voice.transcribe(actor, body);
  }

  @Post("dictate")
  @HttpCode(200)
  @RequirePermissions("voice.use", "encounter.write")
  @RateLimitPerPerson(DICTATE_LIMIT)
  @ApiOperation({ summary: "Words from a clip dictated into a consultation note (transcription only; kept nowhere; audited without the audio or the words)" })
  dictate(@CurrentActor() actor: Actor, @Body() body: TranscribeDto) {
    return this.voice.dictate(actor, body);
  }
}
