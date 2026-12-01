import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Siren, MapPin, X, Phone, Copy, Share2, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { headFor, PageHeader, Panel } from "@/components/app/AppShell";
import { LocationStatus } from "@/components/app/LocationStatus";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useGeolocation, osmEmbed } from "@/lib/geo";
import { useLocalStore, type Contact } from "@/lib/store";

export const Route = createFileRoute("/sos")({
  head: () => headFor("Smart SOS", "User-activated emergency controls with real device location, calling and sharing."),
  component: Sos,
});

type EmergencySession = { startedAt: number };

function Sos() {
  const [confirm, setConfirm] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [session, setSession] = useLocalStore<EmergencySession | null>("sosSession", null);
  const [contacts] = useLocalStore<Contact[]>("contacts", []);
  const geo = useGeolocation();
  const recipients = contacts.filter((contact) => contact.trusted);

  useEffect(() => {
    if (countdown === null) return;
    if (countdown === 0) {
      setSession({ startedAt: Date.now() });
      setCountdown(null);
      void geo.request();
      return;
    }
    const timer = setTimeout(() => setCountdown((value) => value === null ? null : value - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  const details = () => {
    const location = geo.coords;
    return `Saheli emergency session started ${new Date(session?.startedAt ?? Date.now()).toLocaleString()}.\n${location ? `Location captured ${new Date(location.timestamp).toLocaleString()} (±${Math.round(location.accuracy)}m): https://www.openstreetmap.org/?mlat=${location.lat}&mlon=${location.lon}` : "Location unavailable."}`;
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(details()); toast.success("Emergency details copied"); }
    catch { toast.error("Copy is unavailable in this browser"); }
  };
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: "Saheli emergency details", text: details() });
      else await copy();
    } catch { /* User cancelled the system share sheet. */ }
  };

  return (
    <div className="space-y-4">
      <PageHeader title="Smart SOS" subtitle="Fast access to real calling, location and sharing tools." icon={<Siren className="h-5 w-5" />} />
      {!session ? (
        <Panel className="flex flex-col items-center py-7 text-center">
          <button onClick={() => setConfirm(true)} className="grid h-36 w-36 place-items-center rounded-full bg-gradient-sos text-destructive-foreground shadow-sos animate-pulse-ring" aria-label="Activate SOS">
            <span className="text-3xl font-extrabold tracking-widest">SOS</span>
          </button>
          <p className="mt-5 text-sm font-medium">Confirmation + 5-second cancel window</p>
          <p className="mt-2 max-w-xs text-xs leading-relaxed text-muted-foreground">Starting SOS does not call or message anyone automatically. Use the real actions below.</p>
          <Button asChild variant="destructive" className="mt-5 min-h-11"><a href="tel:112"><Phone className="h-4 w-4" /> Call 112 now</a></Button>
        </Panel>
      ) : (
        <Panel className="border-destructive/40 bg-destructive/5">
          <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-destructive/15 text-destructive"><ShieldAlert className="h-6 w-6" /></span><div><h2 className="font-semibold text-destructive">Emergency session active</h2><p className="text-xs text-muted-foreground">Started {new Date(session.startedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} · saved on this device</p></div></div>
          <p className="mt-4 rounded-xl bg-warning/10 p-3 text-xs leading-relaxed text-warning">No SMS, call or contact alert has been sent. Call 112 or share details manually.</p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Button asChild variant="destructive" className="min-h-12"><a href="tel:112"><Phone className="h-5 w-5" /> Call 112</a></Button>
            <Button variant="secondary" className="min-h-12" onClick={() => { setSession(null); toast.info("Emergency session ended"); }}><X className="h-4 w-4" /> End session</Button>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Button variant="secondary" onClick={() => void copy()}><Copy className="h-4 w-4" /> Copy details</Button>
            <Button variant="secondary" onClick={() => void share()}><Share2 className="h-4 w-4" /> Share details</Button>
          </div>
        </Panel>
      )}

      {countdown !== null && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-background/95 p-6 backdrop-blur-xl" role="alertdialog" aria-modal="true" aria-label="SOS countdown">
          <div className="w-full max-w-sm text-center"><p className="text-sm font-semibold uppercase tracking-widest text-destructive">SOS starts in</p><p className="mt-3 text-8xl font-extrabold tabular-nums">{countdown}</p><p className="mt-3 text-sm text-muted-foreground">Location will be requested when the countdown ends.</p><Button size="lg" variant="secondary" className="mt-8 min-h-12 w-full" onClick={() => setCountdown(null)}>Cancel SOS</Button></div>
        </div>
      )}

      <Panel>
        <h2 className="mb-3 flex items-center gap-2 font-semibold"><MapPin className="h-4 w-4 text-primary-glow" /> Device location</h2>
        <LocationStatus />
        {geo.coords && <iframe title="Your captured location" className="mt-3 h-48 w-full rounded-2xl border border-border" src={osmEmbed(geo.coords.lat, geo.coords.lon, 0.004)} />}
      </Panel>

      <Panel>
        <div className="flex items-center justify-between gap-3"><h2 className="font-semibold">Trusted contact shortcuts</h2><Link to="/circle" className="text-xs text-primary-glow underline">Manage</Link></div>
        {recipients.length ? <ul className="mt-3 space-y-2">{recipients.map((contact) => <li key={contact.id} className="flex items-center gap-3 rounded-xl bg-secondary/40 p-3"><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{contact.name}{contact.primary ? " · Primary" : ""}</p><p className="text-xs text-muted-foreground">{contact.phone || "No phone number"}</p></div>{contact.phone ? <Button asChild size="sm" variant="secondary"><a href={`tel:${contact.phone}`}><Phone className="h-3.5 w-3.5" /> Call</a></Button> : <span className="text-[10px] text-muted-foreground">DEMO CONTACT</span>}</li>)}</ul> : <p className="mt-2 text-sm text-muted-foreground">No trusted contacts selected.</p>}
      </Panel>

      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader><AlertDialogTitle>Start an emergency session?</AlertDialogTitle><AlertDialogDescription>A 5-second countdown begins next. You can cancel it. No contact is alerted automatically; call 112 for real emergency help.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Go back</AlertDialogCancel><AlertDialogAction className="bg-destructive text-destructive-foreground" onClick={() => setCountdown(5)}>Start countdown</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
