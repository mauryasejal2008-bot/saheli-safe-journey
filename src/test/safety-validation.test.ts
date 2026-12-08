import { describe, expect, it } from "vitest";
import {
  contactFormSchema,
  decodeStoredValue,
  journeyPlanSchema,
  reportFormSchema,
  selectedEmergencyIds,
} from "@/lib/safety-validation";
import { DEFAULT_SETTINGS } from "@/lib/store";

describe("safety input and persisted data", () => {
  it("normalises a formatted phone number before storing", () => {
    expect(
      contactFormSchema.parse({
        name: " Friend ",
        phone: "+91 (98765) 43210",
        relation: " Sister ",
      }),
    ).toEqual({ name: "Friend", phone: "+919876543210", relation: "Sister" });
  });
  it("rejects URL-like phone values", () => {
    expect(
      contactFormSchema.safeParse({
        name: "Friend",
        phone: "javascript:alert(1)",
        relation: "Sister",
      }).success,
    ).toBe(false);
  });
  it("rejects whitespace-only contact names", () => {
    expect(
      contactFormSchema.safeParse({ name: " ", phone: "+919876543210", relation: "Sister" })
        .success,
    ).toBe(false);
  });
  it("rejects whitespace-only reports even without AI", () => {
    expect(
      reportFormSchema.safeParse({
        title: " ",
        description: "Observed light out",
        area: "Gate",
        category: "Poor lighting",
      }).success,
    ).toBe(false);
  });
  it("rejects invalid journey durations", () => {
    expect(
      journeyPlanSchema.safeParse({
        from: "Gate",
        to: "Hostel",
        duration: Infinity,
        every: 10,
        escalation: 5,
      }).success,
    ).toBe(false);
  });
  it("restores defaults for corrupt journey storage", () => {
    expect(decodeStoredValue("journey", '{"status":"active","notifyIds":null}', null)).toBeNull();
  });
  it("rejects invalid language codes in saved preferences", () => {
    expect(
      decodeStoredValue(
        "settings",
        JSON.stringify({ ...DEFAULT_SETTINGS, language: "unknown" }),
        DEFAULT_SETTINGS,
      ),
    ).toEqual(DEFAULT_SETTINGS);
  });
  it("merges newly introduced settings with older saved preferences", () => {
    expect(decodeStoredValue("settings", '{"language":"hi"}', DEFAULT_SETTINGS)).toEqual({
      ...DEFAULT_SETTINGS,
      language: "hi",
    });
  });
  it("does not reselect deliberately deselected emergency contacts", () => {
    expect(selectedEmergencyIds([], [{ id: "a" }, { id: "b" }])).toEqual([]);
  });
  it("uses all eligible recipients only for an untouched selection", () => {
    expect(selectedEmergencyIds(null, [{ id: "a" }, { id: "b" }])).toEqual(["a", "b"]);
  });
  it("excludes removed and no-longer-eligible contacts", () => {
    expect(selectedEmergencyIds(["a", "b", "a"], [{ id: "a" }])).toEqual(["a"]);
  });
});
