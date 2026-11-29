import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { MapPin, Hospital, Shield, HeartHandshake, Phone, Navigation, Loader2 } from "lucide-react";
import { headFor, PageHeader, Panel, SimBadge } from "@/components/app/AppShell";
import { Button } from "@/components/ui/button";
import { useGeolocation, osmEmbed } from "@/lib/geo";

export const Route = createFileRoute("/help")({
  head: () => headFor("Nearby Help", "Find nearby hospitals and police stations from OpenStreetMap, plus national helplines."),
  component: Help,
});

type Place = { id: number; name: string; kind: "hospital" | "police"; lat: number; lon: number; dist: number };

const HELPLINES = [
  { name: "National Emergency", num: "112" },
  { name: "Women Helpline", num: "1091" },
  { name: "Women Helpline (Domestic abuse)", num: "181" },
  { name: "Ambulance", num: "108" },
];

const SAMPLE_SUPPORT = [
  { name: "Sample Women's Support Centre", note: "Placeholder — not a real or verified location" },
  { name: "Sample One Stop Centre", note: "Placeholder — connect a verified directory to replace" },
];

function km(a: number, b: number, c: number, d: number) {
  const r = (x: number) => (x * Math.PI) / 180;
  const h = Math.sin(r(c - a) / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(r(d - b) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

function Help() {
  const geo = useGeolocation();
  const [places, setPlaces] = useState<Place[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "hospital" | "police">("all");

  const search = async () => {
    if (!geo.coords) return;
    const { lat, lon } = geo.coords;
    setLoading(true);
    setErr(null);
    try {
      const q = `[out:json][timeout:20];(nwr["amenity"="hospital"](around:4000,${lat},${lon});nwr["amenity"="police"](around:4000,${lat},${lon}););out center 40;`;
      const res = await fetch("https://overpass-api.de/api/interpreter", { method: "POST", body: "data=" + encodeURIComponent(q) });
      const j = (await res.json()) as { elements: { id: number; lat?: number; lon?: number; center?: { lat: number; lon: number }; tags?: Record<string, string> }[] };
      setPlaces(
        j.elements
          .map((e) => {
            const la = e.lat ?? e.center?.lat ?? lat;
            const lo = e.lon ?? e.center?.lon ?? lon;
            return { id: e.id, name: e.tags?.["name"] ?? "Unnamed", kind: e.tags?.["amenity"] === "police" ? ("police" as const) : ("hospital" as const), lat: la, lon: lo, dist: km(lat, lon, la, lo) };
          })
          .sort((a, b) => a.dist - b.dist),
      );
    } catch {
      setErr("Couldn't load nearby places. Try again shortly.");
    }
    setLoading(false);
  };

  const shown = (places ?? []).filter((p) => filter === "all" || p.kind === filter);

  return (
    <div className="space-y-4">
      <PageHeader title="Nearby Help" subtitle="Hospitals and police near you." icon={<MapPin className="h-5 w-5" />} />
      <Panel>
        {geo.coords ? (
          <>
            <iframe title="Map around you" className="h-56 w-full rounded-2xl border-0" src={osmEmbed(geo.coords.lat, geo.coords.lon, 0.02)} />
            <Button className="mt-3 w-full" onClick={search} disabled={loading}>{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Navigation className="h-4 w-4" />} Find hospitals & police</Button>
          </>
        ) : (
          <div className="py-6 text-center">
            <p className="text-sm text-muted-foreground">{geo.error ?? "Share your location to see the map."}</p>
            <Button className="mt-3" onClick={geo.request} disabled={geo.loading}>{geo.loading ? "Locating…" : "Use my location"}</Button>
          </div>
        )}
        {err && <p className="mt-2 text-sm text-destructive">{err}</p>}
      </Panel>

      {places && (
        <Panel>
          <div className="mb-3 flex gap-2">
            {(["all", "hospital", "police"] as const).map((f) => (
              <Button key={f} size="sm" variant={filter === f ? "default" : "secondary"} onClick={() => setFilter(f)} className="capitalize">{f}</Button>
            ))}
          </div>
          <p className="mb-2 text-xs text-muted-foreground">Community data from OpenStreetMap — not verified. Confirm before travelling.</p>
          {shown.length === 0 && <p className="text-sm text-muted-foreground">Nothing found within 4 km.</p>}
          <ul className="divide-y divide-border">
            {shown.slice(0, 20).map((p) => (
              <li key={p.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-2.5">
                {p.kind === "police" ? <Shield className="h-5 w-5 text-chart-5" /> : <Hospital className="h-5 w-5 text-destructive" />}
                <div className="min-w-0"><p className="truncate text-sm font-medium">{p.name}</p><p className="text-xs text-muted-foreground">{p.dist.toFixed(1)} km · {p.kind}</p></div>
                <Button asChild size="sm" variant="ghost"><a href={`https://www.openstreetmap.org/directions?route=${geo.coords?.lat},${geo.coords?.lon};${p.lat},${p.lon}`} target="_blank" rel="noreferrer">Go</a></Button>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      <Panel>
        <h2 className="mb-2 font-semibold">National helplines (India)</h2>
        <div className="grid grid-cols-2 gap-2">
          {HELPLINES.map((h) => (
            <a key={h.num} href={`tel:${h.num}`} className="rounded-2xl bg-accent p-3"><p className="text-lg font-bold">{h.num}</p><p className="text-xs text-muted-foreground">{h.name}</p><Phone className="mt-1 h-3.5 w-3.5 text-primary-glow" /></a>
          ))}
        </div>
      </Panel>

      <Panel>
        <div className="mb-2 flex items-center justify-between"><h2 className="flex items-center gap-2 font-semibold"><HeartHandshake className="h-4 w-4 text-primary-glow" /> Verified support locations</h2><SimBadge>Sample data</SimBadge></div>
        <p className="mb-2 text-xs text-muted-foreground">No verified directory is connected yet. These entries are examples only.</p>
        {SAMPLE_SUPPORT.map((s) => (
          <div key={s.name} className="rounded-xl border border-dashed border-border p-3 text-sm"><p className="font-medium">{s.name}</p><p className="text-xs text-muted-foreground">{s.note}</p></div>
        ))}
      </Panel>
    </div>
  );
}
