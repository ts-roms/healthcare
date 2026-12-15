import { boolean, integer, jsonb, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

// Mirrors database/migrations/0162_assistant_voice_commands.sql (the migration is the source of truth). Part of the
// API's assistant composition (ADR-0018, ADR-0019).

const ts = (name: string) => timestamp(name, { withTimezone: true });

export type VoiceCommandKind = "screen" | "report";
export interface VoiceCommandStep {
  questionId: string;
  period?: string;
  compare?: "previous" | "last-year";
}

/** An administrator's phrase for the whole organization: open a screen, or run a short list of Ask's questions. */
export const assistantVoiceCommand = pgTable("assistant_voice_command", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizationId: uuid("organization_id").notNull(),
  phrase: text("phrase").notNull(),
  title: text("title").notNull(),
  kind: text("kind").$type<VoiceCommandKind>().notNull(),
  href: text("href"),
  steps: jsonb("steps").$type<VoiceCommandStep[]>().notNull().default([]),
  active: boolean("active").notNull().default(true),
  version: integer("version").notNull().default(1),
  createdBy: uuid("created_by").notNull(),
  createdAt: ts("created_at").notNull().defaultNow(),
  updatedBy: uuid("updated_by").notNull(),
  updatedAt: ts("updated_at").notNull().defaultNow(),
});
