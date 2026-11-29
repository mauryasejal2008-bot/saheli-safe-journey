import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Route as RouteIcon, CheckCircle2, AlarmClock, Flag } from "lucide-react";
import { toast } from "sonner";
import { headFor, PageHeader, Panel, SimBadge } from "@/components/app/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useLocalStore, type Contact, type Journey } from "@/lib/store";

export const Route = createFileRoute("/journey")({
  head: () => headFor("Journey Guardian", "Plan your trip, set an arrival time and check in on the way."),
  component: JourneyPage,
});

function JourneyPage() {
  const [journey, setJourney] = useLocalStore<Journey | null>("journey", null);
  const [contacts] = useLocalStore<Contact[]>("contacts", []);
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="space-y-4">
      <PageHeader title="Journey Guardian" subtitle="Timed check-ins while you travel." icon={<RouteIcon className="h-5 w-5" />} />
      {journey?.status === "active" ? (
        <ActiveJourney journey={journey} now={now} contacts={contacts} setJourney={setJourney} />
      ) : (
        <PlanForm contacts={contacts} onStart={setJourney} lastArrived={journey?.status === "arrived" ? journey : null} />
      )}
    </div>
  );
}

function PlanForm({ contacts, onStart, lastArrived }: { contacts: Contact[]; onStart: (j: Journey) => void; lastArrived: Journey | null }) {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [eta, setEta] = useState("");
  const [every, setEvery] = useState(10);
  const [ids, setIds] = useState<string[]>(() => contacts.filter((c) => c.trusted).map((c) => c.id));
  useEffect(() => setIds(contacts.filter((c) => c.trusted).map((c) => c.id)), [contacts]);

  return (
    <>
      {lastArrived && <Panel className="flex items-center gap-2 text-sm"><Flag className="h-4 w-4 text-success" /> Last trip to {lastArrived.to} ended safely.</Panel>}
      <Panel>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            const t = Date.now();
            onStart({ from, to, eta, checkInEvery: every, notifyIds: ids, startedAt: t, lastCheckIn: t, status: "active" });
            toast.success("Journey started");
          }}
        >
          <div className="space-y-1.5"><Label htmlFor="from">Starting location</Label><Input id="from" required value={from} onChange={(e) => setFrom(e.target.value)} placeholder="e.g. Office, Connaught Place" /></div>
          <div className="space-y-1.5"><Label htmlFor="to">Destination</Label><Input id="to" required value={to} onChange={(e) => setTo(e.target.value)} placeholder="e.g. Home" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label htmlFor="eta">Expected arrival</Label><Input id="eta" type="time" required value={eta} onChange={(e) => setEta(e.target.value)} /></div>
            <div className="space-y-1.5"><Label htmlFor="every">Check in every (min)</Label><Input id="every" type="number" min={1} max={120} value={every} onChange={(e) => setEvery(Math.max(1, Number(e.target.value) || 1))} /></div>
          </div>
          <div>
            <div className="mb-2 flex items-center justify-between"><Label>Notify if I miss a check-in</Label><SimBadge /></div>
            {contacts.length === 0 ? (
              <p className="text-sm text-muted-foreground">No contacts yet. <Link to="/circle" className="text-primary underline">Add to your Trusted Circle</Link></p>
            ) : (
              <ul className="space-y-2">
                {contacts.map((c) => (
                  <li key={c.id} className="flex items-center gap-2">
                    <Checkbox id={"n" + c.id} checked={ids.includes(c.id)} onCheckedChange={(v) => setIds((p) => (v ? [...p, c.id] : p.filter((x) => x !== c.id)))} />
                    <label htmlFor={"n" + c.id} className="text-sm">{c.name} <span className="text-muted-foreground">· {c.relation}</span></label>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <Button type="submit" className="w-full bg-gradient-primary">Start journey</Button>
        </form>
      </Panel>
    </>
  );
}

function ActiveJourney({ journey, now, contacts, setJourney }: { journey: Journey; now: number; contacts: Contact[]; setJourney: (j: Journey) => void }) {
  const due = journey.lastCheckIn + journey.checkInEvery * 60000;
  const remaining = due - now;
  const missed = remaining < 0;
  const notify = contacts.filter((c) => journey.notifyIds.includes(c.id));
  const mm = Math.floor(Math.abs(remaining) / 60000);
  const ss = Math.floor((Math.abs(remaining) % 60000) / 1000).toString().padStart(2, "0");

  useEffect(() => {
    if (missed) toast.warning("Missed check-in", { id: "missed", description: "Tap “I'm safe” to check in." });
  }, [missed]);

  return (
    <>
      <Panel>
        <p className="text-xs uppercase tracking-widest text-muted-foreground">Active journey</p>
        <h2 className="mt-1 text-lg font-bold">{journey.from} → {journey.to}</h2>
        <p className="text-sm text-muted-foreground">Expected arrival {journey.eta}</p>
        <div className={`mt-4 rounded-2xl p-4 text-center ${missed ? "bg-destructive/15" : "bg-accent"}`}>
          <p className="text-xs text-muted-foreground">{missed ? "Check-in overdue by" : "Next check-in in"}</p>
          <p className={`text-4xl font-extrabold tabular-nums ${missed ? "text-destructive" : ""}`}>{mm}:{ss}</p>
        </div>
        {missed && (
          <div className="mt-3 rounded-xl bg-warning/10 p-3 text-xs text-warning">
            <AlarmClock className="mr-1 inline h-3.5 w-3.5" /> Reminder: you missed a check-in.{" "}
            {notify.length ? `In the full app, ${notify.map((c) => c.name).join(", ")} would be notified. (Simulated — nothing was sent.)` : "No contacts selected to notify."}
          </div>
        )}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button onClick={() => { setJourney({ ...journey, lastCheckIn: Date.now() }); toast.success("Checked in — stay safe"); }}><CheckCircle2 className="h-4 w-4" /> I'm safe</Button>
          <Button variant="secondary" onClick={() => { setJourney({ ...journey, status: "arrived" }); toast.success("Arrived safely"); }}><Flag className="h-4 w-4" /> I've arrived</Button>
        </div>
      </Panel>
      <Panel className="text-sm text-muted-foreground">Reminders work while this app is open. Can't check in? <Link to="/sos" className="text-primary underline">Open SOS</Link>.</Panel>
    </>
  );
}
