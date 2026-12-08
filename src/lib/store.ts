import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { decodeStoredValue, storedSchemas } from "./safety-validation";

/** Local data layer and the single future swap point for a cloud backend. */
export type Contact = {
  id: string;
  name: string;
  phone: string;
  relation: string;
  trusted: boolean;
  primary?: boolean;
  journeySharing?: boolean;
  emergencyAlerts?: boolean;
};
export type LocationSnapshot = { lat: number; lon: number; accuracy: number; timestamp: number };
export type Report = {
  id: string;
  title: string;
  description: string;
  category: string;
  severity: "low" | "medium" | "high";
  area: string;
  createdAt: number;
  upvotes: number;
  sample?: boolean;
  lat?: number;
  lon?: number;
  classification?: "ai" | "fallback";
  photo?: string;
  status?: "unverified" | "needs-review" | "resolved";
};
export type ChatMsg = { id: string; role: "user" | "assistant"; content: string };
export type Journey = {
  from: string;
  to: string;
  eta: string;
  checkInEvery: number;
  notifyIds: string[];
  startedAt: number;
  lastCheckIn: number;
  status: "active" | "arrived";
  durationMinutes?: number;
  deadlineAt?: number;
  journeyEndsAt?: number;
  recurring?: boolean;
  escalationDelayMinutes?: number;
  remindersEnabled?: boolean;
  completedAt?: number;
  lastLocation?: LocationSnapshot;
  sharingExpiresAt?: number;
};
export type RescueRecipient = {
  contactId: string;
  name: string;
  phone: string;
  handoff: "not-shared" | "share-opened" | "copied" | "sms-opened" | "failed" | "demo";
  updatedAt: number;
};
export type EmergencySession = {
  startedAt: number;
  recipients?: RescueRecipient[];
  demo?: boolean;
};
export type Profile = { name: string; onboardingComplete?: boolean };
export type SettingsLanguage =
  "en" | "hi" | "hinglish" | "bn" | "mr" | "ta" | "te" | "kn" | "ml" | "gu" | "pa" | "ur";
export type Settings = {
  language: SettingsLanguage;
  notifications: boolean;
  defaultDuration: number;
  checkInEvery: number;
  escalationDelay: number;
  sosCountdown: number;
  countryCode: "IN";
  theme: "midnight" | "contrast";
};

export const DEFAULT_SETTINGS: Settings = {
  language: "en",
  notifications: false,
  defaultDuration: 45,
  checkInEvery: 10,
  escalationDelay: 5,
  sosCountdown: 5,
  countryCode: "IN",
  theme: "midnight",
};

const REAL_PREFIX = "n360:";
const DEMO_PREFIX = "n360-demo:";
const DEMO_FLAG = "n360:demo-session";
const listeners = new Map<string, Set<(v: unknown) => void>>();

export function isDemoSession() {
  return localStorage.getItem(DEMO_FLAG) === "true";
}

function keyFor(key: string) {
  return `${isDemoSession() ? DEMO_PREFIX : REAL_PREFIX}${key}`;
}

export function useLocalStore<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [ready, setReady] = useState(false);
  const latest = useRef(initial);
  const defaultValue = useRef(initial);

  useEffect(() => {
    const storageKey = keyFor(key);
    const accept = (next: T) => {
      latest.current = next;
      setValue(next);
    };
    try {
      accept(decodeStoredValue(key, localStorage.getItem(storageKey), defaultValue.current));
    } catch {
      accept(defaultValue.current);
    }
    setReady(true);
    const set = listeners.get(storageKey) ?? new Set();
    const fn = (v: unknown) => accept(v as T);
    const onStorage = (event: StorageEvent) => {
      if (event.key === storageKey || event.key === null)
        accept(decodeStoredValue(key, event.newValue, defaultValue.current));
    };
    set.add(fn);
    listeners.set(storageKey, set);
    window.addEventListener("storage", onStorage);
    return () => {
      set.delete(fn);
      if (!set.size) listeners.delete(storageKey);
      window.removeEventListener("storage", onStorage);
    };
  }, [key]);

  const update = useCallback(
    (next: T | ((prev: T) => T)): boolean => {
      const value = typeof next === "function" ? (next as (p: T) => T)(latest.current) : next;
      const schema = storedSchemas[key];
      if (schema && !schema.safeParse(value).success) {
        toast.error("These details could not be saved. Check the entered values.");
        return false;
      }
      try {
        const storageKey = keyFor(key);
        localStorage.setItem(storageKey, JSON.stringify(value));
        latest.current = value;
        setValue(value);
        listeners.get(storageKey)?.forEach((listener) => listener(value));
        return true;
      } catch {
        toast.error("Not saved on this device", {
          description:
            "Browser storage is blocked or full. Free space or enable storage and retry.",
        });
        return false;
      }
    },
    [key],
  );
  return [value, update, ready] as const;
}

