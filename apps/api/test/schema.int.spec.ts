import * as audit from "@healthcare/audit";
import * as auth from "@healthcare/auth";
import * as billing from "@healthcare/billing";
import * as carePlan from "@healthcare/care-plan";
import * as clinic from "@healthcare/clinic";
import * as core from "@healthcare/core";
import * as dental from "@healthcare/dental";
import * as documents from "@healthcare/documents";
import * as interoperability from "@healthcare/interoperability";
import * as inventory from "@healthcare/inventory";
import * as laboratory from "@healthcare/laboratory";
import * as notification from "@healthcare/notification";
import * as organization from "@healthcare/organization";
import * as patient from "@healthcare/patient";
import * as philhealth from "@healthcare/philhealth";
import * as prescription from "@healthcare/prescription";
import * as telemedicine from "@healthcare/telemedicine";
import { getTableConfig, PgTable } from "drizzle-orm/pg-core";
import * as auditArchive from "../src/app/audit-retention/audit-archive.schema";
import * as assistant from "../src/app/assistant/assistant.schema";
import * as assistantAsk from "../src/app/assistant/ask/ask.schema";
import * as assistantVoiceCommands from "../src/app/assistant/voice-commands/voice-command.schema";
import * as kiosk from "../src/app/kiosk/kiosk.schema";
import * as managementReports from "../src/app/management-dashboard/management-report.schema";
import * as crm from "@healthcare/crm";
import { Pool } from "pg";
import { resetDatabase, TEST_DATABASE_URL } from "./harness";

/**
 * Migrations are the source of truth for the schema; the Drizzle table
 * definitions in each library must mirror them. This catches drift.
 */
describe("Drizzle schema matches migrations", () => {
  let pool: Pool;
  const tables = [
    audit,
    auth,
    billing,
    carePlan,
    clinic,
    core,
    dental,
    documents,
    interoperability,
    inventory,
    laboratory,
    notification,
    organization,
    patient,
    philhealth,
    prescription,
    telemedicine,
    // The API's own tables (ADR-0011): scheduled management reports.
    managementReports,
    auditArchive,
    kiosk,
    assistant,
    assistantAsk,
    assistantVoiceCommands,
    crm,
  ]
    .flatMap((module) => Object.values(module))
    .filter((value): value is PgTable => value instanceof PgTable);

  beforeAll(async () => {
    pool = new Pool({ connectionString: TEST_DATABASE_URL, max: 1 });
    await resetDatabase(pool);
  });

  afterAll(() => pool.end());

  it("covers the tables", () => {
    expect(tables.length).toBeGreaterThanOrEqual(45);
  });

  it.each(tables.map((table) => [getTableConfig(table).name, table] as const))("%s", async (name, table) => {
    const { rows } = await pool.query<{ column_name: string; is_nullable: string }>(
      `SELECT column_name, is_nullable FROM information_schema.columns WHERE table_schema = 'public' AND table_name = $1`,
      [name],
    );
    const database = Object.fromEntries(rows.map((r) => [r.column_name, r.is_nullable === "NO"]));
    const code = Object.fromEntries(getTableConfig(table).columns.map((c) => [c.name, c.notNull]));
    expect(code).toEqual(database);
  });
});
