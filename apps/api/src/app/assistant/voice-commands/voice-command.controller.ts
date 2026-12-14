import { Body, Controller, Get, HttpCode, Param, ParseUUIDPipe, Post, Put, StreamableFile } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { type Actor, CurrentActor, RequireFacility, RequirePermissions } from "@healthcare/core";
import { RateLimitPerPerson } from "../../rate-limit.guard";
import { VoiceCommandDto, VoiceCommandUpdateDto } from "./voice-command.dto";
import { VoiceCommandService } from "./voice-command.service";

/**
 * The organization's own commands for the command bar and Ask (docs/domains/assistant.md, "Commands"): administrators
 * define a phrase that opens a screen or runs a report of Ask's questions; everyone who may ask reads the active ones.
 */
@ApiTags("assistant")
@ApiBearerAuth()
@Controller({ path: "assistant/voice-commands", version: "1" })
export class VoiceCommandController {
  constructor(private readonly commands: VoiceCommandService) {}

  @Get()
  @RequirePermissions("assistant.ask")
  @ApiOperation({ summary: "The active commands (phrase, what it opens or which questions it asks), for matching what a person says" })
  active(@CurrentActor() actor: Actor) {
    return this.commands.active(actor);
  }

  @Get("manage")
  @RequirePermissions("assistant.configure")
  @ApiOperation({ summary: "Every command, switched off ones included" })
  all(@CurrentActor() actor: Actor) {
    return this.commands.all(actor);
  }

  @Get(":id/export")
  @RequireFacility()
  @RequirePermissions("assistant.ask")
  @RateLimitPerPerson(6)
  @ApiOperation({ summary: "A report command's figures as a CSV: its questions asked as the caller, with their own permissions (audited)" })
  async export(@CurrentActor() actor: Actor, @Param("id", ParseUUIDPipe) id: string): Promise<StreamableFile> {
    const { filename, body } = await this.commands.exportCsv(actor, id);
    return new StreamableFile(body, { type: "text/csv; charset=utf-8", disposition: `attachment; filename="${filename}"`, length: body.length });
  }

  @Post()
  @RequirePermissions("assistant.configure")
  @ApiOperation({ summary: "Add a command (audited)" })
  create(@CurrentActor() actor: Actor, @Body() body: VoiceCommandDto) {
    return this.commands.create(actor, body);
  }

  @Put(":id")
  @HttpCode(200)
  @RequirePermissions("assistant.configure")
  @ApiOperation({ summary: "Change a command or switch it off, with its current version (audited)" })
  update(@CurrentActor() actor: Actor, @Param("id", ParseUUIDPipe) id: string, @Body() body: VoiceCommandUpdateDto) {
    return this.commands.update(actor, id, body);
  }
}
