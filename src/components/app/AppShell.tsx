import { Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import {
  Home,
  Siren,
  Route as RouteIcon,
  MessageCircleHeart,
  MapPin,
  ShieldCheck,
  UserRound,
  ChevronRight,
  Settings as SettingsIcon,
  FlaskConical,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  DEFAULT_SETTINGS,
  isDemoSession,
  useLocalStore,
  type Profile,
  type Settings,
} from "@/lib/store";
import { useI18n, type TranslationKey } from "@/lib/i18n";
import { NetworkStatus } from "@/components/app/NetworkStatus";
import { JourneyMonitoring } from "./JourneyMonitoring";
import { LanguageOnboarding } from "@/components/app/LanguageOnboarding";

const NAV = [
  { to: "/", label: "navHome", icon: Home },
  { to: "/journey", label: "navJourney", icon: RouteIcon },
  { to: "/sos", label: "navSOS", icon: Siren },
  { to: "/companion", label: "navCompanion", icon: MessageCircleHeart },
  { to: "/help", label: "navHelp", icon: MapPin },
] as const satisfies readonly { to: string; label: TranslationKey; icon: typeof Home }[];

export function AppShell({ children }: { children: ReactNode }) {
  const [settings] = useLocalStore<Settings>("settings", DEFAULT_SETTINGS);
  const { t, locale } = useI18n();
  useEffect(() => {
    document.documentElement.dataset["theme"] = settings.theme;
  }, [settings.theme]);
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = settings.language === "ur" ? "rtl" : "ltr";
  }, [locale, settings.language]);
  return (
    <div className="app-surface mx-auto flex min-h-screen max-w-md flex-col bg-background md:max-w-2xl lg:max-w-4xl">
      <TopHeader />
      <LanguageOnboarding />
      <main className="flex-1 px-5 pb-32 pt-6 md:px-8">
        <JourneyMonitoring>{children}</JourneyMonitoring>
      </main>
      <nav
        aria-label="Main navigation"
        className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-md border-t border-border bg-card/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 shadow-nav backdrop-blur-xl md:max-w-xl"
      >
        <ul className="grid grid-cols-5 items-end">
          {NAV.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <Link
                to={to}
                activeOptions={{ exact: to === "/" }}
                aria-label={label === "navSOS" ? t("openEmergency") : t(label)}
                className="group flex min-h-12 flex-col items-center gap-1.5 rounded-2xl px-1 text-[10px] font-medium text-muted-foreground transition-colors data-[status=active]:text-primary-glow"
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
                <span>{t(label)}</span>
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
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [demo, setDemo] = useState(false);
  useEffect(() => {
    setDemo(isDemoSession());
  }, []);
  const saveProfile = (event: FormEvent) => {
    event.preventDefault();
    setProfile((previous) => ({ ...previous, name: draft.trim(), onboardingComplete: true }));
    setOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-xl">
      <div className="flex h-[4.75rem] items-center justify-between gap-3 px-5 md:px-8">
        <Link
          to="/"
          className="flex min-w-0 items-center gap-3"
          aria-label="Saheli Safe Journey home"
        >
          <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-gradient-primary text-primary-foreground shadow-glow">
            <ShieldCheck className="h-5 w-5" strokeWidth={2.4} />
            <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-background bg-success" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[16px] font-extrabold tracking-[0.12em]">
              SAHELI
            </span>
            <span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Safe Journey
            </span>
          </span>
        </Link>
        {demo && (
          <span className="hidden items-center gap-1 rounded-full bg-warning/10 px-2 py-1 text-[9px] font-bold text-warning min-[380px]:inline-flex">
            <FlaskConical className="h-3 w-3" /> DEMO MODE
          </span>
        )}
        <div className="flex shrink-0 items-center gap-2">
          <NetworkStatus />
          <Link
            to="/settings"
            className="grid h-10 w-10 place-items-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
            aria-label="Settings and privacy"
          >
            <SettingsIcon className="h-4 w-4" />
          </Link>
          <Dialog
            open={open}
            onOpenChange={(next) => {
              setOpen(next);
              if (next) setDraft(profile.name);
            }}
          >
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                className="group flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-border bg-card p-1.5 transition-colors hover:border-primary/40"
                aria-label="Edit your profile"
              >
                <span className="grid h-8 w-8 place-items-center rounded-full bg-accent text-xs font-bold text-primary-glow">
                  {profile.name ? (
                    profile.name.charAt(0).toUpperCase()
                  ) : (
                    <UserRound className="h-4 w-4" />
                  )}
                </span>
                <span className="hidden max-w-16 truncate text-xs font-semibold min-[480px]:block">
                  {profile.name || t("profile")}
                </span>
              </Button>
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
                  <Input
                    id="profile-name"
                    autoFocus
                    maxLength={80}
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    placeholder="How should we greet you?"
                  />
                </div>
                <Button type="submit" className="w-full bg-gradient-primary">
                  Save profile
                </Button>
              </form>
              <Link
                to="/circle"
                onClick={() => setOpen(false)}
                className="flex items-center justify-between rounded-2xl border border-border bg-secondary/50 p-3 text-sm font-medium"
              >
                Manage Trusted Circle
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </Link>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </header>
  );
}

export function PageHeader({
  title,
  subtitle,
  icon,
}: {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
}) {
  return (
    <header className="mb-5 flex items-start gap-3 animate-rise">
      {icon && (
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-accent text-primary-glow">
          {icon}
        </div>
      )}
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {subtitle && (
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{subtitle}</p>
        )}
      </div>
    </header>
  );
}

export function SimBadge({ children = "DEMO MODE" }: { children?: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-warning/40 bg-warning/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-warning">
      {children}
    </span>
  );
}

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section
      className={`rounded-3xl border border-border bg-card p-4 shadow-card animate-rise ${className}`}
    >
      {children}
    </section>
  );
}

export function headFor(title: string, description: string) {
  const fullTitle = `${title} · Saheli – Safe Journey`;
  return {
    meta: [
      { title: fullTitle },
      { name: "description", content: description },
      { property: "og:title", content: fullTitle },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  };
}
