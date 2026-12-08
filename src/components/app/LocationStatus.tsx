import { LocateFixed, LoaderCircle, RefreshCw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { locationIsStale, useGeolocation, type Coords } from "@/lib/geo";

export function LocationStatus({
  compact = false,
  onLocation,
}: {
  compact?: boolean;
  onLocation?: (location: Coords) => void;
}) {
  const geo = useGeolocation();
  const location = geo.coords;
  const stale = location ? locationIsStale(location) : false;

  const refresh = async () => {
    const next = await geo.request();
    if (next) onLocation?.(next);
  };

  return (
    <section
      className={`rounded-2xl border border-border bg-secondary/35 ${compact ? "p-3" : "p-4"}`}
      aria-label="Device location status"
    >
      <div className="flex items-start gap-3">
        <span
          className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${geo.error ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary-glow"}`}
        >
          {geo.loading ? (
            <LoaderCircle className="h-4 w-4 animate-spin" />
          ) : geo.error ? (
            <TriangleAlert className="h-4 w-4" />
          ) : (
            <LocateFixed className="h-4 w-4" />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold">
              {geo.loading
                ? "Locating your device…"
                : location
                  ? stale
                    ? "Last known location · stale"
                    : "Location captured"
                  : "Device location"}
            </p>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="h-7 shrink-0 px-2 text-xs"
              onClick={refresh}
              disabled={geo.loading}
            >
              <RefreshCw className="h-3.5 w-3.5" /> {location ? "Refresh" : "Enable"}
            </Button>
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
            {geo.error ??
              (location
                ? `${location.lat.toFixed(5)}, ${location.lon.toFixed(5)} · ±${Math.round(location.accuracy)}m · ${new Date(location.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
                : geo.permission === "denied"
                  ? "Permission is blocked in browser settings."
                  : "Only requested when you tap Enable.")}
          </p>
        </div>
      </div>
    </section>
  );
}
