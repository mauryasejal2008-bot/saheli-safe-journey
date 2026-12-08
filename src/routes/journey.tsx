import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Route as RouteIcon,
  CheckCircle2,
  AlarmClock,
  Flag,
  Plus,
  Phone,
  Siren,
  MapPin,
  Bell,
  BellOff,
  Share2,
  Clock3,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { headFor, PageHeader, Panel } from "@/components/app/AppShell";
import { LocationStatus } from "@/components/app/LocationStatus";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import {
  useLocalStore,
  type Contact,
  type Journey,
  type Settings,
  DEFAULT_SETTINGS,
  type LocationSnapshot,
} from "@/lib/store";
import {
  checkInJourney,
  completeJourney,
  escalationAvailable,
  extendJourney,
  formatCountdown,
  formatTime,
  isJourneyOverdue,
  isJourneySharingExpired,
  journeyDeadline,
  journeyEnd,
  journeySharingExpiresAt,
  journeyMessage,
} from "@/lib/journey";
import {
  notificationPermission,
  requestReminderPermission,
  type ReminderMode,
} from "@/lib/reminders";
import { journeyPlanSchema } from "@/lib/safety-validation";
import { useJourneyReminderMode } from "@/components/app/JourneyMonitoring";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/journey")({
  head: () =>
    headFor(
      "Journey Guardian",
      "Persistent journey deadlines, timed check-ins, overdue recovery and trusted-contact actions.",
    ),
  component: JourneyPage,
});

function JourneyPage() {
  const [journey, setJourney] = useLocalStore<Journey | null>("journey", null);
  const [history, setHistory] = useLocalStore<Journey[]>("journeyHistory", []);
  const { t, language } = useI18n();
  const [contacts, , contactsReady] = useLocalStore<Contact[]>("contacts", []);
  const [settings, , settingsReady] = useLocalStore<Settings>("settings", DEFAULT_SETTINGS);
  const [now, setNow] = useState(Date.now());
  const reminderMode = useJourneyReminderMode();

  useEffect(() => {
    const update = () => setNow(Date.now());
    const timer = setInterval(update, 1000);
    document.addEventListener("visibilitychange", update);
    window.addEventListener("pageshow", update);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("pageshow", update);
    };
  }, []);

  const update = (next: Journey) => {
    if (!setJourney(next)) return false;
    if (next.status === "arrived")
      setHistory((previous) =>
        previous.some((item) => item.startedAt === next.startedAt)
          ? previous
          : [next, ...previous].slice(0, 30),
      );
    return true;
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("journeyGuardian")}
        subtitle="Your deadline stays saved across refreshes, app switching and device locks."
        icon={<RouteIcon className="h-5 w-5" />}
      />
      {journey?.status === "active" ? (
        <ActiveJourney
          journey={journey}
          now={now}
          contacts={contacts}
          reminderMode={reminderMode}
          onUpdate={update}
        />
      ) : settingsReady && contactsReady ? (
        <PlanForm
          contacts={contacts}
          settings={settings}
          onStart={update}
          lastArrived={journey?.status === "arrived" ? journey : null}
          history={history}
        />
      ) : (
        <p role="status">Loading saved preferences…</p>
      )}
    </div>
  );
}

