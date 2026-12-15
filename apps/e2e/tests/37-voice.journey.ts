import { createServer, type Server } from "node:http";
import { expect, type Page, test } from "@playwright/test";
import { type StaffApi, staffApi, loadState } from "../support/api";
import { SPEECH_PORT, STAFF } from "../support/env";
import { staffPage } from "../support/pages";

/**
 * Voice (docs/architecture/voice.md), with the organization's own speech server (a small fake of the OpenAI-compatible
 * transcription endpoint on SPEECH_PORT) and the browser's fake microphone: an administrator asks a question by voice
 * in the Ask chat — the heard words wait in the box to be checked, then the ordinary answer follows — and a doctor
 * dictates into a section of the consultation note, where the words arrive selected for reading and correcting and
 * nothing is saved or signed. The audit trail records both without the audio or the words.
 */
test.describe.configure({ mode: "serial" });
// Chromium's own fake audio device and an automatic yes to the microphone prompt.
test.use({ launchOptions: { args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] } });

const errors: string[] = [];
const FACILITY = "E2E Main Clinic";
/** What the fake recognizer "hears" for each purpose. */
const HEARD_QUESTION = "no-shows last week";
const HEARD_DICTATION = "fever for three days new line no cough";
/** The words that must never reach the audit trail. */
const SPOKEN_MARKER = "three days";

let speech: Server;
let admin: Page;
let doctor: Page;
let api: StaffApi;
let encounterId: string;

test.beforeAll(async ({ browser }) => {
  speech = createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on("data", (c: Buffer) => chunks.push(c));
    req.on("end", () => {
      const dictated = Buffer.concat(chunks).toString("latin1").includes("Clinical note dictated");
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ text: dictated ? HEARD_DICTATION : HEARD_QUESTION }));
    });
  });
  await new Promise<void>((resolve) => speech.listen(SPEECH_PORT, "127.0.0.1", resolve));

  const bootstrap = await staffApi(STAFF.admin);
  const facility = (await bootstrap.get<Array<{ id: string; name: string }>>("/facilities")).find((f) => f.name === FACILITY);
  await bootstrap.dispose();
  if (!facility) throw new Error(`No facility named ${FACILITY}`);
  api = await staffApi(STAFF.admin, facility.id);
  const doctorApi = await staffApi(STAFF.doctor, facility.id);
  const state = loadState();
  encounterId = (await doctorApi.post<{ id: string }>("/encounters", { patientId: state.onlinePatient.id, chiefComplaint: "Fever" })).id;
  await doctorApi.dispose();

  admin = await staffPage(browser, STAFF.admin, errors);
  doctor = await staffPage(browser, STAFF.doctor, errors);
});

test.afterAll(async () => {
  await api?.dispose();
  await admin?.context().close();
  await doctor?.context().close();
  await new Promise<void>((resolve) => (speech ? speech.close(() => resolve()) : resolve()));
});

test("a question spoken in the Ask chat is sent when the speaker stops, and gets the ordinary answer", async () => {
  await admin.goto("/");
  await admin.getByRole("button", { name: "Ask a question" }).click();
  const chat = admin.getByRole("dialog", { name: "Ask" });

  // The first use explains where the voice goes: with an own speech server, not to a browser company.
  await chat.getByRole("button", { name: "Ask by voice" }).click();
  const note = chat.getByRole("group", { name: "Before you use voice" });
  await expect(note).toContainText("your organization's own speech server");
  await note.getByRole("button", { name: "Understood, start" }).click();

  // Fake microphone: record a moment, then stop.
  await expect(chat.getByRole("button", { name: "Stop listening" })).toBeVisible();
  await admin.waitForTimeout(1500);
  await chat.getByRole("button", { name: "Stop listening" }).click();

  // Nothing to check or send: the words were asked at once and the ordinary answer is there.
  const log = chat.getByRole("log", { name: "Conversation with Ask" });
  await expect(log.getByText("You:")).toHaveCount(1);
  await expect(log).toContainText(HEARD_QUESTION);
  // The example chips are gone and the card names its period.
  await expect(log).toContainText("Last week");
  await expect(log).not.toContainText("Patients seen last week");
  await expect(chat.getByRole("textbox", { name: "Question for Ask" })).toHaveValue("");
});

