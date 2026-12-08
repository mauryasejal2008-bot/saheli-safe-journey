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
  return (
    isJourneyOverdue(journey, now) &&
    now >= journeyDeadline(journey) + (journey.escalationDelayMinutes ?? 5) * MINUTE
  );
}

export function checkInJourney(journey: Journey, now: number): Journey {
  if (journey.status !== "active") return journey;
  const recurring = journey.recurring ?? true;
  return {
    ...journey,
    lastCheckIn: now,
    deadlineAt: recurring ? now + journey.checkInEvery * MINUTE : journeyEnd(journey),
  };
}

export function extendJourney(journey: Journey, minutes: number, now: number): Journey {
  if (journey.status !== "active" || !Number.isFinite(minutes) || minutes <= 0) return journey;
  const extension = minutes * MINUTE;
  return {
    ...journey,
    durationMinutes: (journey.durationMinutes ?? 60) + minutes,
    deadlineAt: Math.max(now, journeyDeadline(journey)) + extension,
    journeyEndsAt: Math.max(now, journeyEnd(journey)) + extension,
    eta: formatTime(Math.max(now, journeyEnd(journey)) + extension),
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

export function journeyMessage(journey: Journey, now = Date.now()) {
  const location = journey.lastLocation;
  const locationText =
    !isJourneySharingExpired(journey, now) && location
      ? `Last captured location (${new Date(location.timestamp).toLocaleString()}, ±${Math.round(location.accuracy)}m): https://www.openstreetmap.org/?mlat=${location.lat}&mlon=${location.lon}\nThis is a snapshot, not live tracking. Copied coordinates cannot be revoked.`
      : "Location not included: sharing expired or no location captured.";
  return `Saheli journey: ${journey.from} → ${journey.to}\nStatus: ${journey.status}\nStarted: ${new Date(journey.startedAt).toLocaleString()}\nExpected arrival: ${new Date(journeyEnd(journey)).toLocaleString()}\nCheck-in deadline: ${new Date(journeyDeadline(journey)).toLocaleString()}\n${locationText}`;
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
