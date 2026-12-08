import { z } from "zod";
import { LANGUAGE_CODES } from "./languages";

export const phoneSchema = z
  .string()
  .trim()
  .max(40)
  .transform((value) => value.replace(/[\s()-]/g, ""))
  .pipe(
    z
      .string()
      .regex(
        /^\+?[1-9]\d{5,14}$/,
        "Enter a phone number with 6–15 digits, optionally starting with +.",
      ),
  );
export const contactFormSchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(80),
  phone: phoneSchema,
  relation: z.string().trim().min(1, "Relationship is required.").max(60),
});
export const locationSchema = z.object({
  lat: z.number().finite().min(-90).max(90),
  lon: z.number().finite().min(-180).max(180),
  accuracy: z.number().finite().nonnegative(),
  timestamp: z.number().finite().positive(),
});
export const journeyPlanSchema = z.object({
  from: z.string().trim().min(1, "Starting location is required.").max(120),
  to: z.string().trim().min(1, "Destination is required.").max(120),
  duration: z.number().int().min(1).max(1440),
  every: z.number().int().min(1).max(120),
  escalation: z.number().int().min(1).max(120),
});
export const reportFormSchema = z.object({
  title: z.string().trim().min(1, "Describe the concern.").max(200),
  description: z.string().trim().min(1, "Description is required.").max(2000),
  area: z.string().trim().min(1, "Area is required.").max(160),
  category: z.string().trim().min(1).max(100),
});

const timestamp = z.number().finite().nonnegative();
const journeySchema = z
  .object({
    from: z.string(),
    to: z.string(),
    eta: z.string(),
    checkInEvery: z.number().finite().positive(),
    notifyIds: z.array(z.string()),
    startedAt: timestamp,
    lastCheckIn: timestamp,
    status: z.enum(["active", "arrived"]),
    deadlineAt: timestamp.optional(),
    journeyEndsAt: timestamp.optional(),
    durationMinutes: z.number().finite().positive().optional(),
    lastLocation: locationSchema.optional(),
  })
  .passthrough();
const settingsSchema = z
  .object({
    language: z.enum(LANGUAGE_CODES),
    notifications: z.boolean(),
    defaultDuration: z.number().int().min(1).max(1440),
    checkInEvery: z.number().int().min(1).max(120),
    escalationDelay: z.number().int().min(1).max(120),
    sosCountdown: z.number().int().min(3).max(30),
    countryCode: z.literal("IN"),
    theme: z.enum(["midnight", "contrast"]),
  })
  .passthrough();
export const storedSchemas: Record<string, z.ZodType> = {
  contacts: z.array(
    z
      .object({
        id: z.string(),
        name: z.string(),
        phone: z.union([phoneSchema, z.literal("")]),
        relation: z.string(),
        trusted: z.boolean(),
      })
      .passthrough(),
  ),
  journey: journeySchema.nullable(),
  journeyHistory: z.array(journeySchema),
  lastLocation: locationSchema.nullable(),
  settings: settingsSchema,
  profile: z.object({ name: z.string() }).passthrough(),
  chat: z.array(
    z.object({ id: z.string(), role: z.enum(["user", "assistant"]), content: z.string() }),
  ),
  reports: z.array(
    reportFormSchema
      .extend({
        id: z.string(),
        severity: z.enum(["low", "medium", "high"]),
        createdAt: timestamp,
        upvotes: z.number().nonnegative(),
      })
      .passthrough(),
  ),
  sosRecipientIds: z.array(z.string()).nullable(),
  sosSession: z
    .object({
      startedAt: timestamp,
      demo: z.boolean().optional(),
      recipients: z
        .array(
          z.object({
            contactId: z.string(),
            name: z.string(),
            phone: z.union([phoneSchema, z.literal("")]),
            handoff: z.enum([
              "not-shared",
              "share-opened",
              "copied",
              "sms-opened",
              "failed",
              "demo",
            ]),
            updatedAt: timestamp,
          }),
        )
        .optional(),
    })
    .nullable(),
};

export function decodeStoredValue<T>(key: string, raw: string | null, initial: T): T {
  if (raw === null) return initial;
  try {
    const parsed: unknown = JSON.parse(raw);
    const schema = storedSchemas[key];
    if (!schema)
      return parsed === null || typeof parsed === typeof initial ? (parsed as T) : initial;
    // Merge defaults so older preference objects retain newly introduced settings.
    const candidate =
      key === "settings" && typeof parsed === "object" && parsed !== null
        ? { ...initial, ...parsed }
        : parsed;
    const result = schema.safeParse(candidate);
    return result.success ? (result.data as T) : initial;
  } catch {
    return initial;
  }
}

// null means the initial default (all eligible); [] means deliberately no recipients.
export function selectedEmergencyIds(selection: string[] | null, eligible: { id: string }[]) {
  const allowed = new Set(eligible.map((contact) => contact.id));
  return selection === null
    ? [...allowed]
    : [...new Set(selection)].filter((id) => allowed.has(id));
}
