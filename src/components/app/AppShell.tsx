import { Link } from "@tanstack/react-router";
import { useState, type FormEvent, type ReactNode } from "react";
import { Home, Siren, Route as RouteIcon, MessageCircleHeart, MapPin, ShieldCheck, UserRound, ChevronRight } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useLocalStore, type Profile } from "@/lib/store";

const NAV = [
  { to: "/", label: "Home", icon: Home },
  { to: "/journey", label: "Journey", icon: RouteIcon },
  { to: "/sos", label: "SOS", icon: Siren },
  { to: "/companion", label: "Companion", icon: MessageCircleHeart },
  { to: "/help", label: "Help", icon: MapPin },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="app-surface mx-auto flex min-h-screen max-w-md flex-col bg-background">
      <TopHeader />
      <main className="flex-1 px-5 pb-32 pt-6">{children}</main>
      <nav aria-label="Main navigation" className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-md border-t border-border bg-card/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 shadow-nav backdrop-blur-xl">
        <ul className="grid grid-cols-5 items-end">
          {NAV.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <Link
                to={to}
                activeOptions={{ exact: to === "/" }}
                aria-label={label === "SOS" ? "Open Smart SOS" : label}
                className="group flex flex-col items-center gap-1.5 rounded-2xl px-1 text-[10px] font-medium text-muted-foreground transition-colors data-[status=active]:text-primary-glow"
              >
                {to === "/sos" ? (
                  <span className="-mt-8 grid h-14 w-14 place-items-center rounded-full border-4 border-background bg-gradient-sos text-destructive-foreground shadow-sos transition-transform group-active:scale-95">
                    <Icon className="h-6 w-6" />
                  </span>
                ) : (
                  <span className="grid h-8 w-12 place-items-center rounded-full transition-colors group-data-[status=active]:bg-accent">
                    <Icon className="h-5 w-5 transition-transform group-active:scale-90" />
                  </span>
                )}
                <span>{label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

function TopHeader() {
  const [profile, setProfile] = useLocalStore<Profile>("profile", { name: "" });
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");

  const saveProfile = (event: FormEvent) => {
    event.preventDefault();
    setProfile({ name: draft.trim() });
    setOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-xl">
      <div className="flex h-[4.75rem] items-center justify-between gap-4 px-5">
        <Link to="/" className="flex min-w-0 items-center gap-3" aria-label="NIRBHAYA 360 home">
          <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-gradient-primary text-primary-foreground shadow-glow">
            <ShieldCheck className="h-5 w-5" strokeWidth={2.4} />
            <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-background bg-success" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[15px] font-extrabold tracking-[0.08em]">NIRBHAYA <span className="text-primary-glow">360</span></span>
            <span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">Safety, together</span>
          </span>
        </Link>

        <Dialog open={open} onOpenChange={(next) => { setOpen(next); if (next) setDraft(profile.name); }}>
          <DialogTrigger asChild>
            <button className="group flex shrink-0 items-center gap-2 rounded-full border border-border bg-card p-1.5 pr-2.5 transition-colors hover:border-primary/40" aria-label="Edit your profile">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-accent text-xs font-bold text-primary-glow">
                {profile.name ? profile.name.charAt(0).toUpperCase() : <UserRound className="h-4 w-4" />}
              </span>
              <span className="max-w-16 truncate text-xs font-semibold">{profile.name || "Profile"}</span>
            </button>
          </DialogTrigger>
          <DialogContent className="max-w-[calc(100%-2rem)] rounded-3xl border-border bg-card">
            <DialogHeader>
              <div className="mb-2 grid h-12 w-12 place-items-center rounded-2xl bg-accent text-primary-glow">
                <UserRound className="h-6 w-6" />
              </div>
              <DialogTitle>Your profile</DialogTitle>
              <DialogDescription>Your name is saved only on this device.</DialogDescription>
            </DialogHeader>
            <form onSubmit={saveProfile} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="profile-name">Display name</Label>
                <Input id="profile-name" autoFocus value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="How should we greet you?" />
              </div>
              <Button type="submit" className="w-full bg-gradient-primary">Save profile</Button>
            </form>
            <Link to="/circle" onClick={() => setOpen(false)} className="flex items-center justify-between rounded-2xl border border-border bg-secondary/50 p-3 text-sm font-medium transition-colors hover:border-primary/40">
              Manage Trusted Circle
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </Link>
          </DialogContent>
        </Dialog>
      </div>
    </header>
  );
}

export function PageHeader({ title, subtitle, icon }: { title: string; subtitle?: string; icon?: ReactNode }) {
  return (
    <header className="mb-5 flex items-start gap-3 animate-rise">
      {icon && <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-accent text-primary-glow">{icon}</div>}
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{subtitle}</p>}
      </div>
    </header>
  );
}

export function SimBadge({ children = "Simulated" }: { children?: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-warning/40 bg-warning/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-warning">
      {children}
    </span>
  );
}

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-3xl border border-border bg-card p-4 shadow-card animate-rise ${className}`}>{children}</section>;
}

export function headFor(title: string, description: string) {
  const t = `${title} · NIRBHAYA 360`;
  return {
    meta: [
      { title: t },
      { name: "description", content: description },
      { property: "og:title", content: t },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  };
}
