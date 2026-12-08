import { describe, expect, it } from "vitest";
import { LANGUAGES } from "@/lib/i18n";
import { LANGUAGE_CODES } from "@/lib/languages";
import { uid } from "@/lib/store";

describe("shared language list", () => {
  it("matches every language offered in the interface", () => {
    expect(LANGUAGES.map((l) => l.code)).toEqual([...LANGUAGE_CODES]);
  });
  it("supports all twelve requested languages", () => {
    expect(LANGUAGE_CODES).toHaveLength(12);
  });
});

describe("record ids", () => {
  it("are unique across many records", () => {
    const ids = new Set(Array.from({ length: 2000 }, uid));
    expect(ids.size).toBe(2000);
  });
});
