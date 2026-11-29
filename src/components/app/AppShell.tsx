import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Home, Siren, Route as RouteIcon, MessageCircleHeart, MapPin } from "lucide-react";

const NAV = [
  { to: "/", label: "Home", icon: Home },
  { to: "/journey", label: "Journey", icon: RouteIcon },
  { to: "/sos", label: "SOS", icon: Siren },
  { to: "/companion", label: "Companion", icon: MessageCircleHeart },
  { to: "/help", label: "Help", icon: MapPin },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-background">
      <main className="flex-1 px-4 pb-28 pt-5">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-md border-t border-border bg-card/90 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg">
        <ul className="grid grid-cols-5">
          {NAV.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <Link
                to={to}
                activeOptions={{ exact: to === "/" }}
                className="flex flex-col items-center gap-1 py-3 text-[11px] text-muted-foreground transition-colors data-[status=active]:text-primary"
              >
                {to === "/sos" ? (
                  <span className="-mt-7 grid h-12 w-12 place-items-center rounded-full bg-gradient-sos text-destructive-foreground shadow-glow">
                    <Icon className="h-5 w-5" />
                  </span>
                ) : (
                  <Icon className="h-5 w-5" />
                )}
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

export function PageHeader({ title, subtitle, icon }: { title: string; subtitle?: string; icon?: ReactNode }) {
  return (
    <header className="mb-5 flex items-start gap-3 animate-rise">
      {icon && <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-accent text-primary-glow">{icon}</div>}
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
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
  return <section className={`rounded-3xl border border-border bg-card p-4 animate-rise ${className}`}>{children}</section>;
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
