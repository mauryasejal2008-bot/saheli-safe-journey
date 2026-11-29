import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Siren, MapPin, CheckCircle2, Loader2, X, Phone } from "lucide-react";
import { headFor, PageHeader, Panel, SimBadge } from "@/components/app/AppShell";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useGeolocation, osmEmbed } from "@/lib/geo";
import { useLocalStore, type Contact } from "@/lib/store";

export const Route = createFileRoute("/sos")({
  head: () => headFor("Smart SOS", "User-activated emergency workflow with location sharing. Alerts are simulated."),
  component: Sos,
});

type Step = { label: string; done: boolean };

function Sos() {
  const [confirm, setConfirm] = useState(false);
  const [active, setActive] = useState(false);
  const [steps, setSteps] = useState<Step[]>([]);
  const [contacts] = useLocalStore<Contact[]>("contacts", []);
  const geo = useGeolocation();
  const recipients = contacts.filter((c) => c.trusted);

  useEffect(() => {
    if (!active) return;
    const labels = ["SOS activated on this device", geo.coords ? "Location captured" : "Location unavailable", ...recipients.map((r) => `Simulated alert prepared for ${r.name}`), "Simulation complete — no real message was sent"];
    setSteps(labels.map((label) => ({ label, done: false })));
    const timers = labels.map((_, i) => setTimeout(() => setSteps((s) => s.map((x, j) => (j <= i ? { ...x, done: true } : x))), 700 * (i + 1)));
    return () => timers.forEach(clearTimeout);
  }, [active]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="space-y-4">
      <PageHeader title="Smart SOS" subtitle="Activates only when you confirm." icon={<Siren className="h-5 w-5" />} />
      {!active ? (
        <Panel className="flex flex-col items-center py-8 text-center">
          <button onClick={() => { geo.request(); setConfirm(true); }} className="grid h-40 w-40 place-items-center rounded-full bg-gradient-sos text-destructive-foreground shadow-glow animate-pulse-ring" aria-label="Activate SOS">
            <span className="text-3xl font-extrabold tracking-widest">SOS</span>
          </button>
          <p className="mt-6 text-sm text-muted-foreground">Tap to start. You'll be asked to confirm.</p>
          <p className="mt-2 text-xs text-muted-foreground">{recipients.length} trusted recipient{recipients.length === 1 ? "" : "s"} selected · <Link to="/circle" className="text-primary underline">Manage</Link></p>
        </Panel>
      ) : (
        <Panel>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Alert status</h2>
            <SimBadge />
          </div>
          <ul className="space-y-2">
            {steps.map((s) => (
              <li key={s.label} className="flex items-center gap-2 text-sm">
                {s.done ? <CheckCircle2 className="h-4 w-4 text-success" /> : <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
                {s.label}
              </li>
            ))}
          </ul>
          <p className="mt-3 rounded-xl bg-warning/10 p-3 text-xs text-warning">This is a prototype. No SMS, call or notification has been sent. Please call 112 for real help.</p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Button asChild variant="destructive"><a href="tel:112"><Phone className="h-4 w-4" /> Call 112</a></Button>
            <Button variant="secondary" onClick={() => setActive(false)}><X className="h-4 w-4" /> End SOS</Button>
          </div>
        </Panel>
      )}

      <Panel>
        <h2 className="mb-2 flex items-center gap-2 font-semibold"><MapPin className="h-4 w-4 text-primary-glow" /> Current location</h2>
        {geo.coords ? (
          <>
            <p className="text-sm text-muted-foreground">{geo.coords.lat.toFixed(5)}, {geo.coords.lon.toFixed(5)} (±{Math.round(geo.coords.accuracy)} m)</p>
            <iframe title="Your location" className="mt-3 h-48 w-full rounded-2xl border-0" src={osmEmbed(geo.coords.lat, geo.coords.lon, 0.004)} />
          </>
        ) : (
          <div className="text-sm text-muted-foreground">
            <p>{geo.error ?? (geo.loading ? "Getting location…" : "Location not shared yet.")}</p>
            <Button className="mt-3" size="sm" variant="secondary" onClick={geo.request} disabled={geo.loading}>Share my location</Button>
          </div>
        )}
      </Panel>

      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Activate SOS?</AlertDialogTitle>
            <AlertDialogDescription>This starts a simulated alert to {recipients.length} trusted contact(s) with your location. In a real emergency, call 112.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => setActive(true)}>Yes, activate</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
