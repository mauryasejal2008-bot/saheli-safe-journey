import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Settings as SettingsIcon,
  Bell,
  Database,
  Languages,
  Palette,
  ShieldCheck,
  FlaskConical,
  RotateCcw,
  Trash2,
  BookOpenCheck,
  Mic,
  AlarmClock,
} from "lucide-react";
import { toast } from "sonner";
import { headFor, PageHeader, Panel } from "@/components/app/AppShell";
import { LocationStatus } from "@/components/app/LocationStatus";
import { VoiceNavigationButton } from "@/components/app/VoiceControls";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DEFAULT_SETTINGS,
  clearCurrentData,
  endDemoSession,
  isDemoSession,
  resetDemoSession,
  startDemoSession,
  useLocalStore,
  type Journey,
  type Profile,
  type Settings,
} from "@/lib/store";
import {
  cancelJourneyReminder,
  notificationPermission,
  requestReminderPermission,
} from "@/lib/reminders";
import { LANGUAGES, useI18n, type LanguageCode } from "@/lib/i18n";

export const Route = createFileRoute("/settings")({
  head: () =>
    headFor(
      "Settings & Privacy",
      "Manage Saheli profile, 12 languages, notifications, accessibility, location, journey defaults and local data.",
    ),
  component: SettingsPage,
});

