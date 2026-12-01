import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Settings as SettingsIcon, Bell, Database, Languages, Palette, ShieldCheck, FlaskConical, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { headFor, PageHeader, Panel } from "@/components/app/AppShell";
import { LocationStatus } from "@/components/app/LocationStatus";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { DEFAULT_SETTINGS, clearCurrentData, endDemoSession, isDemoSession, resetDemoSession, startDemoSession, useLocalStore, type Journey, type Profile, type Settings } from "@/lib/store";
import { cancelJourneyReminder, notificationPermission, requestReminderPermission } from "@/lib/reminders";

export const Route = createFileRoute("/settings")({
  head: () => headFor("Settings & Privacy", "Manage Saheli profile, language, notifications, location, journey defaults and local data."),
  component: SettingsPage,
});

function SettingsPage() {
  const [profile, setProfile] = useLocalStore<Profile>("profile", { name: "" });
  const [settings, setSettings] = useLocalStore<Settings>("settings", DEFAULT_SETTINGS);
  const [journey] = useLocalStore<Journey | null>("journey", null);
  const [permission, setPermission] = useState("default");
  const [demo, setDemo] = useState(false);
  const [clearOpen, setClearOpen] = useState(false);

  useEffect(() => { setPermission(notificationPermission()); setDemo(isDemoSession()); }, []);
  const updateNumber = (key: "defaultDuration" | "checkInEvery" | "escalationDelay", value: number) => setSettings((previous) => ({ ...previous, [key]: Math.max(1, value || 1) }));
  const toggleNotifications = async (enabled: boolean) => {
    if (!enabled) { setSettings((previous) => ({ ...previous, notifications: false })); return; }
    await requestReminderPermission();
    const current = notificationPermission();
    setPermission(current);
    setSettings((previous) => ({ ...previous, notifications: current === "granted" }));
    if (current === "granted") toast.success("Device notifications enabled");
    else toast.info(current === "denied" ? "Notifications are blocked in browser settings" : "Notification permission was not enabled");
  };
  const reload = () => window.location.reload();

  return (
    <div className="space-y-4">
      <PageHeader title="Settings & Privacy" subtitle="Your preferences and data stay under your control." icon={<SettingsIcon className="h-5 w-5" />} />
      {demo && <Panel className="border-warning/30 bg-warning/5"><div className="flex items-center gap-2 text-sm font-semibold text-warning"><FlaskConical className="h-4 w-4" /> DEMO MODE is active</div><p className="mt-1 text-xs text-muted-foreground">Demo data is isolated from your real data.</p></Panel>}

      <Panel><h2 className="font-semibold">Profile</h2><div className="mt-3 space-y-2"><Label htmlFor="settings-name">Display name</Label><div className="flex gap-2"><Input id="settings-name" maxLength={80} value={profile.name} onChange={(event) => setProfile({ name: event.target.value })} placeholder="Your name" /><Button variant="secondary" onClick={() => { setProfile({ name: profile.name.trim() }); toast.success("Profile saved"); }}>Save</Button></div></div></Panel>

      <Panel><h2 className="flex items-center gap-2 font-semibold"><Languages className="h-4 w-4 text-primary-glow" /> Language & appearance</h2><div className="mt-4 grid grid-cols-2 gap-3">
        <div className="space-y-2"><Label htmlFor="language">Companion language</Label><select id="language" className="h-10 w-full rounded-md border border-input bg-background px-2 text-sm" value={settings.language} onChange={(event) => setSettings((previous) => ({ ...previous, language: event.target.value as Settings["language"] }))}><option value="en">English</option><option value="hi">हिंदी</option></select></div>
        <div className="space-y-2"><Label htmlFor="theme">Theme</Label><select id="theme" className="h-10 w-full rounded-md border border-input bg-background px-2 text-sm" value={settings.theme} onChange={(event) => setSettings((previous) => ({ ...previous, theme: event.target.value as Settings["theme"] }))}><option value="midnight">Midnight navy</option><option value="contrast">High contrast</option></select></div>
      </div><p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground"><Palette className="h-3.5 w-3.5" /> Both themes retain the Saheli violet identity.</p></Panel>

      <Panel><div className="flex items-start justify-between gap-4"><div><h2 className="flex items-center gap-2 font-semibold"><Bell className="h-4 w-4 text-primary-glow" /> Device notifications</h2><p className="mt-1 text-xs leading-relaxed text-muted-foreground">Status: {permission}. Browser reminders are best effort unless the device supports scheduled notification triggers.</p></div><Switch checked={settings.notifications && permission === "granted"} onCheckedChange={(value) => void toggleNotifications(value)} aria-label="Enable device notifications" /></div></Panel>
      <LocationStatus />

      <Panel><h2 className="font-semibold">Journey defaults</h2><div className="mt-4 grid grid-cols-3 gap-2">
        <div className="space-y-2"><Label htmlFor="default-duration">Duration (min)</Label><Input id="default-duration" type="number" min={1} max={1440} value={settings.defaultDuration} onChange={(event) => updateNumber("defaultDuration", Number(event.target.value))} /></div>
        <div className="space-y-2"><Label htmlFor="default-checkin">Check-in (min)</Label><Input id="default-checkin" type="number" min={1} max={120} value={settings.checkInEvery} onChange={(event) => updateNumber("checkInEvery", Number(event.target.value))} /></div>
        <div className="space-y-2"><Label htmlFor="default-escalation">Escalation (min)</Label><Input id="default-escalation" type="number" min={1} max={120} value={settings.escalationDelay} onChange={(event) => updateNumber("escalationDelay", Number(event.target.value))} /></div>
      </div></Panel>

      <Panel><h2 className="flex items-center gap-2 font-semibold"><FlaskConical className="h-4 w-4 text-warning" /> Hackathon demo</h2><p className="mt-2 text-xs leading-relaxed text-muted-foreground">Starts an isolated demo journey and sample contacts/reports. Demo contacts have no phone numbers and nothing is sent.</p><div className="mt-3 grid grid-cols-2 gap-2">{demo ? <><Button variant="secondary" onClick={() => { resetDemoSession(); reload(); }}><RotateCcw className="h-4 w-4" /> Reset demo</Button><Button variant="secondary" onClick={() => { endDemoSession(); reload(); }}>Exit demo</Button></> : <Button className="col-span-2" onClick={() => { startDemoSession(); reload(); }}>Start isolated demo</Button>}</div></Panel>

      <Panel><h2 className="flex items-center gap-2 font-semibold"><ShieldCheck className="h-4 w-4 text-success" /> Privacy & storage</h2><ul className="mt-3 list-disc space-y-2 pl-5 text-xs leading-relaxed text-muted-foreground"><li>Profile, contacts, journeys, chat, settings and reports are saved in this browser, not cloud-secured.</li><li>Location is requested only on your action; map and nearby searches share coordinates with OpenStreetMap services.</li><li>Companion messages and report text are sent to the AI service for responses or categorisation.</li><li>No contact receives automatic alerts or live tracking.</li></ul></Panel>
      <Panel><h2 className="flex items-center gap-2 font-semibold"><Database className="h-4 w-4 text-primary-glow" /> App information</h2><p className="mt-2 text-sm">Saheli – Safe Journey</p><p className="mt-1 text-xs text-muted-foreground">Hackathon prototype · local-first storage · notification-only background support.</p><Button variant="destructive" className="mt-4 w-full" onClick={() => setClearOpen(true)}><Trash2 className="h-4 w-4" /> Clear {demo ? "demo" : "local"} data</Button></Panel>

      <AlertDialog open={clearOpen} onOpenChange={setClearOpen}><AlertDialogContent className="rounded-3xl"><AlertDialogHeader><AlertDialogTitle>Clear {demo ? "demo" : "local"} data?</AlertDialogTitle><AlertDialogDescription>This permanently removes the current mode’s profile, contacts, journeys, chats, settings and reports from this browser.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction className="bg-destructive text-destructive-foreground" onClick={() => { if (journey) void cancelJourneyReminder(journey); clearCurrentData(); reload(); }}>Clear data</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
    </div>
  );
}
