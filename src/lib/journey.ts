import type { Journey } from "@/lib/store";

export const MINUTE = 60_000;

export function journeyDeadline(journey: Journey) {
  return journey.deadlineAt ?? journey.lastCheckIn + journey.checkInEvery * MINUTE;
}

export function journeyEnd(journey: Journey) {
  return journey.journeyEndsAt ?? journey.startedAt + (journey.durationMinutes ?? 60) * MINUTE;
}

export function isJourneyOverdue(journey: Journey, now: number) {
  return journey.status === "active" && journeyDeadline(journey) <= now;
}

export function escalationAvailable(journey: Journey, now: number) {
  return isJourneyOverdue(journey, now) && now >= journeyDeadline(journey) + (journey.escalationDelayMinutes ?? 5) * MINUTE;
}

export function checkInJourney(journey: Journey, now: number): Journey {
  const recurring = journey.recurring ?? true;
  return {
    ...journey,
    lastCheckIn: now,
    deadlineAt: recurring ? now + journey.checkInEvery * MINUTE : journeyEnd(journey),
  };
}

export function extendJourney(journey: Journey, minutes: number, now: number): Journey {
  const extension = minutes * MINUTE;
  return {
    ...journey,
    durationMinutes: (journey.durationMinutes ?? 60) + minutes,
    deadlineAt: Math.max(now, journeyDeadline(journey)) + extension,
    journeyEndsAt: Math.max(now, journeyEnd(journey)) + extension,
    sharingExpiresAt: Math.max(now, journeySharingExpiresAt(journey)) + extension,
  };
}

export function journeySharingExpiresAt(journey: Journey) {
  return journey.sharingExpiresAt ?? journeyEnd(journey);
}

export function isJourneySharingExpired(journey: Journey, now: number) {
  return journey.status !== "active" || journeySharingExpiresAt(journey) <= now;
}

export function completeJourney(journey: Journey, now: number): Journey {
  return { ...journey, status: "arrived", completedAt: now, sharingExpiresAt: now };
}

export function formatCountdown(milliseconds: number) {
  const totalSeconds = Math.floor(Math.abs(milliseconds) / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
    : `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function formatTime(timestamp: number) {
  return new Date(timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}
