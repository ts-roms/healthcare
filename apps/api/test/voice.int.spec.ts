import { createServer, type IncomingMessage, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { as, auditRows, createStaff, createTenant, createTestApp, login, type Tenant, type TestContext } from "./harness";

/**
 * Spoken questions and dictation (docs/architecture/voice.md): a short recording is turned into words by the organization's
 * own speech server and nothing else — no record is read, nothing is kept, and the audit trail names the size, language and
 * outcome but never the audio or the words. Run against a real HTTP speech server (a small fake of the OpenAI-compatible
 * transcription endpoint) so the real client is exercised, not a stub.
 */

/** About 300 bytes of "audio": the route checks size and encoding, not that it is sound. */
const AUDIO = Buffer.from("a".repeat(300)).toString("base64");
/** Words the fake recognizer "hears": a patient's name, which must never reach the audit trail. */
const HEARD = "  open   Juanita Placeholder labs ";
const body = (extra: object = {}) => ({ audio: AUDIO, mimeType: "audio/webm", language: "en-PH", ...extra });

interface Received {
  path: string;
  authorization: string | undefined;
  raw: string;
}

function startFakeSpeechServer() {
  const received: Received[] = [];
  let mode: "ok" | "down" | "long" = "ok";
  const server: Server = createServer((req: IncomingMessage, res) => {
    const chunks: Buffer[] = [];
    req.on("data", (c: Buffer) => chunks.push(c));
    req.on("end", () => {
      received.push({ path: req.url ?? "", authorization: req.headers.authorization, raw: Buffer.concat(chunks).toString("latin1") });
      if (mode === "down") {
        res.writeHead(503).end("busy");
        return;
      }
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ text: mode === "long" ? "word ".repeat(1200) : HEARD }));
    });
  });
  return new Promise<{ url: string; received: Received[]; setMode: (m: typeof mode) => void; close: () => Promise<void> }>((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address() as AddressInfo;
      resolve({
        url: `http://127.0.0.1:${port}`,
        received,
        setMode: (m) => (mode = m),
        close: () => new Promise<void>((done) => server.close(() => done())),
      });
    });
  });
}

const apiFor = (ctx: TestContext, tenant: Tenant) => (token: string) => ({
  get: (url: string) => ctx.http().get(`/api/v1${url}`).set(as(token, tenant.facilityId)),
  post: (url: string, payload: object = {}) => ctx.http().post(`/api/v1${url}`).set(as(token, tenant.facilityId)).send(payload),
});

describe("voice: no speech server configured", () => {
  let ctx: TestContext;
  let tenant: Tenant;
  let physician: string;

  beforeAll(async () => {
    ctx = await createTestApp();
    tenant = await createTenant(ctx.pool, "voice-off");
    await createStaff(ctx.pool, tenant, "physician@voice-off.ph", ["physician"]);
    physician = (await login(ctx, "physician@voice-off.ph")).accessToken;
  });
  afterAll(() => ctx.close());

  it("says the browser's own recognition is the engine, and refuses to transcribe or dictate", async () => {
    const api = apiFor(ctx, tenant)(physician);
    expect((await api.get("/voice/status").expect(200)).body).toEqual({ engine: "browser" });
    expect((await api.post("/voice/transcribe", body()).expect(422)).body.error.code).toBe("integration_not_configured");
    expect((await api.post("/voice/dictate", body()).expect(422)).body.error.code).toBe("integration_not_configured");
  });
});