function PlanForm({
  contacts,
  settings,
  onStart,
  lastArrived,
  history,
}: {
  contacts: Contact[];
  settings: Settings;
  onStart: (journey: Journey) => boolean;
  lastArrived: Journey | null;
  history: Journey[];
}) {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [duration, setDuration] = useState(settings.defaultDuration);
  const [every, setEvery] = useState(settings.checkInEvery);
  const [escalation, setEscalation] = useState(settings.escalationDelay);
  const [recurring, setRecurring] = useState(true);
  const [reminders, setReminders] = useState(settings.notifications);
  const [ids, setIds] = useState<string[]>(() =>
    contacts
      .filter((contact) => contact.trusted && contact.journeySharing !== false)
      .map((contact) => contact.id),
  );
  const [location, setLocation] = useState<LocationSnapshot | undefined>();
  const [starting, setStarting] = useState(false);
  const [formError, setFormError] = useState("");

  const start = async () => {
    if (starting) return;
    const parsed = journeyPlanSchema.safeParse({ from, to, duration, every, escalation });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Check your journey details.");
      return;
    }
    setFormError("");
    setStarting(true);
    let remindersEnabled = reminders;
    if (reminders && notificationPermission() !== "granted") {
      const permission = await requestReminderPermission();
      if (permission === "denied" || permission === "unsupported" || permission === "error") {
        setReminders(false);
        remindersEnabled = false;
        toast.info("Continuing without device notifications", {
          description: "In-app overdue detection still works when Saheli reopens.",
        });
      }
    }
    const now = Date.now();
    const journeyEndsAt = now + duration * 60000;
    const next: Journey = {
      from: from.trim(),
      to: to.trim(),
      eta: formatTime(journeyEndsAt),
      checkInEvery: every,
      notifyIds: ids.filter((id) =>
        contacts.some(
          (contact) => contact.id === id && contact.trusted && contact.journeySharing !== false,
        ),
      ),
      startedAt: now,
      lastCheckIn: now,
      status: "active",
      durationMinutes: duration,
      deadlineAt: Math.min(now + every * 60000, journeyEndsAt),
      journeyEndsAt,
      recurring,
      escalationDelayMinutes: escalation,
      remindersEnabled,
      sharingExpiresAt: journeyEndsAt,
      ...(location ? { lastLocation: location } : {}),
    };
    const saved = onStart(next);
    setStarting(false);
    if (!saved) return;
    toast.success("Journey Guardian active", {
      description: "Your deadline is saved on this device.",
    });
  };

  return (
    <>
      {lastArrived && (
        <Panel className="border-success/25 bg-success/5">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-success/10 text-success">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-semibold text-success">Safe arrival recorded</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Your journey to {lastArrived.to} ended safely. Monitoring and reminders are stopped.
              </p>
            </div>
          </div>
        </Panel>
      )}
      <Panel>
        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            void start();
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="from">Starting location</Label>
            <Input
              id="from"
              required
              maxLength={120}
              value={from}
              onChange={(event) => setFrom(event.target.value)}
              placeholder="e.g. College main gate"
            />
            <LocationStatus
              compact
              onLocation={(next) => {
                setLocation(next);
                setFrom(`Current location · ${next.lat.toFixed(5)}, ${next.lon.toFixed(5)}`);
              }}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="to">Destination</Label>
            <Input
              id="to"
              required
              maxLength={120}
              value={to}
              onChange={(event) => setTo(event.target.value)}
              placeholder="e.g. Home or hostel"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="duration">Journey duration (min)</Label>
              <Input
                id="duration"
                type="number"
                min={1}
                max={1440}
                required
                value={duration}
                onChange={(event) => setDuration(Math.max(1, Number(event.target.value) || 1))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="every">Check-in deadline (min)</Label>
              <Input
                id="every"
                type="number"
                min={1}
                max={120}
                required
                value={every}
                onChange={(event) => setEvery(Math.max(1, Number(event.target.value) || 1))}
              />
            </div>
          </div>
          <div className="flex items-center justify-between gap-4 rounded-2xl bg-secondary/45 p-3">
            <div>
              <Label htmlFor="recurring">Recurring check-ins</Label>
              <p className="mt-1 text-xs text-muted-foreground">
                Reset the deadline after “I’m safe”.
              </p>
            </div>
            <Switch id="recurring" checked={recurring} onCheckedChange={setRecurring} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="escalation">Escalation delay after missed check-in (min)</Label>
            <Input
              id="escalation"
              type="number"
              min={1}
              max={120}
              required
              value={escalation}
              onChange={(event) => setEscalation(Math.max(1, Number(event.target.value) || 1))}
            />
          </div>
          <div>
            <Label>Trusted contacts for this journey</Label>
            {contacts.filter((contact) => contact.trusted && contact.journeySharing !== false)
              .length === 0 ? (
              <p className="mt-2 text-sm text-muted-foreground">
                No contacts yet.{" "}
                <Link to="/circle" className="text-primary-glow underline">
                  Add your Trusted Circle
                </Link>
                .
              </p>
            ) : (
              <ul className="mt-2 space-y-2">
                {contacts
                  .filter((contact) => contact.trusted && contact.journeySharing !== false)
                  .map((contact) => (
                    <li
                      key={contact.id}
                      className="flex items-center gap-3 rounded-xl bg-secondary/35 p-2.5"
                    >
                      <Checkbox
                        id={"n" + contact.id}
                        checked={ids.includes(contact.id)}
                        onCheckedChange={(value) =>
                          setIds((previous) =>
                            value
                              ? [...previous, contact.id]
                              : previous.filter((id) => id !== contact.id),
                          )
                        }
                      />
                      <label htmlFor={"n" + contact.id} className="text-sm">
                        {contact.name}{" "}
                        <span className="text-muted-foreground">· {contact.relation}</span>
                      </label>
                    </li>
                  ))}
              </ul>
            )}
            <p className="mt-2 text-xs text-muted-foreground">
              No automatic alerts are sent. Contact escalation always requires your action.
            </p>
          </div>
          <div className="flex items-center justify-between gap-4 rounded-2xl border border-border p-3">
            <div>
              <Label htmlFor="reminders">Device check-in reminders</Label>
              <p className="mt-1 text-xs text-muted-foreground">
                Best effort; fully closed browsers may not deliver.
              </p>
            </div>
            <Switch id="reminders" checked={reminders} onCheckedChange={setReminders} />
          </div>
          {formError && (
            <p role="alert" className="text-sm text-destructive">
              {formError}
            </p>
          )}
          <Button type="submit" className="min-h-12 w-full bg-gradient-primary" disabled={starting}>
            {starting ? "Starting…" : "Start Safe Journey"}
          </Button>
        </form>
      </Panel>
      {history.length > 0 && (
        <Panel>
          <h2 className="font-semibold">Journey history</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Completed on this device. Location sharing expires at safe arrival.
          </p>
          <ul className="mt-3 divide-y divide-border">
            {history.slice(0, 10).map((item) => (
              <li key={item.startedAt} className="py-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="min-w-0 truncate font-medium">
                    {item.from} → {item.to}
                  </span>
                  <span className="shrink-0 text-xs text-success">Arrived</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {new Date(item.completedAt ?? item.startedAt).toLocaleString()} · Sharing expired
                </p>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </>
  );
}

function ActiveJourney({
  journey,
  now,
  contacts,
  reminderMode,
  onUpdate,
}: {
  journey: Journey;
  now: number;
  contacts: Contact[];
  reminderMode: ReminderMode;
  onUpdate: (journey: Journey) => boolean;
}) {
  const [extending, setExtending] = useState(false);
  const [ending, setEnding] = useState(false);
  const deadline = journeyDeadline(journey);
  const remaining = deadline - now;
  const overdue = isJourneyOverdue(journey, now);
  const canEscalate = escalationAvailable(journey, now);
  const selected = contacts.filter((contact) => journey.notifyIds.includes(contact.id));
  const primary =
    selected.find((contact) => contact.primary) ??
    selected[0] ??
    contacts.find((contact) => contact.primary);
  const location = journey.lastLocation;
  const sharingExpired = isJourneySharingExpired(journey, now);

  const checkIn = () => {
    const next = checkInJourney(journey, Date.now());
    if (!onUpdate(next)) return;
    toast.success("Check-in recorded", {
      description:
        journey.recurring === false
          ? "Your journey deadline is unchanged."
          : `Next check-in at ${formatTime(journeyDeadline(next))}.`,
    });
  };
  const extend = (minutes: number) => {
    const next = extendJourney(journey, minutes, Date.now());
    if (!onUpdate(next)) return;
    setExtending(false);
    toast.success(`Journey extended by ${minutes} minutes`, {
      description: "The previous reminder was replaced.",
    });
  };
  const complete = () => {
    if (!onUpdate(completeJourney(journey, Date.now()))) return;
    toast.success("Safe arrival recorded");
  };
  const share = async () => {
    const text = journeyMessage(journey);
    try {
      if (navigator.share) await navigator.share({ title: "My Saheli journey", text });
      else {
        await navigator.clipboard.writeText(text);
        toast.success("Journey details copied");
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError"))
        toast.error("Sharing is unavailable. Retry or use a contact call.");
    }
  };

  return (
    <>
      <Panel className={overdue ? "border-destructive/40" : "border-primary/25"}>
        <div className="flex items-center justify-between gap-3">
          <span
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${overdue ? "bg-destructive/10 text-destructive" : "bg-success/10 text-success"}`}
          >
            <span
              className={`h-2 w-2 rounded-full ${overdue ? "bg-destructive" : "bg-success animate-status-pulse"}`}
            />
            {overdue ? "Check-in overdue" : "Journey active"}
          </span>
          <span className="text-xs text-muted-foreground">
            Started {formatTime(journey.startedAt)}
          </span>
        </div>
        <h2 className="mt-4 text-xl font-bold">
          {journey.from} <span className="text-primary-glow">→</span> {journey.to}
        </h2>
        <div
          className={`mt-4 rounded-3xl p-5 text-center ${overdue ? "bg-destructive/10" : "bg-accent/65"}`}
        >
          <p className="text-xs text-muted-foreground">
            {overdue ? "Overdue by" : "Next check-in in"}
          </p>
          <p
            className={`mt-1 text-5xl font-extrabold tabular-nums tracking-tight ${overdue ? "text-destructive" : ""}`}
            role="timer"
          >
            {formatCountdown(remaining)}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Deadline{" "}
            {new Date(deadline).toLocaleString([], {
              hour: "2-digit",
              minute: "2-digit",
              day: "numeric",
              month: "short",
            })}
          </p>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-muted-foreground">
          <span className="rounded-xl bg-secondary/45 p-3">
            Journey ends
            <br />
            <strong className="mt-1 block text-foreground">
              {formatTime(journeyEnd(journey))}
            </strong>
          </span>
          <span className="rounded-xl bg-secondary/45 p-3">
            Last check-in
            <br />
            <strong className="mt-1 block text-foreground">
              {formatTime(journey.lastCheckIn)}
            </strong>
          </span>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Location sharing expires {formatTime(journeySharingExpiresAt(journey))}. New shares omit
          expired coordinates; already copied messages cannot be revoked.
        </p>
        <Button onClick={checkIn} className="mt-4 min-h-12 w-full bg-gradient-primary">
          <CheckCircle2 className="h-5 w-5" /> I’m Safe
        </Button>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <Button variant="secondary" onClick={() => setExtending((value) => !value)}>
            <Plus className="h-4 w-4" /> Extend timer
          </Button>
          <Button variant="secondary" onClick={() => setEnding(true)}>
            <Flag className="h-4 w-4" /> End journey
          </Button>
        </div>
        {extending && (
          <div className="mt-3 grid grid-cols-3 gap-2 rounded-2xl bg-secondary/45 p-3">
            {[5, 10, 15].map((minutes) => (
              <Button key={minutes} variant="outline" onClick={() => extend(minutes)}>
                +{minutes} min
              </Button>
            ))}
          </div>
        )}
        {ending && (
          <div className="mt-3 rounded-2xl border border-success/25 bg-success/5 p-3">
            <p className="text-sm">Have you arrived safely?</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Button variant="secondary" onClick={() => setEnding(false)}>
                Keep monitoring
              </Button>
              <Button onClick={complete}>Yes, I’ve arrived</Button>
            </div>
          </div>
        )}
      </Panel>

      {overdue && (
        <Panel className="border-destructive/35 bg-destructive/5">
          <div className="flex items-start gap-3">
            <AlarmClock className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
            <div>
              <h2 className="font-semibold">Missed check-in actions</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                No contact has been notified. Choose what you need now.
              </p>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {primary?.phone ? (
              <Button asChild variant="secondary">
                <a href={`tel:${primary.phone}`}>
                  <Phone className="h-4 w-4" /> Call {primary.name}
                </a>
              </Button>
            ) : (
              <Button variant="secondary" disabled>
                <Phone className="h-4 w-4" /> No callable contact
              </Button>
            )}
            <Button asChild variant="destructive">
              <Link to="/sos">
                <Siren className="h-4 w-4" /> Emergency Help
              </Link>
            </Button>
          </div>
          {canEscalate && (
            <div className="mt-3 rounded-2xl border border-warning/30 bg-warning/10 p-3">
              <p className="text-xs font-semibold text-warning">
                Escalation delay reached · consent required
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Sharing opens your device’s share sheet. Nothing is sent automatically.
              </p>
              <Button className="mt-3 w-full" variant="secondary" onClick={() => void share()}>
                <Share2 className="h-4 w-4" /> Share journey with a contact
              </Button>
            </div>
          )}
        </Panel>
      )}

      <Panel>
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <MapPin className="h-4 w-4 text-primary-glow" /> Journey location
        </h2>
        {location ? (
          <div className="mt-3 text-sm">
            <p>
              {location.lat.toFixed(5)}, {location.lon.toFixed(5)} · ±
              {Math.round(location.accuracy)}m
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Captured {new Date(location.timestamp).toLocaleString()} ·{" "}
              {Date.now() - location.timestamp > 600000 ? "stale" : "recent"}
            </p>
          </div>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">
            No location was captured for this journey.
          </p>
        )}
        <div className="mt-3">
          <LocationStatus
            compact
            onLocation={(next) => onUpdate({ ...journey, lastLocation: next })}
          />
        </div>
      </Panel>

      <Panel>
        <div className="flex items-start gap-3">
          {journey.remindersEnabled === false ? (
            <BellOff className="mt-0.5 h-5 w-5 text-muted-foreground" />
          ) : (
            <Bell className="mt-0.5 h-5 w-5 text-primary-glow" />
          )}
          <div>
            <h2 className="text-sm font-semibold">Notification status</h2>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {journey.remindersEnabled === false
                ? "Device reminders are off for this journey."
                : reminderMode === "scheduled"
                  ? "Reminder scheduled with the device/browser."
                  : reminderMode === "best-effort"
                    ? "Best-effort reminder while the browser is running. A fully closed browser cannot be guaranteed."
                    : reminderMode === "error"
                      ? "Reminder setup failed. Reopen Saheli to detect overdue check-ins; browser notifications are not confirmed."
                      : reminderMode === "denied"
                        ? "Notifications are blocked in browser settings."
                        : reminderMode === "unsupported"
                          ? "Notifications are not supported here; reopen Saheli to detect overdue check-ins."
                          : "Reminder permission is not enabled."}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Guaranteed closed-app monitoring needs a native Android foreground service or backend
              Web Push scheduler. This web app does not claim either.
            </p>
          </div>
        </div>
      </Panel>

      <Panel>
        <h2 className="text-sm font-semibold">Selected Trusted Circle</h2>
        {selected.length ? (
          <ul className="mt-3 space-y-2">
            {selected.map((contact) => (
              <li
                key={contact.id}
                className="flex items-center justify-between gap-3 rounded-xl bg-secondary/40 p-3 text-sm"
              >
                <span>
                  {contact.name}
                  {contact.primary ? " · Primary" : ""}
                </span>
                {contact.phone && (
                  <a
                    className="text-primary-glow"
                    href={`tel:${contact.phone}`}
                    aria-label={`Call ${contact.name}`}
                  >
                    <Phone className="h-4 w-4" />
                  </a>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">No contacts selected.</p>
        )}
        <p className="mt-3 text-xs text-muted-foreground">
          Contacts are not tracked and receive no automatic alerts.
        </p>
      </Panel>
    </>
  );
}
