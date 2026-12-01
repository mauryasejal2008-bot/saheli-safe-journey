import { createFileRoute, Link } from "@tanstack/react-router";
import { Siren, Route as RouteIcon, MessageCircleHeart, MapPin, Users, Megaphone, ChevronRight, ShieldCheck, ArrowUpRight, Clock3, Sparkles, Phone, Navigation, CheckCircle2 } from "lucide-react";
import { headFor } from "@/components/app/AppShell";
import { useLocalStore, type Profile, type Journey, type Contact } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => headFor("Home", "Your NIRBHAYA 360 safety dashboard: SOS, Journey Guardian, AI companion and nearby help."),
  component: Home,
});

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

function Home() {
  const [profile] = useLocalStore<Profile>("profile", { name: "" });
  const [journey] = useLocalStore<Journey | null>("journey", null);
  const [contacts] = useLocalStore<Contact[]>("contacts", []);
  const trusted = contacts.filter((contact) => contact.trusted).length;
  const journeyActive = journey?.status === "active";

  return (
    <div className="space-y-5">
      <section className="animate-rise">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>{greeting()}{profile.name ? `, ${profile.name}` : ""}</span>
          <span className="h-1 w-1 rounded-full bg-primary-glow" />
          <span className="text-xs">Your safety hub</span>
        </div>
        <h1 className="mt-2 text-[1.75rem] font-extrabold leading-tight tracking-[-0.035em]">Prepared for every journey.</h1>
        <div className="mt-3 flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-success/20 bg-success/10 px-2.5 py-1 text-[11px] font-medium text-success">
            <ShieldCheck className="h-3.5 w-3.5" /> Safety tools ready
          </span>
          <Link to="/circle" className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-[11px] text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground">
            <Users className="h-3.5 w-3.5" /> {trusted} trusted {trusted === 1 ? "contact" : "contacts"}
          </Link>
        </div>
      </section>

      <Link to="/sos" aria-label="Open Smart SOS emergency assistance" className="dashboard-card group relative block overflow-hidden rounded-[1.75rem] bg-gradient-sos p-5 text-destructive-foreground shadow-sos animate-rise [animation-delay:60ms]">
        <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full border border-destructive-foreground/10" />
        <div className="pointer-events-none absolute -right-4 -top-10 h-36 w-36 rounded-full border border-destructive-foreground/10" />
        <div className="relative flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-destructive-foreground/80">Emergency assistance</span>
              <span className="rounded-full bg-destructive-foreground/10 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide">Simulated alerts</span>
            </div>
            <h2 className="mt-3 text-[1.75rem] font-extrabold tracking-tight">Smart SOS</h2>
            <p className="mt-1 max-w-[15rem] text-sm leading-relaxed text-destructive-foreground/85">Share your location and coordinate with your trusted circle.</p>
          </div>
          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-destructive-foreground/12 animate-pulse-ring">
            <Siren className="h-7 w-7" />
          </span>
        </div>
        <div className="relative mt-5 flex items-center justify-between border-t border-destructive-foreground/15 pt-3">
          <span className="text-xs font-semibold">Open emergency controls</span>
          <span className="grid h-8 w-8 place-items-center rounded-full bg-destructive-foreground text-destructive transition-transform group-hover:translate-x-0.5 group-active:scale-95">
            <ChevronRight className="h-4 w-4" />
          </span>
        </div>
      </Link>

      <Link to="/journey" className="dashboard-card group block rounded-[1.75rem] border border-primary/20 bg-gradient-journey p-5 shadow-card animate-rise [animation-delay:110ms]">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-primary/15 text-primary-glow">
              <RouteIcon className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Travel check-ins</p>
              <h2 className="mt-0.5 whitespace-nowrap text-base font-bold">Journey Guardian</h2>
            </div>
          </div>
          <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${journeyActive ? "bg-success/10 text-success" : "bg-secondary text-muted-foreground"}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${journeyActive ? "bg-success animate-status-pulse" : "bg-muted-foreground"}`} />
            {journeyActive ? "Active" : "Ready"}
          </span>
        </div>

        {journeyActive ? (
          <div className="mt-4 rounded-2xl border border-border/70 bg-background/35 p-3.5">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <span className="min-w-0 flex-1 truncate">{journey.from}</span>
              <Navigation className="h-3.5 w-3.5 shrink-0 text-primary-glow" />
              <span className="min-w-0 flex-1 truncate text-right">{journey.to}</span>
            </div>
            <div className="mt-2.5 flex items-center justify-between text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5"><Clock3 className="h-3.5 w-3.5" /> Arrival {journey.eta}</span>
              <span className="inline-flex items-center gap-1 text-primary-glow">View check-in <ChevronRight className="h-3.5 w-3.5" /></span>
            </div>
          </div>
        ) : (
          <div className="mt-4 flex items-end justify-between gap-3">
            <p className="max-w-[15rem] text-sm leading-relaxed text-muted-foreground">Set your route, arrival time and regular safety check-ins.</p>
            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-primary-glow">Plan journey <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></span>
          </div>
        )}
      </Link>

      <Link to="/companion" className="dashboard-card group block rounded-[1.75rem] border border-border bg-card p-5 shadow-card animate-rise [animation-delay:160ms]">
        <div className="flex items-start gap-3.5">
          <span className="relative grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-accent text-primary-glow">
            <MessageCircleHeart className="h-6 w-6" />
            <Sparkles className="absolute -right-1 -top-1 h-4 w-4 rounded-full bg-card text-primary-glow" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary-glow">AI Safety Companion</p>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </div>
            <h2 className="mt-1.5 text-lg font-bold">A calm voice, whenever you need it.</h2>
            <p className="mt-1 text-sm text-muted-foreground">Practical guidance in Hindi and English.</p>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-2 rounded-2xl bg-secondary/70 px-3.5 py-3 text-xs text-secondary-foreground">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary-glow" />
          <span className="truncate">“Tips for travelling alone at night”</span>
        </div>
      </Link>

      <section aria-label="Safety resources" className="grid grid-cols-2 gap-3">
        <ResourceCard
          to="/help"
          icon={<MapPin className="h-5 w-5" />}
          eyebrow="Around you"
          title="Nearby Help"
          text="Find hospitals & police"
          delay="210ms"
        />
        <ResourceCard
          to="/community"
          icon={<Megaphone className="h-5 w-5" />}
          eyebrow="Your community"
          title="Community Safety"
          text="Report local issues"
          delay="250ms"
        />
      </section>

      <Link to="/circle" className="dashboard-card group flex items-center gap-3 rounded-3xl border border-border bg-card/70 p-4 animate-rise [animation-delay:290ms]">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-accent text-primary-glow"><Users className="h-5 w-5" /></span>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold">Your Trusted Circle</h2>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">{trusted ? `${trusted} ${trusted === 1 ? "person is" : "people are"} ready to be notified` : "Add the people you trust most"}</p>
        </div>
        {trusted > 0 && <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />}
        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
      </Link>

      <section className="rounded-3xl border border-border/70 bg-secondary/35 p-4 animate-rise [animation-delay:330ms]" aria-label="Emergency helplines">
        <div className="flex items-start gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-success/10 text-success"><Phone className="h-4 w-4" /></span>
          <div className="min-w-0">
            <p className="text-xs font-semibold">In immediate danger?</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">Call <a className="font-bold text-foreground underline underline-offset-2" href="tel:112">112</a> or Women Helpline <a className="font-bold text-foreground underline underline-offset-2" href="tel:1091">1091</a>. In-app alerts are simulated.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

function ResourceCard({ to, icon, eyebrow, title, text, delay }: { to: "/help" | "/community"; icon: React.ReactNode; eyebrow: string; title: string; text: string; delay: string }) {
  return (
    <Link to={to} style={{ animationDelay: delay }} className="dashboard-card group relative min-h-40 overflow-hidden rounded-[1.75rem] border border-border bg-card p-4 shadow-card animate-rise">
      <div className="flex items-start justify-between">
        <span className="grid h-10 w-10 place-items-center rounded-2xl bg-accent text-primary-glow">{icon}</span>
        <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </div>
      <p className="mt-4 text-[9px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{eyebrow}</p>
      <h2 className="mt-1 text-[15px] font-bold leading-tight">{title}</h2>
      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{text}</p>
    </Link>
  );
}