describe("voice: speech server configured", () => {
  let ctx: TestContext;
  let tenant: Tenant;
  let speech: Awaited<ReturnType<typeof startFakeSpeechServer>>;
  const tokens: Record<string, string> = {};
  const api = (role: string) => apiFor(ctx, tenant)(tokens[role]!);

  beforeAll(async () => {
    speech = await startFakeSpeechServer();
    ctx = await createTestApp({}, { SPEECH_URL: speech.url, SPEECH_MODEL: "test-model", SPEECH_API_KEY: "test-key" });
    tenant = await createTenant(ctx.pool, "voice-on");
    // physician: writes notes; receptionist: searches patients but writes no notes; queue_display: neither.
    for (const role of ["physician", "receptionist", "queue_display"]) {
      await createStaff(ctx.pool, tenant, `${role}@voice-on.ph`, [role]);
      tokens[role] = (await login(ctx, `${role}@voice-on.ph`)).accessToken;
    }
  });
  afterAll(async () => {
    await ctx.close();
    await speech.close();
  });
  beforeEach(() => speech.setMode("ok"));

  it("grants voice.use to everyone who may ask the assistant or search for patients, and no one else", async () => {
    const rows = await ctx.pool.query<{ key: string; n: number }>(
      `SELECT r.key, count(*) FILTER (WHERE rp.permission_key = 'voice.use')::int AS n
         FROM role r JOIN role_permission rp ON rp.role_id = r.id
        WHERE r.is_system GROUP BY r.key`,
    );
    const asking = await ctx.pool.query<{ key: string }>(
      `SELECT DISTINCT r.key FROM role r JOIN role_permission rp ON rp.role_id = r.id
        WHERE r.is_system AND rp.permission_key IN ('assistant.ask', 'patient.search')`,
    );
    const mayAsk = new Set(asking.rows.map((r) => r.key));
    for (const row of rows.rows) expect({ role: row.key, hasVoice: row.n > 0 }).toEqual({ role: row.key, hasVoice: mayAsk.has(row.key) });
    expect(mayAsk.has("physician")).toBe(true);
    expect(mayAsk.has("queue_display")).toBe(false);
  });

  it("reports the server engine", async () => {
    expect((await api("receptionist").get("/voice/status").expect(200)).body).toEqual({ engine: "server" });
  });

  it("turns a recording into cleaned words through the configured server", async () => {
    const before = speech.received.length;
    const result = await api("receptionist")
      .post("/voice/transcribe", body({ language: "fil-PH" }))
      .expect(200);
    expect(result.body).toEqual({ text: "open Juanita Placeholder labs" });
    const sent = speech.received.at(-1)!;
    expect(speech.received.length).toBe(before + 1);
    expect(sent.path).toBe("/v1/audio/transcriptions");
    expect(sent.authorization).toBe("Bearer test-key");
    expect(sent.raw).toContain('name="model"\r\n\r\ntest-model');
    expect(sent.raw).toContain('name="language"\r\n\r\ntl');
    expect(sent.raw).toContain("no-shows");
    expect(sent.raw).not.toContain("Clinical note dictated");
  });

  it("audits size, language and outcome only: never the audio or the words", async () => {
    await api("receptionist").post("/voice/transcribe", body()).expect(200);
    const rows = await auditRows(ctx.pool, "action = 'voice.transcribe'");
    expect(rows.at(-1)).toMatchObject({ outcome: "success", metadata: { bytes: 300, language: "en-PH", outcome: "heard" } });
    const everything = JSON.stringify(await auditRows(ctx.pool));
    expect(everything).not.toContain("Placeholder");
    expect(everything).not.toContain(AUDIO);
  });

  it("dictation needs encounter.write as well, and uses its own prompt and a longer limit", async () => {
    await api("receptionist").post("/voice/dictate", body()).expect(403);
    await api("queue_display").post("/voice/dictate", body()).expect(403);
    speech.setMode("long");
    const result = await api("physician").post("/voice/dictate", body()).expect(200);
    expect(result.body.text.length).toBeGreaterThan(200);
    expect(result.body.text.length).toBeLessThanOrEqual(4000);
    expect(speech.received.at(-1)!.raw).toContain("Clinical note dictated by a doctor");
    // A typed-question transcription keeps to the question box's 200 characters.
    const question = await api("receptionist").post("/voice/transcribe", body()).expect(200);
    speech.setMode("long");
    const long = await api("receptionist").post("/voice/transcribe", body()).expect(200);
    expect(question.body.text.length).toBeLessThanOrEqual(200);
    expect(long.body.text.length).toBeLessThanOrEqual(200);
    const dictated = await auditRows(ctx.pool, "action = 'voice.dictate'");
    expect(dictated.at(-1)?.metadata).toMatchObject({ bytes: 300, language: "en-PH", outcome: "heard" });
  });

  it("needs voice.use", async () => {
    await api("queue_display").get("/voice/status").expect(403);
    await api("queue_display").post("/voice/transcribe", body()).expect(403);
    await ctx.http().post("/api/v1/voice/transcribe").send(body()).expect(401);
  });

  it("refuses recordings that are not what they say", async () => {
    const api2 = api("physician");
    await api2.post("/voice/transcribe", body({ audio: "short" })).expect(400);
    await api2.post("/voice/transcribe", body({ audio: "not base64 !!!".repeat(20) })).expect(400);
    await api2.post("/voice/transcribe", body({ mimeType: "video/mp4" })).expect(400);
    await api2.post("/voice/transcribe", body({ language: "fr-FR" })).expect(400);
    await api2.post("/voice/transcribe", body({ audio: "A".repeat(880_001) })).expect(400);
  });

  it("answers an unreachable speech server with speech_unavailable, never an empty verdict, and still audits", async () => {
    speech.setMode("down");
    const result = await api("physician").post("/voice/transcribe", body()).expect(422);
    expect(result.body.error.code).toBe("speech_unavailable");
    const rows = await auditRows(ctx.pool, "action = 'voice.transcribe'");
    expect(rows.at(-1)?.metadata).toMatchObject({ outcome: "unavailable" });
  });
});
