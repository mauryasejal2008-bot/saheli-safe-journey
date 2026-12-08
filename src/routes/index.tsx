import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Siren,
  Route as RouteIcon,
  MessageCircleHeart,
  MapPin,
  Users,
  Megaphone,
  ChevronRight,
  ShieldCheck,
  ArrowUpRight,
  Clock3,
  Sparkles,
  Phone,
  Navigation,
  Bell,
  Lightbulb,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import { headFor } from "@/components/app/AppShell";
import { LocationStatus } from "@/components/app/LocationStatus";
import { QuickCheckIn } from "@/components/app/QuickCheckIn";
import { Button } from "@/components/ui/button";
import {
  DEFAULT_SETTINGS,
  useLocalStore,
  type Profile,
  type Journey,
  type Contact,
  type Settings,
} from "@/lib/store";
import {
  checkInJourney,
  formatCountdown,
  formatTime,
  isJourneyOverdue,
  journeyDeadline,
} from "@/lib/journey";
import { notificationPermission, requestReminderPermission } from "@/lib/reminders";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/")({
  head: () =>
    headFor(
      "Home",
      "Saheli safety dashboard with persistent Journey Guardian, SOS, location, trusted contacts and nearby help.",
    ),
  component: Home,
});

const TIPS = {
  en: [
    ["Travel preparation", "Charge your phone and share your expected arrival before leaving."],
    ["Night travel", "Choose familiar, well-lit waiting areas and keep your belongings close."],
    [
      "Cab safety",
      "Check the driver, vehicle and registration against your booking before entering.",
    ],
    ["Digital privacy", "Share live location only with people you trust and for a defined time."],
    ["Hostel commute", "Agree on a check-in time with a friend for late returns."],
  ],
  hi: [
    ["यात्रा की तैयारी", "निकलने से पहले फोन चार्ज करें और आने का समय किसी भरोसेमंद को बताएं।"],
    ["रात की यात्रा", "परिचित, रोशनी वाली जगह पर इंतज़ार करें और अपना सामान पास रखें।"],
    ["कैब सुरक्षा", "बैठने से पहले ड्राइवर, गाड़ी और नंबर प्लेट बुकिंग से मिलाएं।"],
    ["डिजिटल निजता", "लोकेशन केवल भरोसेमंद लोगों के साथ और तय समय के लिए साझा करें।"],
  ],
};

function greeting() {
  const hour = new Date().getHours();
  return hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
}

