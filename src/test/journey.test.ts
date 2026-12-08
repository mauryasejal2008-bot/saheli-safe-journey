import { describe, expect, it } from "vitest";
import {
  checkInJourney,
  completeJourney,
  escalationAvailable,
  extendJourney,
  isJourneyOverdue,
  isJourneySharingExpired,
  journeyDeadline,
  journeySharingExpiresAt,
  journeyMessage,
} from "@/lib/journey";
import type { Journey } from "@/lib/store";

const start = Date.UTC(2026, 0, 1, 12, 0, 0);
const active: Journey = {
  from: "College",
  to: "Hostel",
  eta: "13:00",
  checkInEvery: 10,
  notifyIds: [],
  startedAt: start,
  lastCheckIn: start,
  status: "active",
  durationMinutes: 60,
  deadlineAt: start + 10 * 60000,
  journeyEndsAt: start + 60 * 60000,
  recurring: true,
  escalationDelayMinutes: 5,
};

describe("persistent Journey Guardian rules", () => {
  it("does not reactivate or edit completed journeys through check-in or extension", () => {
    const completed = completeJourney(active, start + 300000);
    expect(checkInJourney(completed, start + 900000)).toEqual(completed);
    expect(extendJourney(completed, 5, start + 900000)).toEqual(completed);
  });
  it("omits expired coordinates from newly prepared journey messages", () => {
    const located = {
      ...active,
      lastLocation: { lat: 28.6, lon: 77.2, accuracy: 10, timestamp: start },
    };
    expect(journeyMessage(located, start).includes("mlat=28.6")).toBe(true);
    expect(journeyMessage(located, start + 3600000).includes("mlat=28.6")).toBe(false);
  });
  it("derives overdue state from the saved absolute deadline after reopening", () => {
    expect(journeyDeadline(active)).toBe(start + 600000);
    expect(isJourneyOverdue(active, start + 599999)).toBe(false);
    expect(isJourneyOverdue(active, start + 600000)).toBe(true);
  });

  it("resets a recurring check-in deadline from the actual check-in time", () => {
    const checked = checkInJourney(active, start + 120000);
    expect(checked.lastCheckIn).toBe(start + 120000);
    expect(checked.deadlineAt).toBe(start + 720000);
  });

  it("extends an overdue journey from now rather than leaving it expired", () => {
    const extended = extendJourney(active, 5, start + 900000);
    expect(extended.deadlineAt).toBe(start + 1200000);
    expect(isJourneyOverdue(extended, start + 900000)).toBe(false);
  });

  it("opens consent-based escalation only after the configured delay", () => {
    expect(escalationAvailable(active, start + 899999)).toBe(false);
    expect(escalationAvailable(active, start + 900000)).toBe(true);
  });

  it("expires location coordinates at safe arrival", () => {
    const completed = completeJourney(active, start + 300000);
    expect(isJourneySharingExpired(completed, start + 300000)).toBe(true);
    expect(journeySharingExpiresAt(completed)).toBe(start + 300000);
  });

  it("extends the location-sharing expiry with the journey", () => {
    const extended = extendJourney(active, 5, start + 120000);
    expect(journeySharingExpiresAt(extended)).toBe(start + 3900000);
    expect(isJourneySharingExpired(extended, start + 3899999)).toBe(false);
    expect(isJourneySharingExpired(extended, start + 3900000)).toBe(true);
  });

  it("keeps a completed journey completed when time advances", () => {
    const completed = completeJourney(active, start + 300000);
    expect(completed.status).toBe("arrived");
    expect(completed.completedAt).toBe(start + 300000);
    expect(isJourneyOverdue(completed, start + 900000)).toBe(false);
  });
});
