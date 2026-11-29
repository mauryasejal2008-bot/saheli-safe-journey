import { useCallback, useEffect, useState } from "react";

/**
 * Local data layer. Every collection goes through this one hook so it can be
 * swapped for Firebase/Firestore (or Lovable Cloud) later without touching screens.
 */
export type Contact = { id: string; name: string; phone: string; relation: string; trusted: boolean };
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
};
export type Profile = { name: string };

const listeners = new Map<string, Set<(v: unknown) => void>>();

export function useLocalStore<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem("n360:" + key);
      if (raw) setValue(JSON.parse(raw) as T);
    } catch {
      /* ignore corrupt data */
    }
    setReady(true);
    const set = listeners.get(key) ?? new Set();
    const fn = (v: unknown) => setValue(v as T);
    set.add(fn);
    listeners.set(key, set);
    return () => {
      set.delete(fn);
    };
  }, [key]);
  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const v = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
        localStorage.setItem("n360:" + key, JSON.stringify(v));
        listeners.get(key)?.forEach((l) => queueMicrotask(() => l(v)));
        return v;
      });
    },
    [key],
  );
  return [value, update, ready] as const;
}

export const uid = () => Math.random().toString(36).slice(2, 10);

export const SAMPLE_REPORTS: Report[] = [
  { id: "s1", title: "Dark stretch near bus stop", description: "No working lights for ~200m after the bus stop.", category: "Poor lighting", severity: "high", area: "Sample: Sector 12 Main Road", createdAt: Date.now() - 86400000 * 2, upvotes: 14, sample: true },
  { id: "s2", title: "Streetlight flickering", description: "Pole light flickers and goes off at night.", category: "Broken streetlight", severity: "medium", area: "Sample: Park Lane", createdAt: Date.now() - 86400000 * 5, upvotes: 6, sample: true },
  { id: "s3", title: "Broken footpath", description: "Footpath tiles missing, forcing walkers onto the road.", category: "Footpath / road damage", severity: "medium", area: "Sample: Market Street", createdAt: Date.now() - 86400000, upvotes: 3, sample: true },
];