function Home() {
  const [profile] = useLocalStore<Profile>("profile", { name: "" });
  const [journey, setJourney] = useLocalStore<Journey | null>("journey", null);
  const [contacts] = useLocalStore<Contact[]>("contacts", []);
  const [settings, setSettings] = useLocalStore<Settings>("settings", DEFAULT_SETTINGS);
  const { t } = useI18n();
  const [now, setNow] = useState(Date.now());
  const [permission, setPermission] = useState("default");
  const [tip, setTip] = useState(0);
  const trusted = contacts.filter((contact) => contact.trusted).length;
  const active = journey?.status === "active" ? journey : null;
  const overdue = active ? isJourneyOverdue(active, now) : false;
  const tips = settings.language === "hi" ? TIPS.hi : TIPS.en;

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    const resumed = () => setNow(Date.now());
    document.addEventListener("visibilitychange", resumed);
    setPermission(notificationPermission());
    setTip(Math.floor(Date.now() / 86400000) % tips.length);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", resumed);
    };
  }, [tips.length]);
  const checkIn = () => {
    if (!active) return;
    const next = checkInJourney(active, Date.now());
    if (!setJourney(next)) return;
    toast.success("Check-in recorded", {
      description: `Next deadline ${formatTime(journeyDeadline(next))}`,
    });
  };
  const enableNotifications = async () => {
    await requestReminderPermission();
    const next = notificationPermission();
    setPermission(next);
    setSettings((previous) => ({ ...previous, notifications: next === "granted" }));
    if (next === "granted" && active) setJourney({ ...active, remindersEnabled: true });
  };

  return (
    <div className="space-y-5">
      <section className="animate-rise">
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span>
            {greeting()}
            {profile.name ? `, ${profile.name}` : ""}
          </span>
          <span className="h-1 w-1 rounded-full bg-primary-glow" />
          <span className="text-xs">Your safety companion</span>
        </div>
        <h1 className="mt-2 text-[1.75rem] font-extrabold leading-tight tracking-[-0.035em]">
          Travel with confidence.
        </h1>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-success/20 bg-success/10 px-2.5 py-1 text-[11px] font-medium text-success">
            <ShieldCheck className="h-3.5 w-3.5" /> Safety tools ready
          </span>
          <Link
            to="/circle"
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-[11px] text-muted-foreground"
          >
            <Users className="h-3.5 w-3.5" /> {trusted} trusted{" "}
            {trusted === 1 ? "contact" : "contacts"}
          </Link>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <Link
          to="/sos"
          aria-label="Open Smart SOS emergency assistance"
          className="dashboard-card group relative block overflow-hidden rounded-[1.75rem] bg-gradient-sos p-5 text-destructive-foreground shadow-sos animate-rise"
        >
          <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full border border-destructive-foreground/10" />
          <div className="relative flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-destructive-foreground/80">
                Emergency controls
              </p>
              <h2 className="mt-3 text-[1.75rem] font-extrabold">{t("smartSOS")}</h2>
              <p className="mt-1 max-w-xs text-sm leading-relaxed text-destructive-foreground/85">
                Call 112, capture location and share details when you choose.
              </p>
            </div>
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-destructive-foreground/12">
              <Siren className="h-7 w-7" />
            </span>
          </div>
          <div className="relative mt-5 flex items-center justify-between border-t border-destructive-foreground/15 pt-3">
            <span className="text-xs font-semibold">Open emergency controls</span>
            <ChevronRight className="h-5 w-5" />
          </div>
        </Link>

        <section
          className={`rounded-[1.75rem] border p-5 shadow-card animate-rise ${overdue ? "border-destructive/40 bg-destructive/5" : "border-primary/20 bg-gradient-journey"}`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-primary/15 text-primary-glow">
                <RouteIcon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                  {t("journeyGuardian")}
                </p>
                <h2 className="mt-0.5 font-bold">
                  {active
                    ? overdue
                      ? t("checkInOverdue")
                      : t("journeyActive")
                    : t("readyJourney")}
                </h2>
              </div>
            </div>
            <span
              className={`mt-1 h-2 w-2 shrink-0 rounded-full ${active ? (overdue ? "bg-destructive" : "bg-success animate-status-pulse") : "bg-muted-foreground"}`}
            />
          </div>
          {active ? (
            <>
              <Link
                to="/journey"
                className="mt-4 block rounded-2xl border border-border/70 bg-background/35 p-3.5"
              >
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <span className="min-w-0 flex-1 truncate">{active.from}</span>
                  <Navigation className="h-3.5 w-3.5 shrink-0 text-primary-glow" />
                  <span className="min-w-0 flex-1 truncate text-right">{active.to}</span>
                </div>
                <div className="mt-3 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-[10px] text-muted-foreground">
                      {overdue ? "Overdue by" : "Next check-in"}
                    </p>
                    <p
                      className={`mt-1 text-3xl font-extrabold tabular-nums ${overdue ? "text-destructive" : ""}`}
                    >
                      {formatCountdown(journeyDeadline(active) - now)}
                    </p>
                  </div>
                  <p className="text-right text-[10px] text-muted-foreground">
                    Last check-in
                    <br />
                    {formatTime(active.lastCheckIn)}
                  </p>
                </div>
              </Link>
              <Button onClick={checkIn} className="mt-3 min-h-11 w-full bg-gradient-primary">
                <CheckCircle2 className="h-4 w-4" /> {t("imSafe")}
              </Button>
            </>
          ) : (
            <>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                Persistent deadlines, check-ins and overdue recovery—even after a refresh.
              </p>
              <Button asChild className="mt-4 min-h-11 w-full bg-gradient-primary">
                <Link to="/journey">
                  <RouteIcon className="h-4 w-4" /> {t("startJourney")}
                </Link>
              </Button>
            </>
          )}
        </section>
      </div>

      <QuickCheckIn />

      <div className="grid gap-3 md:grid-cols-2">
        <LocationStatus compact />
        <section className="rounded-2xl border border-border bg-secondary/35 p-3">
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary-glow">
              <Bell className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold">Notifications · {permission}</p>
                {permission !== "granted" && (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 px-2 text-xs"
                    onClick={() => void enableNotifications()}
                  >
                    Enable
                  </Button>
                )}
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                {permission === "granted"
                  ? "Permission granted. Reminder delivery remains browser-dependent."
                  : permission === "denied"
                    ? "Blocked in browser settings; in-app recovery still works."
                    : "Allow device reminders for journey deadlines."}
              </p>
            </div>
          </div>
        </section>
      </div>

      <Link
        to="/companion"
        className="dashboard-card group block rounded-[1.75rem] border border-border bg-card p-5 shadow-card animate-rise"
      >
        <div className="flex items-start gap-3.5">
          <span className="relative grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-accent text-primary-glow">
            <MessageCircleHeart className="h-6 w-6" />
            <Sparkles className="absolute -right-1 -top-1 h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary-glow">
                AI Safety Companion
              </p>
              <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
            </div>
            <h2 className="mt-1.5 text-lg font-bold">Calm, actionable guidance.</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Journey planning and safety support in 12 languages.
            </p>
          </div>
        </div>
      </Link>

      <section aria-label="Safety resources" className="grid grid-cols-2 gap-3">
        <ResourceCard
          to="/help"
          icon={<MapPin className="h-5 w-5" />}
          title="Nearby Help"
          text="Police, hospitals & more"
        />
        <ResourceCard
          to="/community"
          icon={<Megaphone className="h-5 w-5" />}
          title="Community Safety"
          text="Unverified local reports"
        />
      </section>
      <Link
        to="/circle"
        className="dashboard-card group flex items-center gap-3 rounded-3xl border border-border bg-card/70 p-4"
      >
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-accent text-primary-glow">
          <Users className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold">Your Trusted Circle</h2>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {trusted
              ? `${trusted} selected for call and share shortcuts`
              : "Add the people you trust most"}
          </p>
        </div>
        <ChevronRight className="h-4 w-4 text-muted-foreground" />
      </Link>

      <section className="rounded-3xl border border-primary/15 bg-gradient-journey p-4">
        <div className="flex items-start gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary-glow">
            <Lightbulb className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-primary-glow">
              {tips[tip]?.[0]}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{tips[tip]?.[1]}</p>
          </div>
        </div>
      </section>
      <Link
        to="/resources"
        className="dashboard-card flex items-center justify-between gap-3 rounded-3xl border border-border bg-card p-4"
      >
        <span>
          <span className="block text-sm font-semibold">{t("resources")}</span>
          <span className="mt-1 block text-xs text-muted-foreground">
            112 · 181 · 1098 · saved offline information
          </span>
        </span>
        <ChevronRight className="h-4 w-4 text-muted-foreground" />
      </Link>
      <section
        className="rounded-3xl border border-border/70 bg-secondary/35 p-4"
        aria-label="Emergency helplines"
      >
        <div className="flex items-start gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-success/10 text-success">
            <Phone className="h-4 w-4" />
          </span>
          <div>
            <p className="text-xs font-semibold">In immediate danger?</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Call{" "}
              <a className="font-bold text-foreground underline" href="tel:112">
                112
              </a>{" "}
              or Women Helpline{" "}
              <a className="font-bold text-foreground underline" href="tel:1091">
                1091
              </a>
              . No automatic contact alerts are sent.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function ResourceCard({
  to,
  icon,
  title,
  text,
}: {
  to: "/help" | "/community";
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
    <Link
      to={to}
      className="dashboard-card group min-h-36 rounded-[1.75rem] border border-border bg-card p-4 shadow-card"
    >
      <div className="flex items-start justify-between">
        <span className="grid h-10 w-10 place-items-center rounded-2xl bg-accent text-primary-glow">
          {icon}
        </span>
        <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
      </div>
      <h2 className="mt-4 text-[15px] font-bold">{title}</h2>
      <p className="mt-1.5 text-xs text-muted-foreground">{text}</p>
    </Link>
  );
}
