/**
 * Creates (or updates the password of) the login role the API and workers connect as: `healthcare_api`, a member of
 * `healthcare_app` (migration 0109, docs/runbooks/database-roles.md). Run after migrations, as the owner — the
 * self-hosted `migrate` service does (infrastructure/self-host). Idempotent.
 *
 *   MIGRATION_DATABASE_URL (else DATABASE_URL)  the owner's connection
 *   APP_DATABASE_PASSWORD                       the password of `healthcare_api` (at least 24 characters)
 *   APP_DATABASE_ROLE                           optional, default `healthcare_api`
 */
import "dotenv/config";
import { Pool } from "pg";
import { describeError } from "./describe-error";

const ROLE_NAME = /^[a-z_][a-z0-9_]{0,62}$/;

async function main(): Promise<void> {
  const url = process.env.MIGRATION_DATABASE_URL || process.env.DATABASE_URL;
  const password = process.env.APP_DATABASE_PASSWORD;
  const role = process.env.APP_DATABASE_ROLE || "healthcare_api";
  if (!url) throw new Error("Set MIGRATION_DATABASE_URL (the owner's connection)");
  if (!password || password.length < 24) throw new Error("Set APP_DATABASE_PASSWORD (at least 24 characters)");
  if (!ROLE_NAME.test(role)) throw new Error("APP_DATABASE_ROLE must be a plain lowercase name");

  const pool = new Pool({ connectionString: url, max: 1 });
  const client = await pool.connect();
  try {
    const group = await client.query("SELECT 1 FROM pg_roles WHERE rolname = 'healthcare_app'");
    if (group.rowCount === 0) throw new Error("Role healthcare_app does not exist: run the migrations first");
    const exists = (await client.query("SELECT 1 FROM pg_roles WHERE rolname = $1", [role])).rowCount === 1;
    // DDL takes no parameters: the role name is checked above and the password is quoted by the driver.
    const quotedPassword = client.escapeLiteral(password);
    if (exists) {
      await client.query(`ALTER ROLE ${role} WITH LOGIN NOSUPERUSER NOBYPASSRLS PASSWORD ${quotedPassword}`);
      await client.query(`GRANT healthcare_app TO ${role}`);
    } else {
      await client.query(`CREATE ROLE ${role} LOGIN NOSUPERUSER NOBYPASSRLS PASSWORD ${quotedPassword} IN ROLE healthcare_app`);
    }
    console.log(`${exists ? "Updated" : "Created"} login role ${role} (member of healthcare_app)`);
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((error: unknown) => {
  console.error(describeError(error));
  process.exit(1);
});