function SettingsPage() {
  const { t } = useI18n();
  const [profile, setProfile] = useLocalStore<Profile>("profile", { name: "" });
  const [settings, setSettings] = useLocalStore<Settings>("settings", DEFAULT_SETTINGS);
  const [journey, setJourney] = useLocalStore<Journey | null>("journey", null);
  const [permission, setPermission] = useState("default");
  const [demo, setDemo] = useState(false);
  const [clearOpen, setClearOpen] = useState(false);

  useEffect(() => {
    setPermission(notificationPermission());
    setDemo(isDemoSession());
  }, []);
  const updateNumber = (
    key: "defaultDuration" | "checkInEvery" | "escalationDelay" | "sosCountdown",
    value: number,
  ) =>
    setSettings((previous) => ({
      ...previous,
      [key]: Math.min(
        key === "defaultDuration" ? 1440 : key === "sosCountdown" ? 30 : 120,
        Math.max(key === "sosCountdown" ? 3 : 1, Math.round(value) || 1),
      ),
    }));
  const toggleNotifications = async (enabled: boolean) => {
    if (!enabled) {
      setSettings((previous) => ({ ...previous, notifications: false }));
      if (journey?.status === "active") setJourney({ ...journey, remindersEnabled: false });
      return;
    }
    await requestReminderPermission();
    const current = notificationPermission();
    setPermission(current);
    setSettings((previous) => ({ ...previous, notifications: current === "granted" }));
    if (current === "granted") {
      if (journey?.status === "active") setJourney({ ...journey, remindersEnabled: true });
      toast.success("Notification permission granted", {
        description: "Delivery remains browser-dependent.",
      });
    } else
      toast.info(
        current === "denied"
          ? "Notifications are blocked in browser settings"
          : "Notification permission was not enabled",
      );
  };
  const reload = () => window.location.reload();
  const makeDemoOverdue = () => {
    if (!journey || journey.status !== "active") return;
    setJourney({ ...journey, deadlineAt: Date.now() - 60_000 });
    toast.info("DEMO MODE · check-in deadline moved one minute into the past");
    window.setTimeout(reload, 250);
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("settings")}
        subtitle="Your preferences and data stay under your control."
        icon={<SettingsIcon className="h-5 w-5" />}
      />
      {demo && (
        <Panel className="border-warning/30 bg-warning/5">
          <div className="flex items-center gap-2 text-sm font-semibold text-warning">
            <FlaskConical className="h-4 w-4" /> DEMO MODE is active
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Demo data and Rescue Relay simulations are isolated from your real data.
          </p>
        </Panel>
      )}

      <Panel>
        <h2 className="font-semibold">{t("profile")}</h2>
        <div className="mt-3 space-y-2">
          <Label htmlFor="settings-name">Display name</Label>
          <div className="flex gap-2">
            <Input
              id="settings-name"
              maxLength={80}
              value={profile.name}
              onChange={(event) =>
                setProfile((previous) => ({ ...previous, name: event.target.value }))
              }
              placeholder="Your name"
            />
            <Button
              variant="secondary"
              onClick={() => {
                if (
                  setProfile((previous) => ({
                    ...previous,
                    name: profile.name.trim(),
                    onboardingComplete: true,
                  }))
                )
                  toast.success("Profile saved");
              }}
            >
              {t("save")}
            </Button>
          </div>
        </div>
      </Panel>

      <Panel>
        <h2 className="flex items-center gap-2 font-semibold">
          <Languages className="h-4 w-4 text-primary-glow" /> {t("language")} & appearance
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-3 min-[380px]:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="language">{t("language")}</Label>
            <select
              id="language"
              className="h-11 w-full rounded-md border border-input bg-background px-2 text-sm"
              value={settings.language}
              onChange={(event) =>
                setSettings((previous) => ({
                  ...previous,
                  language: event.target.value as LanguageCode,
                }))
              }
            >
              {LANGUAGES.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.native} · {item.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="theme">Theme</Label>
            <select
              id="theme"
              className="h-11 w-full rounded-md border border-input bg-background px-2 text-sm"
              value={settings.theme}
              onChange={(event) =>
                setSettings((previous) => ({
                  ...previous,
                  theme: event.target.value as Settings["theme"],
                }))
              }
            >
              <option value="midnight">Midnight navy</option>
              <option value="contrast">High contrast</option>
            </select>
          </div>
        </div>
        <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
          <Palette className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Core navigation and emergency controls
          are localised; untranslated detail text falls back to English. Regional expert review is
          recommended before production.
        </p>
      </Panel>

      <Panel>
        <h2 className="flex items-center gap-2 font-semibold">
          <Mic className="h-4 w-4 text-primary-glow" /> Voice accessibility
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          Speech recognition starts only after your tap and may request microphone permission. Audio
          is handled by the browser’s speech service; Saheli does not save recordings. Availability
          varies by language and device.
        </p>
        <VoiceNavigationButton />
        <p className="mt-2 text-xs text-muted-foreground">{t("voiceCommandHint")}</p>
      </Panel>

      <Panel>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 font-semibold">
              <Bell className="h-4 w-4 text-primary-glow" /> Device notifications
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Status: {permission}. Browser reminders are best effort unless the device supports
              scheduled notification triggers.
            </p>
          </div>
          <Switch
            checked={settings.notifications && permission === "granted"}
            onCheckedChange={(value) => void toggleNotifications(value)}
            aria-label="Enable device notifications"
          />
        </div>
      </Panel>
      <LocationStatus />
      <Panel>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Location and notification permissions can be revoked in your browser or device settings.
          Saheli requests location only after your action and never records audio itself.
        </p>
      </Panel>

      <Panel>
        <h2 className="font-semibold">Journey defaults</h2>
        <div className="mt-4 grid grid-cols-3 gap-2">
          <div className="space-y-2">
            <Label htmlFor="default-duration">Duration (min)</Label>
            <Input
              id="default-duration"
              type="number"
              min={1}
              max={1440}
              value={settings.defaultDuration}
              onChange={(event) => updateNumber("defaultDuration", Number(event.target.value))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="default-checkin">Check-in (min)</Label>
            <Input
              id="default-checkin"
              type="number"
              min={1}
              max={120}
              value={settings.checkInEvery}
              onChange={(event) => updateNumber("checkInEvery", Number(event.target.value))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="default-escalation">Escalation (min)</Label>
            <Input
              id="default-escalation"
              type="number"
              min={1}
              max={120}
              value={settings.escalationDelay}
              onChange={(event) => updateNumber("escalationDelay", Number(event.target.value))}
            />
          </div>
        </div>
        <div className="mt-3 space-y-2">
          <Label htmlFor="default-sos">SOS cancel countdown (seconds)</Label>
          <Input
            id="default-sos"
            type="number"
            min={3}
            max={30}
            value={settings.sosCountdown}
            onChange={(event) =>
              updateNumber("sosCountdown", Math.min(30, Number(event.target.value)))
            }
          />
        </div>
      </Panel>

      <Panel>
        <h2 className="flex items-center gap-2 font-semibold">
          <FlaskConical className="h-4 w-4 text-warning" /> Hackathon demo
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          Starts an isolated journey and sample contacts/reports. Demo contacts have no phone
          numbers and Rescue Relay only simulates handoffs.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {demo ? (
            <>
              <Button
                variant="secondary"
                onClick={() => {
                  resetDemoSession();
                  reload();
                }}
              >
                <RotateCcw className="h-4 w-4" /> Reset demo
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  endDemoSession();
                  reload();
                }}
              >
                Exit demo
              </Button>
              <Button
                className="col-span-2"
                variant="outline"
                onClick={makeDemoOverdue}
                disabled={journey?.status !== "active"}
              >
                <AlarmClock className="h-4 w-4" /> Demo missed check-in
              </Button>
            </>
          ) : (
            <Button
              className="col-span-2"
              onClick={() => {
                startDemoSession();
                reload();
              }}
            >
              Start isolated demo
            </Button>
          )}
        </div>
      </Panel>

      <Panel>
        <h2 className="flex items-center gap-2 font-semibold">
          <BookOpenCheck className="h-4 w-4 text-primary-glow" /> Emergency resource directory
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Saved contacts, last location, offline instructions and national helplines.
        </p>
        <Button asChild variant="secondary" className="mt-3 w-full">
          <Link to="/resources">Open emergency resources</Link>
        </Button>
      </Panel>
      <Panel>
        <h2 className="flex items-center gap-2 font-semibold">
          <ShieldCheck className="h-4 w-4 text-success" /> Privacy & storage
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-xs leading-relaxed text-muted-foreground">
          <li>
            Profile, contacts, journey history, chat, settings, reports and optional report photos
            are saved in this browser, not cloud-secured.
          </li>
          <li>
            Location is requested only on your action; map and nearby searches share coordinates
            with OpenStreetMap services.
          </li>
          <li>
            Companion messages and report text are sent to the AI service for responses or
            categorisation. Offline reports can be saved without AI.
          </li>
          <li>
            No contact receives automatic alerts, acknowledgement or live tracking. Sharing expires
            with the journey and expired share text omits coordinates.
          </li>
        </ul>
      </Panel>
      <Panel>
        <h2 className="flex items-center gap-2 font-semibold">
          <Database className="h-4 w-4 text-primary-glow" /> App information
        </h2>
        <p className="mt-2 text-sm">Saheli – Safe Journey</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Hackathon prototype · local-first storage · notification-only background support.
        </p>
        <Button variant="destructive" className="mt-4 w-full" onClick={() => setClearOpen(true)}>
          <Trash2 className="h-4 w-4" /> Clear {demo ? "demo" : "local"} data
        </Button>
      </Panel>
      <AlertDialog open={clearOpen} onOpenChange={setClearOpen}>
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Clear {demo ? "demo" : "local"} data?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes the current mode’s profile, contacts, journey history, chats,
              settings, photos and reports from this browser.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground"
              onClick={() => {
                if (journey) void cancelJourneyReminder(journey);
                clearCurrentData();
                reload();
              }}
            >
              Clear data
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
