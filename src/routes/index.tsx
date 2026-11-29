import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Siren, Route as RouteIcon, MessageCircleHeart, MapPin, Users, Megaphone, ChevronRight, Pencil, ShieldCheck } from "lucide-react";
import { headFor, Panel } from "@/components/app/AppShell";
import { useLocalStore, type Profile, type Journey, type Contact } from "@/lib/store";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => headFor("Home", "Your NIRBHAYA 360 safety dashboard: SOS, Journey Guardian, AI companion and nearby help."),
  component: Home,
});

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

function Home() {
  const [profile, setProfile] = useLocalStore<Profile>("profile", { name: "" });
  const [journey] = useLocalStore<Journey | null>("journey", null);
  const [contacts] = useLocalStore<Contact[]>("contacts", []);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const trusted = contacts.filter((c) => c.trusted).length;

  return (
    <div className="space-y-4">
      <header className="flex items-center gap-3 animate-rise">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-primary text-lg font-bold text-primary-foreground shadow-glow">
          {(profile.name || "N").charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm text-muted-foreground">{greeting()}</p>
          {editing ? (
            <form
              className="mt-1 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                setProfile({ name: draft.trim() });
                setEditing(false);
              }}
            >
              <Input autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Your name" aria-label="Your name" />
              <Button type="submit" size="sm">Save</Button>
            </form>
          ) : (
            <button className="flex items-center gap-2 text-xl font-bold" onClick={() => { setDraft(profile.name); setEditing(true); }}>
              <span className="truncate">{profile.name || "Add your name"}</span>
              <Pencil className="h-4 w-4 text-muted-foreground" />
            </button>
          )}
        </div>
      </header>

      <Link to="/sos" className="block rounded-3xl bg-gradient-sos p-5 text-destructive-foreground shadow-glow animate-rise">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest opacity-80">Emergency</p>
            <h2 className="mt-1 text-2xl font-extrabold">Smart SOS</h2>
            <p className="mt-1 text-sm opacity-90">Confirm, share location, alert your circle.</p>
          </div>
          <span className="grid h-16 w-16 place-items-center rounded-full bg-background/20 animate-pulse-ring">
            <Siren className="h-8 w-8" />
          </span>
        </div>
      </Link>

      <Link to="/journey" className="block">
        <Panel className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-accent text-primary-glow"><RouteIcon className="h-5 w-5" /></div>
          <div className="min-w-0 flex-1">
            <h3 className="font-semibold">Journey Guardian</h3>
            <p className="truncate text-sm text-muted-foreground">
              {journey?.status === "active" ? `Active: ${journey.from} → ${journey.to}` : "Plan a trip with timed check-ins"}
            </p>
          </div>
          {journey?.status === "active" && <span className="h-2.5 w-2.5 rounded-full bg-success" />}
          <ChevronRight className="h-5 w-5 text-muted-foreground" />
        </Panel>
      </Link>

      <div className="grid grid-cols-2 gap-3">
        <Tile to="/companion" icon={<MessageCircleHeart className="h-5 w-5" />} title="AI Companion" text="Hindi & English" />
        <Tile to="/help" icon={<MapPin className="h-5 w-5" />} title="Nearby Help" text="Hospitals, police" />
        <Tile to="/circle" icon={<Users className="h-5 w-5" />} title="Trusted Circle" text={`${trusted} trusted contact${trusted === 1 ? "" : "s"}`} />
        <Tile to="/community" icon={<Megaphone className="h-5 w-5" />} title="Community Map" text="Report issues" />
      </div>

      <Panel className="flex items-start gap-3">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-success" />
        <p className="text-sm text-muted-foreground">
          In danger? Call <a className="font-semibold text-foreground underline" href="tel:112">112</a> (emergency) or{" "}
          <a className="font-semibold text-foreground underline" href="tel:1091">1091</a> (women helpline, India). Alerts in this app are simulated.
        </p>
      </Panel>
    </div>
  );
}

function Tile({ to, icon, title, text }: { to: "/companion" | "/help" | "/circle" | "/community"; icon: React.ReactNode; title: string; text: string }) {
  return (
    <Link to={to} className="rounded-3xl border border-border bg-card p-4 transition-transform hover:-translate-y-0.5 animate-rise">
      <div className="grid h-10 w-10 place-items-center rounded-xl bg-accent text-primary-glow">{icon}</div>
      <h3 className="mt-3 font-semibold">{title}</h3>
      <p className="text-xs text-muted-foreground">{text}</p>
    </Link>
  );
}