export const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2, 12);

export function makeSampleReports(now: number): Report[] {
  return [
    {
      id: "s1",
      title: "Dark stretch near bus stop",
      description: "No working lights for ~200m after the bus stop.",
      category: "Poor lighting",
      severity: "high",
      area: "DEMO: Sector 12 Main Road",
      createdAt: now - 86400000 * 2,
      upvotes: 14,
      sample: true,
    },
    {
      id: "s2",
      title: "Streetlight flickering",
      description: "Pole light flickers and goes off at night.",
      category: "Poor lighting",
      severity: "medium",
      area: "DEMO: Park Lane",
      createdAt: now - 86400000 * 5,
      upvotes: 6,
      sample: true,
    },
    {
      id: "s3",
      title: "Broken footpath",
      description: "Footpath tiles missing, forcing walkers onto the road.",
      category: "Unsafe infrastructure",
      severity: "medium",
      area: "DEMO: Market Street",
      createdAt: now - 86400000,
      upvotes: 3,
      sample: true,
    },
  ];
}

export function startDemoSession() {
  const now = Date.now();
  localStorage.setItem(DEMO_FLAG, "true");
  localStorage.setItem(DEMO_PREFIX + "profile", JSON.stringify({ name: "Demo Judge" }));
  localStorage.setItem(
    DEMO_PREFIX + "settings",
    JSON.stringify({
      ...DEFAULT_SETTINGS,
      defaultDuration: 15,
      checkInEvery: 2,
      escalationDelay: 1,
    }),
  );
  localStorage.setItem(
    DEMO_PREFIX + "contacts",
    JSON.stringify([
      {
        id: "demo-contact-1",
        name: "Aisha (Demo)",
        phone: "",
        relation: "Friend",
        trusted: true,
        primary: true,
      },
      {
        id: "demo-contact-2",
        name: "Hostel Warden (Demo)",
        phone: "",
        relation: "Warden",
        trusted: true,
      },
    ]),
  );
  localStorage.setItem(
    DEMO_PREFIX + "journey",
    JSON.stringify({
      from: "Demo College Gate",
      to: "Demo Hostel",
      eta: new Date(now + 15 * 60000).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      checkInEvery: 2,
      notifyIds: ["demo-contact-1"],
      startedAt: now,
      lastCheckIn: now,
      status: "active",
      durationMinutes: 15,
      deadlineAt: now + 2 * 60000,
      journeyEndsAt: now + 15 * 60000,
      recurring: true,
      escalationDelayMinutes: 1,
      remindersEnabled: false,
    }),
  );
  localStorage.setItem(DEMO_PREFIX + "reports", JSON.stringify(makeSampleReports(now)));
}

export function resetDemoSession() {
  Object.keys(localStorage)
    .filter((key) => key.startsWith(DEMO_PREFIX))
    .forEach((key) => localStorage.removeItem(key));
  startDemoSession();
}

export function endDemoSession() {
  Object.keys(localStorage)
    .filter((key) => key.startsWith(DEMO_PREFIX))
    .forEach((key) => localStorage.removeItem(key));
  localStorage.removeItem(DEMO_FLAG);
}

export function clearCurrentData() {
  const prefix = isDemoSession() ? DEMO_PREFIX : REAL_PREFIX;
  Object.keys(localStorage)
    .filter((key) => key.startsWith(prefix) && key !== DEMO_FLAG)
    .forEach((key) => localStorage.removeItem(key));
}
