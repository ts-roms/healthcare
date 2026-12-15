import { describe, expect, it } from "vitest";
import { toSpeakable } from "./speakable";

describe("toSpeakable", () => {
  it("says pesos and centavos", () => {
    expect(toSpeakable("Revenue was ₱1,234.50.")).toBe("Revenue was 1234 pesos and 50 centavos.");
    expect(toSpeakable("Collected ₱12,000.00 today")).toBe("Collected 12000 pesos today");
    expect(toSpeakable("Only ₱1 left")).toBe("Only 1 peso left");
    expect(toSpeakable("PHP 1,500 owed")).toBe("1500 pesos owed");
    expect(toSpeakable("down ₱1,200.00 (4%)")).toBe("down 1200 pesos (4 percent)");
    expect(toSpeakable("₱0.01")).toBe("0 pesos and 1 centavo");
  });
  it("says percentages and the privacy mask", () => {
    expect(toSpeakable("No-shows up 12.5% on last week")).toBe("No-shows up 12.5 percent on last week");
    expect(toSpeakable("Patients seen: <5")).toBe("Patients seen: fewer than 5");
  });
  it("drops markdown and addresses and leaves plain words alone", () => {
    expect(toSpeakable("See **the report** at [Billing](/billing) or https://example.test/x now")).toBe("See the report at Billing or now");
    expect(toSpeakable("- one\n- two")).toBe("one. two");
    expect(toSpeakable("Waiting time was 12 minutes.")).toBe("Waiting time was 12 minutes.");
  });
});
