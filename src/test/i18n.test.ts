import { describe, expect, it } from "vitest";
import { LANGUAGES, translate } from "@/lib/i18n";

describe("multilingual safety controls", () => {
  it("exposes all 12 requested language options", () => {
    expect(LANGUAGES.map((item) => item.code)).toEqual([
      "en",
      "hi",
      "hinglish",
      "bn",
      "mr",
      "ta",
      "te",
      "kn",
      "ml",
      "gu",
      "pa",
      "ur",
    ]);
  });

  it("provides non-empty core SOS and check-in wording in every language", () => {
    for (const item of LANGUAGES) {
      expect(translate(item.code, "call112").trim().length).toBeGreaterThan(0);
      expect(translate(item.code, "imSafe").trim().length).toBeGreaterThan(0);
      expect(translate(item.code, "noAutoAlerts").trim().length).toBeGreaterThan(0);
      expect(translate(item.code, "reminderTitle").trim().length).toBeGreaterThan(0);
    }
  });
});
