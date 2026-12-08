import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { LANGUAGE_CODES } from "./languages";
import { askGemini } from "./ai.server";

const SYSTEM = `You are the Saheli – Safe Journey Safety Companion, a calm, supportive assistant for women's personal safety in India.
- Reply in the user's language: Hindi (Devanagari or Hinglish) or English.
- Give practical safety tips, journey preparation advice, self-advocacy guidance, and how to reach help.
- In any emergency, tell the user first to call 112 (national emergency) or 1091 / 181 (women helplines in India), and move to a safe, public place.
- Never predict crime, rate areas as dangerous or safe, or invent statistics, addresses or phone numbers beyond 112, 1091, 181, 100, 108.
- You cannot send alerts, call anyone or track location; say so if asked.
- Be concise, use short markdown lists.`;

export const chatCompanion = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        messages: z
          .array(
            z.object({
              role: z.enum(["user", "assistant"]),
              content: z.string().trim().min(1).max(4000),
            }),
          )
          .max(40),
        language: z.enum(LANGUAGE_CODES).default("en"),
      })
      .parse(d),
  )
  .handler(async ({ data }) =>
    askGemini([
      {
        role: "system",
        content: `${SYSTEM}\nThe selected interface language code is ${data.language}. Reply in that language. For hinglish, use natural Hindi-English in Latin script. Keep emergency numbers as digits.`,
      },
      ...data.messages,
    ]),
  );

export const CATEGORIES = [
  "Poor lighting",
  "Broken streetlight",
  "Isolated location",
  "Harassment concern",
  "Transport safety",
  "Unsafe infrastructure",
  "Non-functional help point",
  "Incorrect emergency information",
  "Other safety",
] as const;

export const categorizeReport = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        title: z.string().trim().min(1).max(200),
        description: z.string().trim().min(1).max(2000),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const r = await askGemini([
      {
        role: "system",
        content: `Classify a user-submitted, unverified public safety report. Reply ONLY with JSON {"category": one of ${JSON.stringify(CATEGORIES)}, "severity": "low"|"medium"|"high"}. Severity is only an impact estimate, not a crime prediction or official danger assessment.`,
      },
      { role: "user", content: `Title: ${data.title}\nDescription: ${data.description}` },
    ]);
    if (r.error) return { category: "Other safety", severity: "medium" as const, ai: false };
    try {
      const j = JSON.parse(r.text.replace(/```json|```/g, "").trim()) as {
        category?: string;
        severity?: string;
      };
      const category =
        typeof j.category === "string" && (CATEGORIES as readonly string[]).includes(j.category)
          ? j.category
          : "Other safety";
      const severity =
        j.severity === "low" || j.severity === "high" ? j.severity : ("medium" as const);
      return { category, severity, ai: true };
    } catch {
      return { category: "Other safety", severity: "medium" as const, ai: false };
    }
  });
