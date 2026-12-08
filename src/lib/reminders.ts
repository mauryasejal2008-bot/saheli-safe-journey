import { journeyDeadline } from "@/lib/journey";
import type { Journey, SettingsLanguage } from "@/lib/store";
import { translate } from "@/lib/i18n";

export type ReminderMode =
  "unsupported" | "denied" | "default" | "granted" | "scheduled" | "best-effort" | "error";

const tagFor = (journey: Journey) => `saheli-journey-${journey.startedAt}`;

export function notificationPermission(): NotificationPermission | "unsupported" {
  return "Notification" in window ? Notification.permission : "unsupported";
}

async function reminderWorker() {
  if (!("serviceWorker" in navigator)) throw new Error("Service workers are unavailable");
  await navigator.serviceWorker.register("/journey-reminder-sw.js", { scope: "/" });
  return Promise.race([
    navigator.serviceWorker.ready,
    new Promise<never>((_, reject) =>
      window.setTimeout(() => reject(new Error("Notification worker did not activate")), 10000),
    ),
  ]);
}

export async function requestReminderPermission(): Promise<ReminderMode> {
  if (!("Notification" in window)) return "unsupported";
  let permission: NotificationPermission;
  try {
    permission =
      Notification.permission === "default"
        ? await Notification.requestPermission()
        : Notification.permission;
  } catch {
    return "error";
  }
  if (permission === "denied") return "denied";
  if (permission === "default") return "default";
  try {
    await reminderWorker();
    return "granted";
  } catch {
    return "error";
  }
}

async function closePrevious(registration: ServiceWorkerRegistration, journey: Journey) {
  const notifications = await registration.getNotifications({ tag: tagFor(journey) });
  notifications.forEach((notification) => notification.close());
}

export async function scheduleJourneyReminder(
  journey: Journey,
  language: SettingsLanguage = "en",
): Promise<ReminderMode> {
  if (!("Notification" in window)) return "unsupported";
  if (Notification.permission !== "granted") return Notification.permission;
  if (journey.remindersEnabled === false) return "default";
  try {
    const registration = await reminderWorker();
    await closePrevious(registration, journey);
    const deadlineAt = journeyDeadline(journey);
    const title = translate(language, "reminderTitle");
    const body = `${translate(language, "reminderBody")} ${journey.to}`;
    const tag = tagFor(journey);
    const timestampWindow = window as unknown as {
      TimestampTrigger?: new (timestamp: number) => object;
    };

    if (timestampWindow.TimestampTrigger && deadlineAt > Date.now()) {
      const options = {
        body,
        tag,
        icon: "/saheli-192.png",
        badge: "/saheli-192.png",
        data: { url: "/journey" },
        showTrigger: new timestampWindow.TimestampTrigger(deadlineAt),
      } as NotificationOptions;
      await registration.showNotification(title, options);
      return "scheduled";
    }

    if (!registration.active) return "error";
    registration.active.postMessage({
      type: "SCHEDULE_REMINDER",
      journeyId: journey.startedAt,
      deadlineAt,
      title,
      body,
      tag,
    });
    return "best-effort";
  } catch {
    return "error";
  }
}

export async function showOverdueReminder(journey: Journey, language: SettingsLanguage = "en") {
  if (
    !("Notification" in window) ||
    Notification.permission !== "granted" ||
    journey.remindersEnabled === false
  )
    return;
  try {
    const registration = await reminderWorker();
    await registration.showNotification(translate(language, "overdueTitle"), {
      body: `${translate(language, "overdueBody")} ${journey.to}`,
      tag: tagFor(journey),
      icon: "/saheli-192.png",
      data: { url: "/journey" },
    });
  } catch {
    // In-app overdue actions remain available if the platform refuses delivery.
  }
}

export async function cancelJourneyReminder(journey: Journey) {
  if (!("serviceWorker" in navigator)) return;
  try {
    const registration = await reminderWorker();
    registration.active?.postMessage({ type: "CANCEL_REMINDER", journeyId: journey.startedAt });
    if ("Notification" in window && Notification.permission === "granted")
      await closePrevious(registration, journey);
  } catch {
    // Cancellation is idempotent; stale in-app timers are still derived from state.
  }
}
