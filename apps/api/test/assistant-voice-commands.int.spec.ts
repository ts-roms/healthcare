import { as, auditRows, createStaff, createTenant, createTestApp, login, type Tenant, type TestContext } from "./harness";

/**
 * Commands an administrator defines for the organization (docs/domains/assistant.md, "Commands"): a phrase that opens a
 * screen or runs a report, which is only a list of Ask's catalogue questions. Administrators change them; everyone who
 * may ask reads the active ones; nothing is run or read here.
 */
describe("assistant voice commands", () => {
  let ctx: TestContext;
  let tenant: Tenant;
  let other: Tenant;
  let admin: string;
  let nurse: string;
  let noAsk: string;
  let stranger: string;

  const api = (token: string, facilityId = tenant.facilityId) => ({
    get: (url: string) => ctx.http().get(`/api/v1${url}`).set(as(token, facilityId)),
    post: (url: string, body: object = {}) => ctx.http().post(`/api/v1${url}`).set(as(token, facilityId)).send(body),
    put: (url: string, body: object = {}) => ctx.http().put(`/api/v1${url}`).set(as(token, facilityId)).send(body),
  });
  const report = {
    kind: "report",
    phrase: "Inventory report",
    title: "Inventory report",
    steps: [{ questionId: "inventory.low" }, { questionId: "inventory.expiring" }],
  };

  beforeAll(async () => {
    ctx = await createTestApp();
    tenant = await createTenant(ctx.pool, "vc-org");
    other = await createTenant(ctx.pool, "vc-other");
    await createStaff(ctx.pool, tenant, "admin@vc.ph", ["org_admin"]);
    await createStaff(ctx.pool, tenant, "nurse@vc.ph", ["nurse"]);
    await createStaff(ctx.pool, tenant, "da@vc.ph", ["dental_assistant"]);
    await createStaff(ctx.pool, other, "admin@vc-other.ph", ["org_admin"]);
    admin = (await login(ctx, "admin@vc.ph")).accessToken;
    nurse = (await login(ctx, "nurse@vc.ph")).accessToken;
    noAsk = (await login(ctx, "da@vc.ph")).accessToken;
    stranger = (await login(ctx, "admin@vc-other.ph")).accessToken;
  }, 60_000);

  afterAll(async () => {
    await ctx.close();
  });

  it("an administrator adds a report and a screen; the phrase is stored normalised and the change is audited", async () => {
    const created = (await api(admin).post("/assistant/voice-commands", report).expect(201)).body;
    expect(created).toMatchObject({ phrase: "inventory report", kind: "report", href: null, active: true, version: 1 });
    expect(created.steps).toHaveLength(2);
    const screen = (
      await api(admin).post("/assistant/voice-commands", { kind: "screen", phrase: "Open Cashier", title: "Billing", href: "/billing" }).expect(201)
    ).body;
    expect(screen).toMatchObject({ phrase: "cashier", kind: "screen", href: "/billing", steps: [] });
    const rows = await auditRows(ctx.pool, "action = 'assistant.voice-command.create'");
    expect(rows).toHaveLength(2);
    expect(JSON.stringify(rows)).not.toContain("questionId");
  });

  it("refuses what is not a command: a repeated phrase, a number alone, an unknown question, a foreign address", async () => {
    await api(admin)
      .post("/assistant/voice-commands", { ...report, phrase: "open inventory report" })
      .expect(409);
    await api(admin).post("/assistant/voice-commands", { kind: "screen", phrase: "0042", title: "x", href: "/billing" }).expect(422);
    await api(admin)
      .post("/assistant/voice-commands", { kind: "report", phrase: "secret", title: "x", steps: [{ questionId: "patients.everything" }] })
      .expect(422);
    await api(admin).post("/assistant/voice-commands", { kind: "screen", phrase: "elsewhere", title: "x", href: "https://example.com" }).expect(400);
    await api(admin).post("/assistant/voice-commands", { kind: "report", phrase: "too many", title: "x", steps: [] }).expect(400);
    await api(admin)
      .post("/assistant/voice-commands", { kind: "report", phrase: "no compare", title: "x", steps: [{ questionId: "inventory.low", compare: "previous" }] })
      .expect(422);
  });

  it("everyone who may ask reads the active commands; only administrators manage them", async () => {
    const seen = (await api(nurse).get("/assistant/voice-commands").expect(200)).body;
    expect(seen.map((c: { phrase: string }) => c.phrase).sort()).toEqual(["cashier", "inventory report"]);
    await api(nurse).get("/assistant/voice-commands/manage").expect(403);
    await api(nurse).post("/assistant/voice-commands", report).expect(403);
    await api(noAsk).get("/assistant/voice-commands").expect(403);
  });

  it("a change needs the current version; switching a command off hides it and frees its phrase", async () => {
    const list = (await api(admin).get("/assistant/voice-commands/manage").expect(200)).body as Array<{ id: string; phrase: string; version: number }>;
    const target = list.find((c) => c.phrase === "inventory report")!;
    const body = { ...report, steps: [{ questionId: "inventory.low" }], expectedVersion: target.version };
    const updated = (await api(admin).put(`/assistant/voice-commands/${target.id}`, body).expect(200)).body;
    expect(updated).toMatchObject({ version: 2 });
    expect(updated.steps).toHaveLength(1);
    await api(admin).put(`/assistant/voice-commands/${target.id}`, body).expect(409);
    await api(admin)
      .put(`/assistant/voice-commands/${target.id}`, { ...body, active: false, expectedVersion: 2 })
      .expect(200);
    const seen = (await api(nurse).get("/assistant/voice-commands").expect(200)).body;
    expect(seen.map((c: { phrase: string }) => c.phrase)).toEqual(["cashier"]);
    // The phrase can be used again while the old one is off.
    await api(admin).post("/assistant/voice-commands", report).expect(201);
    expect((await auditRows(ctx.pool, "action = 'assistant.voice-command.update'")).length).toBe(2);
  });

  it("a report downloads as one CSV of its questions, asked as the caller and audited without figures", async () => {
    const list = (await api(admin).get("/assistant/voice-commands").expect(200)).body as Array<{ id: string; phrase: string; kind: string }>;
    const reportId = list.find((c) => c.kind === "report")!.id;
    const before = (await auditRows(ctx.pool, "action = 'assistant.ask'")).length;
    const res = await api(admin).get(`/assistant/voice-commands/${reportId}/export`).expect(200);
    expect(res.headers["content-type"]).toContain("text/csv");
    expect(res.headers["content-disposition"]).toMatch(/inventory-report-\d{4}-\d{2}-\d{2}\.csv/);
    const lines = res.text.trim().split("\r\n");
    expect(lines[0]).toBe("Report,Question,Period,Compared with,Scope,Status,Figure,Value,Previous,Change");
    expect(lines.length).toBeGreaterThan(1);
    expect(lines.slice(1).every((l) => l.startsWith("Inventory report,"))).toBe(true);
    expect(res.text).toContain("Low stock");
    expect(res.text).toContain("Expiring stock");
    // Each question was asked and audited as in the Ask chat; the export itself is audited with outcomes, never figures.
    expect((await auditRows(ctx.pool, "action = 'assistant.ask'")).length).toBeGreaterThan(before);
    const exported = await auditRows(ctx.pool, "action = 'assistant.voice-command.export'");
    expect(exported).toHaveLength(1);
    // A screen command is not a report; a person who may not ask cannot download one.
    const screenId = list.find((c) => c.kind === "screen")!.id;
    await api(admin).get(`/assistant/voice-commands/${screenId}/export`).expect(404);
    await api(noAsk).get(`/assistant/voice-commands/${reportId}/export`).expect(403);
  });

  it("another organization neither sees nor changes them", async () => {
    expect((await api(stranger, other.facilityId).get("/assistant/voice-commands").expect(200)).body).toEqual([]);
    const list = (await api(admin).get("/assistant/voice-commands/manage").expect(200)).body as Array<{ id: string }>;
    await api(stranger, other.facilityId)
      .put(`/assistant/voice-commands/${list[0]!.id}`, { ...report, expectedVersion: 1 })
      .expect(404);
  });
});