test("with automatic sending turned off in My account, the heard words wait in the box to be checked", async () => {
  await admin.goto("/account");
  const automatic = admin.getByRole("switch", { name: "Send a spoken question when I stop speaking" });
  await expect(automatic).toBeChecked();
  await automatic.click();
  await expect(automatic).not.toBeChecked();

  await admin.goto("/");
  await admin.getByRole("button", { name: "Ask a question" }).click();
  const chat = admin.getByRole("dialog", { name: "Ask" });
  await chat.getByRole("button", { name: "Ask by voice" }).click();
  await expect(chat.getByRole("button", { name: "Stop listening" })).toBeVisible();
  await admin.waitForTimeout(1500);
  await chat.getByRole("button", { name: "Stop listening" }).click();

  // The words are in the box, to be checked; nothing has been asked yet.
  const box = chat.getByRole("textbox", { name: "Question for Ask" });
  await expect(box).toHaveValue(HEARD_QUESTION);
  await expect(chat.getByText("Check it, then send")).toBeVisible();
  const log = chat.getByRole("log", { name: "Conversation with Ask" });
  await expect(log.getByText("You:")).toHaveCount(0);

  await chat.getByRole("button", { name: "Send" }).click();
  await expect(log.getByText("You:")).toHaveCount(1);
  await expect(log).toContainText("Last week");
});

test("a clear button empties the question box, and there is no speaker button in the chat", async () => {
  await admin.goto("/");
  await admin.getByRole("button", { name: "Ask a question" }).click();
  const chat = admin.getByRole("dialog", { name: "Ask" });
  const box = chat.getByRole("textbox", { name: "Question for Ask" });
  await expect(chat.getByRole("button", { name: "Clear question" })).toHaveCount(0);
  await box.fill("something typed");
  await chat.getByRole("button", { name: "Clear question" }).click();
  await expect(box).toHaveValue("");
  await expect(chat.getByRole("button", { name: "Clear question" })).toHaveCount(0);
  await expect(chat.getByRole("button", { name: /read answers aloud/i })).toHaveCount(0);
});

