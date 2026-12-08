import { afterEach, describe, expect, it, vi } from "vitest";
import {
  cancelJourneyReminder,
  requestReminderPermission,
  scheduleJourneyReminder,
} from "@/lib/reminders";
import type { Journey } from "@/lib/store";

const journey: Journey = {
  from: "Gate",
  to: "Hostel",
  eta: "",
  checkInEvery: 10,
  notifyIds: [],
  startedAt: 1234,
  lastCheckIn: 1234,
  status: "active",
  deadlineAt: Date.now() + 60000,
};
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
function platform(active: object | null = { postMessage: vi.fn() }) {
  const registration = {
    active,
    showNotification: vi.fn(),
    getNotifications: vi.fn().mockResolvedValue([]),
  };
  vi.stubGlobal("Notification", { permission: "granted" });
  vi.stubGlobal("navigator", {
    serviceWorker: {
      register: vi.fn().mockResolvedValue(registration),
      ready: Promise.resolve(registration),
    },
  });
  return registration;
}
describe("honest reminder capability and cancellation", () => {
  it("sends a saved absolute deadline to the active worker without claiming guaranteed delivery", async () => {
    const postMessage = vi.fn();
    platform({ postMessage });
    expect(await scheduleJourneyReminder(journey)).toBe("best-effort");
    expect(postMessage).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "SCHEDULE_REMINDER",
        deadlineAt: journey.deadlineAt,
        journeyId: 1234,
      }),
    );
  });
  it("does not report a scheduled reminder when no active worker exists", async () => {
    platform(null);
    expect(await scheduleJourneyReminder(journey)).toBe("error");
  });
  it("reports blocked notifications without scheduling anything", async () => {
    const registration = platform();
    vi.stubGlobal("Notification", { permission: "denied" });
    expect(await scheduleJourneyReminder(journey)).toBe("denied");
    expect(registration.showNotification).not.toHaveBeenCalled();
  });
  it("handles permission request failure without rejecting the journey flow", async () => {
    vi.stubGlobal("Notification", {
      permission: "default",
      requestPermission: vi.fn().mockRejectedValue(new Error("Unavailable")),
    });
    expect(await requestReminderPermission()).toBe("error");
  });
  it("cancels the prior journey timer and closes prior notifications", async () => {
    const postMessage = vi.fn();
    const close = vi.fn();
    const registration = platform({ postMessage });
    registration.getNotifications.mockResolvedValue([{ close }]);
    await cancelJourneyReminder(journey);
    expect(postMessage).toHaveBeenCalledWith({ type: "CANCEL_REMINDER", journeyId: 1234 });
    expect(close).toHaveBeenCalledOnce();
  });
});
