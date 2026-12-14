import { describe, expect, it } from "vitest";
import type { VoiceCommand } from "@/lib/api/types";
import { commandFor, normalisePhrase, periodsFor } from "./voice-commands";

const command = (over: Partial<VoiceCommand>): VoiceCommand => ({
  id: "c1",
  phrase: "inventory report",
  title: "Inventory report",
  kind: "report",
  href: null,
  steps: [{ questionId: "inventory.low" }],
  active: true,
  version: 1,
  ...over,
});
const NONE: ReadonlySet<string> = new Set();

describe("normalisePhrase", () => {
  it("reads words, not punctuation, case or a leading 'open'", () => {
    expect(normalisePhrase("Open the Inventory-Report!")).toBe("the inventory report");
    expect(normalisePhrase("go to cashier")).toBe("cashier");
    expect(normalisePhrase("  Ulat  ")).toBe("ulat");
  });
});

describe("commandFor", () => {
  const report = command({});
  const screen = command({ id: "c2", phrase: "cashier", title: "Billing", kind: "screen", href: "/billing", steps: [] });
  it("finds a report by its phrase, typed or said, with or without 'open'", () => {
    expect(commandFor("Inventory report", [report], NONE)?.id).toBe("c1");
    expect(commandFor("open inventory report.", [report], NONE)?.id).toBe("c1");
  });
  it("finds nothing for other words, a command switched off, or an empty text", () => {
    expect(commandFor("inventory report please", [report], NONE)).toBeNull();
    expect(commandFor("inventory report", [command({ active: false })], NONE)).toBeNull();
    expect(commandFor("  ", [report], NONE)).toBeNull();
  });
  it("opens a screen only for a person who may open it", () => {
    expect(commandFor("cashier", [screen], new Set(["/billing"]))?.id).toBe("c2");
    expect(commandFor("cashier", [screen], new Set(["/queue"]))).toBeNull();
    expect(commandFor("cashier", [screen], NONE)).toBeNull();
  });
});

describe("periodsFor", () => {
  it("offers periods to a range question, a day to a day question, none to the rest", () => {
    expect(periodsFor("range").length).toBeGreaterThan(5);
    expect(periodsFor("day").map((p) => p.key)).toEqual(["", "today", "yesterday"]);
    expect(periodsFor("now")).toEqual([]);
    expect(periodsFor("none")).toEqual([]);
  });
});
