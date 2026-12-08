import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { useLocalStore, type Journey } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { isJourneyOverdue, journeyDeadline } from "@/lib/journey";
import {
  cancelJourneyReminder,
  notificationPermission,
  scheduleJourneyReminder,
  showOverdueReminder,
  type ReminderMode,
} from "@/lib/reminders";

const ReminderContext = createContext<ReminderMode>("default");
export const useJourneyReminderMode = () => useContext(ReminderContext);

/** One monitor survives navigation; all deadlines still derive from persisted timestamps. */
export function JourneyMonitoring({ children }: { children: ReactNode }) {
  const [journey, , ready] = useLocalStore<Journey | null>("journey", null);
  const { language, t } = useI18n();
  const [mode, setMode] = useState<ReminderMode>("default");
  const queue = useRef(Promise.resolve());
  const previous = useRef<Journey | null>(null);
  const notified = useRef<string | null>(null);
  const deadline = journey ? journeyDeadline(journey) : null;
  useEffect(() => {
    if (!ready) return;
    const old = previous.current;
    previous.current = journey;
    queue.current = queue.current
      .then(async () => {
        if (old) await cancelJourneyReminder(old);
        if (
          journey?.status === "active" &&
          journey.remindersEnabled !== false &&
          !isJourneyOverdue(journey, Date.now())
        ) {
          setMode(await scheduleJourneyReminder(journey, language));
        } else setMode(notificationPermission());
      })
      .catch(() => setMode("error"));
  }, [ready, journey?.startedAt, journey?.status, journey?.remindersEnabled, deadline, language]);

  useEffect(() => {
    if (!ready || journey?.status !== "active") return;
    const check = () => {
      const id = `${journey.startedAt}:${journeyDeadline(journey)}`;
      if (!isJourneyOverdue(journey, Date.now()) || notified.current === id) return;
      notified.current = id;
      toast.warning(t("checkInOverdue"), {
        description: "Open Journey Guardian to check in, extend your timer or request help.",
      });
      void showOverdueReminder(journey, language);
    };
    check();
    const timer = window.setInterval(check, 1000);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("pageshow", check);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("pageshow", check);
    };
  }, [ready, journey, language, t]);
  return <ReminderContext.Provider value={mode}>{children}</ReminderContext.Provider>;
}
