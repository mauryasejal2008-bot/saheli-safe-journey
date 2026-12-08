import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Siren,
  MapPin,
  X,
  Phone,
  Copy,
  Share2,
  ShieldAlert,
  MessageSquare,
  Users,
  BookOpenCheck,
  FlaskConical,
} from "lucide-react";
import { toast } from "sonner";
import { headFor, PageHeader, Panel, SimBadge } from "@/components/app/AppShell";
import { LocationStatus } from "@/components/app/LocationStatus";
import { SpeakButton } from "@/components/app/VoiceControls";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { useGeolocation, osmEmbed } from "@/lib/geo";
import {
  DEFAULT_SETTINGS,
  isDemoSession,
  useLocalStore,
  type Contact,
  type EmergencySession,
  type RescueRecipient,
  type Settings,
} from "@/lib/store";
import { selectedEmergencyIds } from "@/lib/safety-validation";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/sos")({
  head: () =>
    headFor(
      "Smart SOS",
      "User-controlled Rescue Relay with location, multiple contact handoffs, honest delivery states and 112 calling.",
    ),
  component: Sos,
});

function Sos() {
  const { t } = useI18n();
  const [confirm, setConfirm] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [session, setSession] = useLocalStore<EmergencySession | null>("sosSession", null);
  const [contacts] = useLocalStore<Contact[]>("contacts", []);
  const [settings, setSettings] = useLocalStore<Settings>("settings", DEFAULT_SETTINGS);
  const [selectedIds, setSelectedIds] = useLocalStore<string[] | null>("sosRecipientIds", null);
  const [includeLocation, setIncludeLocation] = useState(true);
  const [message, setMessage] = useState("");
  const [demo, setDemo] = useState(false);
  const geo = useGeolocation();
  const eligible = contacts.filter(
    (contact) => contact.trusted && contact.emergencyAlerts !== false,
  );
  const recipients = session?.recipients ?? [];
  const chosenIds = selectedEmergencyIds(selectedIds, eligible);
  const selectedCount = chosenIds.length;

  useEffect(() => {
    setDemo(isDemoSession());
  }, []);
  useEffect(() => {
    if (countdown === null) return;
    if (countdown === 0) {
      const chosen = eligible.filter((contact) => chosenIds.includes(contact.id));
      const now = Date.now();
      const saved = setSession({
        startedAt: now,
        demo,
        recipients: chosen.map((contact) => ({
          contactId: contact.id,
          name: contact.name,
          phone: contact.phone,
          handoff: demo ? "demo" : "not-shared",
          updatedAt: now,
        })),
      });
      setCountdown(null);
      if (saved && includeLocation) void geo.request();
      return;
    }
    const timer = setTimeout(
      () => setCountdown((value) => (value === null ? null : value - 1)),
      1000,
    );
    return () => clearTimeout(timer);
  }, [countdown]);

  const details = (recipient?: RescueRecipient) => {
    const location = includeLocation && geo.permission === "granted" ? geo.coords : null;
    return `${recipient ? `For ${recipient.name}: ` : ""}Saheli emergency session started ${new Date(session?.startedAt ?? Date.now()).toLocaleString()}.\nStatus: ${session ? "active" : "prepared"}.\n${message.trim() ? `${message.trim()}\n` : ""}${location ? `Last available location captured ${new Date(location.timestamp).toLocaleString()} (±${Math.round(location.accuracy)}m): https://www.openstreetmap.org/?mlat=${location.lat}&mlon=${location.lon}` : "Location unavailable."}`;
  };
  const updateRecipient = (contactId: string, handoff: RescueRecipient["handoff"]) =>
    setSession((previous) =>
      previous
        ? {
            ...previous,
            recipients: (previous.recipients ?? []).map((recipient) =>
              recipient.contactId === contactId
                ? { ...recipient, handoff, updatedAt: Date.now() }
                : recipient,
            ),
          }
        : previous,
    );
  const copy = async (recipient?: RescueRecipient) => {
    try {
      await navigator.clipboard.writeText(details(recipient));
      if (recipient) updateRecipient(recipient.contactId, "copied");
      toast.success(t("copyDetails"), { description: t("deliveryUnconfirmed") });
    } catch {
      if (recipient) updateRecipient(recipient.contactId, "failed");
      toast.error("Copy is unavailable in this browser");
    }
  };
  const share = async (recipient?: RescueRecipient) => {
    if (demo || session?.demo) {
      if (recipient) updateRecipient(recipient.contactId, "demo");
      toast.info("DEMO MODE · simulated handoff only; no alert sent");
      return;
    }
    try {
      if (navigator.share)
        await navigator.share({ title: "Saheli emergency details", text: details(recipient) });
      else {
        await copy(recipient);
        return;
      }
      if (recipient) updateRecipient(recipient.contactId, "share-opened");
      toast.info(t("deliveryUnconfirmed"));
    } catch {
      if (recipient) updateRecipient(recipient.contactId, "failed");
    }
  };
  const sms = (recipient: RescueRecipient) => {
    if (demo || session?.demo) {
      updateRecipient(recipient.contactId, "demo");
      toast.info("DEMO MODE · no SMS opened or sent");
      return;
    }
    updateRecipient(recipient.contactId, "sms-opened");
    window.location.href = `sms:${recipient.phone}?body=${encodeURIComponent(details(recipient))}`;
  };
  const handoffLabel = (handoff: RescueRecipient["handoff"]) =>
    (
      ({
        "not-shared": "Not shared",
        "share-opened": "Shared to chosen app · delivery unconfirmed",
        copied: "Copied · not sent",
        "sms-opened": "SMS handoff requested · delivery unconfirmed",
        failed: "Handoff failed · retry available",
        demo: "DEMO · simulated only · no alert sent",
      }) as const
    )[handoff];

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("smartSOS")}
        subtitle="Rescue Relay · user-controlled emergency preparation and contact handoffs."
        icon={<Siren className="h-5 w-5" />}
      />
      {demo && (
        <Panel className="border-warning/30 bg-warning/5">
          <SimBadge />
          <p className="mt-2 text-xs text-muted-foreground">
            Rescue Relay events are simulated. No real contact alert is sent in demo mode.
          </p>
        </Panel>
      )}
      {!session ? (
        <Panel className="flex flex-col items-center py-7 text-center">
          <Button
            variant="destructive"
            onClick={() => setConfirm(true)}
            className="grid h-36 w-36 place-items-center rounded-full bg-gradient-sos text-destructive-foreground shadow-sos animate-pulse-ring"
            aria-label="Activate SOS"
          >
            <span className="text-3xl font-extrabold tracking-widest">SOS</span>
          </Button>
          <p className="mt-5 text-sm font-medium">Confirmation + configurable cancel window</p>
          <p className="mt-2 max-w-xs text-xs leading-relaxed text-muted-foreground">
            Starting SOS does not call or message anyone automatically. Use the real actions below.
          </p>
          <Button asChild variant="destructive" className="mt-5 min-h-11">
            <a href="tel:112">
              <Phone className="h-4 w-4" /> {t("call112")}
            </a>
          </Button>
        </Panel>
      ) : (
        <Panel className="border-destructive/40 bg-destructive/5">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-destructive/15 text-destructive">
              <ShieldAlert className="h-6 w-6" />
            </span>
            <div>
              <h2 className="font-semibold text-destructive">{t("emergencyActive")}</h2>
              <p className="text-xs text-muted-foreground">
                Started{" "}
                {new Date(session.startedAt).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}{" "}
                · saved on this device
              </p>
            </div>
          </div>
          <p className="mt-4 rounded-xl bg-warning/10 p-3 text-xs leading-relaxed text-warning">
            {t("noAutoAlerts")}
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Button asChild variant="destructive" className="min-h-12">
              <a href="tel:112">
                <Phone className="h-5 w-5" /> Call 112
              </a>
            </Button>
            <Button
              variant="secondary"
              className="min-h-12"
              onClick={() => {
                if (setSession(null)) toast.info("Emergency session ended");
              }}
            >
              <X className="h-4 w-4" /> {t("endSession")}
            </Button>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Button variant="secondary" onClick={() => void copy()}>
              <Copy className="h-4 w-4" /> {t("copyDetails")}
            </Button>
            <Button variant="secondary" onClick={() => void share()} disabled={demo}>
              <Share2 className="h-4 w-4" /> {t("shareDetails")}
            </Button>
          </div>
          <SpeakButton
            className="mt-2 w-full"
            text={`${t("emergencyActive")}. ${t("noAutoAlerts")} ${t("call112")}.`}
          />
        </Panel>
      )}

      <Dialog
        open={countdown !== null}
        onOpenChange={(open) => {
          if (!open) setCountdown(null);
        }}
      >
        <DialogContent className="text-center" onEscapeKeyDown={() => setCountdown(null)}>
          <DialogTitle>{t("countdownTitle")}</DialogTitle>
          <DialogDescription>
            Nothing is sent automatically. Cancel to stop activation.
          </DialogDescription>
          <p className="text-8xl font-extrabold tabular-nums" role="timer">
            {countdown}
          </p>
          <Button
            size="lg"
            variant="secondary"
            className="mt-4 min-h-12 w-full"
            onClick={() => setCountdown(null)}
          >
            {t("cancelSOS")}
          </Button>
        </DialogContent>
      </Dialog>

      <Panel>
        <div className="flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 font-semibold">
            <Users className="h-4 w-4 text-primary-glow" /> Rescue Relay contacts
          </h2>
          <Link to="/circle" className="text-xs text-primary-glow underline">
            Manage
          </Link>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          Select multiple trusted contacts. Each handoff requires your action; delivery and
          acknowledgement cannot be confirmed by the browser.
        </p>
        {!session && eligible.length > 0 && (
          <ul className="mt-3 space-y-2">
            {eligible.map((contact) => (
              <li
                key={contact.id}
                className="flex items-center gap-3 rounded-xl bg-secondary/35 p-3"
              >
                <Checkbox
                  id={`relay-${contact.id}`}
                  checked={chosenIds.includes(contact.id)}
                  onCheckedChange={(checked) =>
                    setSelectedIds((previous) => {
                      const current = selectedEmergencyIds(previous, eligible);
                      return checked
                        ? [...new Set([...current, contact.id])]
                        : current.filter((id) => id !== contact.id);
                    })
                  }
                />
                <Label htmlFor={`relay-${contact.id}`} className="flex-1">
                  {contact.name}
                  {contact.primary ? " · Primary" : " · Secondary"}
                </Label>
              </li>
            ))}
          </ul>
        )}
        {!session && (
          <div className="mt-3 flex items-end gap-3">
            <div className="flex-1 space-y-2">
              <Label htmlFor="sos-countdown">Cancel countdown (seconds)</Label>
              <Input
                id="sos-countdown"
                type="number"
                min={3}
                max={30}
                value={settings.sosCountdown}
                onChange={(event) =>
                  setSettings((previous) => ({
                    ...previous,
                    sosCountdown: Math.min(30, Math.max(3, Number(event.target.value) || 3)),
                  }))
                }
              />
            </div>
            <span className="pb-3 text-xs text-muted-foreground">{selectedCount} selected</span>
          </div>
        )}
        {session &&
          (recipients.length ? (
            <ul className="mt-3 space-y-3">
              {recipients.map((recipient) => (
                <li
                  key={recipient.contactId}
                  className="rounded-2xl border border-border bg-secondary/30 p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium">{recipient.name}</p>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        {handoffLabel(recipient.handoff)}
                      </p>
                      <p className="mt-1 text-[10px] text-muted-foreground">
                        {t("acknowledgementUnavailable")} ·{" "}
                        {new Date(recipient.updatedAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                    {recipient.handoff === "failed" && (
                      <span className="text-[10px] font-semibold text-destructive">
                        {t("retry")}
                      </span>
                    )}
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {recipient.phone && !demo ? (
                      <Button asChild size="sm" variant="secondary">
                        <a href={`tel:${recipient.phone}`}>
                          <Phone className="h-3.5 w-3.5" /> Call
                        </a>
                      </Button>
                    ) : (
                      <Button size="sm" variant="secondary" disabled>
                        <Phone className="h-3.5 w-3.5" /> Call
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => sms(recipient)}
                      disabled={!recipient.phone && !demo}
                    >
                      <MessageSquare className="h-3.5 w-3.5" /> SMS
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => void share(recipient)}>
                      <Share2 className="h-3.5 w-3.5" />{" "}
                      {demo || session.demo ? "Simulate" : "Share"}
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">
              No trusted contacts selected. Call 112 or copy and share emergency details.
            </p>
          ))}
      </Panel>

      <Panel>
        <Label htmlFor="emergency-message">Your emergency message (optional)</Label>
        <Textarea
          id="emergency-message"
          maxLength={1000}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          className="mt-2"
        />
        <div className="mt-3 flex items-center gap-3">
          <Checkbox
            id="include-location"
            checked={includeLocation}
            onCheckedChange={(checked) => setIncludeLocation(checked === true)}
          />
          <Label htmlFor="include-location">
            Include last available location in copied or shared details
          </Label>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Only a captured location with granted permission is included. You choose the receiving app
          and send the message yourself.
        </p>
      </Panel>
      <Panel>
        <h2 className="font-semibold">Cannot speak or make a call?</h2>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          Prepare an SMS with your emergency status and last available location. Your messaging app
          and mobile service are required; Saheli never claims it was sent.
        </p>
        {recipients
          .filter((recipient) => recipient.phone)
          .slice(0, 1)
          .map((recipient) => (
            <Button
              key={recipient.contactId}
              variant="secondary"
              className="mt-3 w-full"
              onClick={() => sms(recipient)}
            >
              <MessageSquare className="h-4 w-4" /> Prepare SMS for {recipient.name}
            </Button>
          ))}
        <Button asChild variant="ghost" className="mt-2 w-full">
          <Link to="/resources">
            <BookOpenCheck className="h-4 w-4" /> Offline instructions & helplines
          </Link>
        </Button>
      </Panel>

      <Panel>
        <h2 className="mb-3 flex items-center gap-2 font-semibold">
          <MapPin className="h-4 w-4 text-primary-glow" /> Device location
        </h2>
        <LocationStatus />
        {geo.coords && (
          <iframe
            title="Your captured location"
            className="mt-3 h-48 w-full rounded-2xl border border-border"
            src={osmEmbed(geo.coords.lat, geo.coords.lon, 0.004)}
          />
        )}
      </Panel>
      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle>{t("activationTitle")}</AlertDialogTitle>
            <AlertDialogDescription>{t("activationDescription")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground"
              onClick={() => setCountdown(settings.sosCountdown)}
            >
              {t("startCountdown")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
