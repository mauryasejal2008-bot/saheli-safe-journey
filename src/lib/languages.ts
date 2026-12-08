/** Single source of supported interface language codes, shared by UI, validation and AI. */
export const LANGUAGE_CODES = [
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
] as const;
export type LanguageCodeValue = (typeof LANGUAGE_CODES)[number];