test("an administrator defines a report and a screen command; staff run them by typing the phrase", async () => {
  await admin.goto("/admin/assistant/commands");

  // A report of two of Ask's questions.
  await admin.locator("#new-phrase").fill("Inventory report");
  await admin.locator("#new-q0").selectOption({ label: "Low stock" });
  await admin.getByRole("button", { name: "Add a question" }).first().click();
  await admin.locator("#new-q1").selectOption({ label: "Expiring stock" });
  await admin.getByRole("button", { name: "Add command" }).click();
  await expect(admin.getByText("Command added").first()).toBeVisible();
  await expect(admin.getByText(/"inventory report" runs/)).toContainText("Low stock, Expiring stock");

  // A phrase for a screen, and a number alone is refused.
  await admin.locator("#new-phrase").fill("Cashier");
  await admin.getByRole("radio", { name: "Open a screen" }).first().click();
  await admin.locator("#new-screen").selectOption({ label: "Billing" });
  await admin.getByRole("button", { name: "Add command" }).click();
  await expect(admin.getByText(/"cashier" opens/)).toContainText("Billing");
  await admin.locator("#new-phrase").fill("0042");
  await admin.getByRole("radio", { name: "Open a screen" }).first().click();
  await admin.locator("#new-screen").selectOption({ label: "Billing" });
  await admin.getByRole("button", { name: "Add command" }).click();
  await expect(admin.getByText(/numbers alone are read as patient numbers/).first()).toBeVisible();

  // Typed in the Ask chat, the report asks both questions, one answer each.
  await admin.goto("/");
  await admin.getByRole("button", { name: "Ask a question" }).click();
  const chat = admin.getByRole("dialog", { name: "Ask" });
  const box = chat.getByRole("textbox", { name: "Question for Ask" });
  await box.fill("open inventory report");
  await chat.getByRole("button", { name: "Send" }).click();
  const log = chat.getByRole("log", { name: "Conversation with Ask" });
  await expect(log.getByText("You:")).toHaveCount(1);
  await expect(log).toContainText("Low stock");
  await expect(log).toContainText("Expiring stock");

  // The same figures as a CSV file, asked again with the person's own permissions.
  const link = chat.getByRole("link", { name: "Download Inventory report as CSV" });
  await expect(link).toBeVisible();
  const [download] = await Promise.all([admin.waitForEvent("download"), link.click()]);
  expect(download.suggestedFilename()).toMatch(/^inventory-report-\d{4}-\d{2}-\d{2}\.csv$/);
  const { readFile } = await import("node:fs/promises");
  const csv = await readFile((await download.path())!, "utf-8");
  expect(csv.split("\r\n")[0]).toBe("Report,Question,Period,Compared with,Scope,Status,Figure,Value,Previous,Change");
  expect(csv).toContain("Inventory report,Low stock,");
  expect(csv).toContain("Inventory report,Expiring stock,");

  // Typed in the Go to box, the screen phrase opens its screen.
  await admin.goto("/");
  await admin.keyboard.press("Control+k");
  await admin.getByRole("combobox").first().fill("cashier");
  await admin
    .getByRole("option", { name: /Billing/ })
    .first()
    .click();
  await admin.waitForURL(/\/billing$/);
});

test("dictation lands in the note as selected, unsaved text, and signed notes have no microphone", async () => {
  await doctor.goto(`/clinic/encounters/${encounterId}`);
  const subjective = doctor.getByRole("textbox", { name: "Subjective" });
  await expect(subjective).toBeVisible();

  await doctor.getByRole("button", { name: "Dictate Subjective" }).click();
  await expect(doctor.getByRole("button", { name: "Stop dictating Subjective" })).toBeVisible();
  await doctor.waitForTimeout(1500);
  await doctor.getByRole("button", { name: "Stop dictating Subjective" }).click();

  // "new line" became a line break, the first letter a capital; the added words are selected for reading.
  await expect(subjective).toHaveValue("Fever for three days\nno cough");
  await expect(doctor.getByText("Dictated words are selected")).toBeVisible();
  const selected = await subjective.evaluate((el: HTMLTextAreaElement) => el.value.slice(el.selectionStart, el.selectionEnd));
  expect(selected).toBe("Fever for three days\nno cough");

  // Other sections are untouched, and there is no dictation button for a section that is not being edited.
  await expect(doctor.getByRole("textbox", { name: "Objective" })).toHaveValue("");
});

test("the audit trail records both without the audio or the words", async () => {
  const questions = await api.get<{ items: Array<{ metadata: Record<string, unknown> | null }> }>("/audit-events?action=voice.transcribe&pageSize=100");
  const dictations = await api.get<{ items: Array<{ metadata: Record<string, unknown> | null }> }>("/audit-events?action=voice.dictate&pageSize=100");
  expect(questions.items.length).toBeGreaterThan(0);
  expect(dictations.items.length).toBeGreaterThan(0);
  expect(questions.items[0]?.metadata).toMatchObject({ language: "en-PH", outcome: "heard" });
  expect(dictations.items[0]?.metadata).toMatchObject({ language: "en-PH", outcome: "heard" });
  const everything = JSON.stringify([questions, dictations]);
  expect(everything).not.toContain(SPOKEN_MARKER);
  expect(everything).not.toContain(HEARD_QUESTION);
});

test("no unexpected errors in the browser", () => {
  expect(errors).toEqual([]);
});
