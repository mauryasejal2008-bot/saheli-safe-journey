import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  MapPin,
  Hospital,
  Shield,
  Phone,
  Navigation,
  Loader2,
  Pill,
  Ambulance,
  RefreshCw,
  Clock3,
  Flag,
} from "lucide-react";
import { toast } from "sonner";
import { headFor, PageHeader, Panel } from "@/components/app/AppShell";
import { LocationStatus } from "@/components/app/LocationStatus";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useGeolocation, osmEmbed, type Coords } from "@/lib/geo";
import { uid, useLocalStore } from "@/lib/store";

export const Route = createFileRoute("/help")({
  head: () =>
    headFor(
      "Nearby Help",
      "Find real nearby police, hospitals, pharmacies and medical services with unverified metadata and correction reports.",
    ),
  component: Help,
});

type Kind = "hospital" | "police" | "pharmacy" | "ems";
type Place = {
  id: string;
  name: string;
  kind: Kind;
  lat: number;
  lon: number;
  dist: number;
  phone?: string;
  openingHours?: string;
};
type OverpassElement = {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
};
type Correction = {
  id: string;
  placeId: string;
  placeName: string;
  details: string;
  createdAt: number;
  status: "device-local";
};

const HELPLINES = [
  { name: "National Emergency", num: "112" },
  { name: "Women Helpline · Domestic abuse", num: "181" },
  { name: "Child Helpline", num: "1098" },
  { name: "Women Helpline", num: "1091" },
  { name: "Ambulance", num: "108" },
];

function km(a: number, b: number, c: number, d: number) {
  const radians = (value: number) => (value * Math.PI) / 180;
  const h =
    Math.sin(radians(c - a) / 2) ** 2 +
    Math.cos(radians(a)) * Math.cos(radians(c)) * Math.sin(radians(d - b) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

function Help() {
  const geo = useGeolocation();
  const [places, setPlaces] = useState<Place[] | null>(null);
  const [searchLocation, setSearchLocation] = useState<Coords | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | Kind>("all");
  const [correctionPlace, setCorrectionPlace] = useState<Place | null>(null);
  const [correctionText, setCorrectionText] = useState("");
  const [corrections, setCorrections] = useLocalStore<Correction[]>("placeCorrections", []);

  const search = async (location: Coords | null = geo.coords) => {
    if (!location) {
      setError("Enable device location before searching nearby.");
      return;
    }
    if (!navigator.onLine) {
      setError("Nearby searches need a connection. Saved emergency resources remain available.");
      return;
    }
    const { lat, lon } = location;
    setLoading(true);
    setError(null);
    setPlaces(null);
    setSearchLocation(location);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25000);
    try {
      const query = `[out:json][timeout:20];(nwr["amenity"="hospital"](around:5000,${lat},${lon});nwr["amenity"="police"](around:5000,${lat},${lon});nwr["amenity"="pharmacy"](around:5000,${lat},${lon});nwr["emergency"="ambulance_station"](around:5000,${lat},${lon}););out center 200;`;
      const response = await fetch("https://overpass-api.de/api/interpreter", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: "data=" + encodeURIComponent(query),
        signal: controller.signal,
      });
      if (!response.ok) throw new Error("Nearby service unavailable");
      const data = (await response.json()) as { elements?: OverpassElement[] };
      if (!Array.isArray(data.elements)) throw new Error("Invalid nearby response");
      const results = data.elements
        .flatMap((element): Place[] => {
          const latitude = element.lat ?? element.center?.lat;
          const longitude = element.lon ?? element.center?.lon;
          if (
            typeof latitude !== "number" ||
            typeof longitude !== "number" ||
            !Number.isFinite(latitude) ||
            !Number.isFinite(longitude) ||
            Math.abs(latitude) > 90 ||
            Math.abs(longitude) > 180
          )
            return [];
          const amenity = element.tags?.["amenity"];
          const kind: Kind =
            amenity === "police"
              ? "police"
              : amenity === "pharmacy"
                ? "pharmacy"
                : amenity === "hospital"
                  ? "hospital"
                  : "ems";
          const phone = element.tags?.["phone"] ?? element.tags?.["contact:phone"];
          const openingHours = element.tags?.["opening_hours"];
          return [
            {
              id: `${element.type}:${element.id}`,
              name: element.tags?.["name"] ?? `Unnamed ${kind}`,
              kind,
              lat: latitude,
              lon: longitude,
              dist: km(lat, lon, latitude, longitude),
              ...(phone ? { phone } : {}),
              ...(openingHours ? { openingHours } : {}),
            },
          ];
        })
        .sort((a, b) => a.dist - b.dist);
      setPlaces(results);
    } catch {
      setError(
        "Couldn’t load nearby places. The public map service may be unavailable or rate-limiting requests. Retry later; call 112 for an emergency.",
      );
    } finally {
      clearTimeout(timeout);
      setLoading(false);
    }
  };
  const refresh = async () => {
    const location = await geo.request();
    if (location) await search(location);
  };
  const shown = (places ?? []).filter((place) => filter === "all" || place.kind === filter);
  const icons = { hospital: Hospital, police: Shield, pharmacy: Pill, ems: Ambulance };
  const labels = {
    all: "All",
    hospital: "Hospitals",
    police: "Police",
    pharmacy: "Pharmacies",
    ems: "Medical services",
  };
  const saveCorrection = () => {
    if (!correctionPlace || !correctionText.trim()) return;
    setCorrections((previous) => [
      {
        id: uid(),
        placeId: correctionPlace.id,
        placeName: correctionPlace.name,
        details: correctionText.trim(),
        createdAt: Date.now(),
        status: "device-local",
      },
      ...previous,
    ]);
    setCorrectionPlace(null);
    setCorrectionText("");
    toast.success("Correction saved on this device", {
      description: "It has not been sent to OpenStreetMap or an official verifier.",
    });
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Nearby Help"
        subtitle="Real location-based OpenStreetMap results, always unverified."
        icon={<MapPin className="h-5 w-5" />}
      />
      <Panel>
        <LocationStatus />
        {searchLocation && geo.permission === "granted" && (
          <iframe
            title="Map around your captured location"
            className="mt-3 h-56 w-full rounded-2xl border border-border"
            src={osmEmbed(searchLocation.lat, searchLocation.lon, 0.02)}
          />
        )}
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Button onClick={() => void search()} disabled={loading || !geo.coords}>
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Navigation className="h-4 w-4" />
            )}{" "}
            Search nearby
          </Button>
          <Button
            variant="secondary"
            onClick={() => void refresh()}
            disabled={loading || geo.loading}
          >
            <RefreshCw className="h-4 w-4" /> Refresh location
          </Button>
        </div>
        {error && (
          <p role="alert" className="mt-3 text-sm text-destructive">
            {error}
          </p>
        )}
        {geo.error && (
          <p role="alert" className="mt-3 text-sm text-destructive">
            {geo.error}
          </p>
        )}
        {loading && (
          <p role="status" className="mt-3 text-sm text-muted-foreground">
            Searching OpenStreetMap within 5 km…
          </p>
        )}
      </Panel>

      {places && (
        <Panel>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {(["all", "hospital", "police", "pharmacy", "ems"] as const).map((value) => (
              <Button
                key={value}
                size="sm"
                variant={filter === value ? "default" : "secondary"}
                className="shrink-0"
                onClick={() => setFilter(value)}
              >
                {labels[value]}
              </Button>
            ))}
          </div>
          <p className="my-3 text-xs leading-relaxed text-muted-foreground">
            OpenStreetMap community data · unverified · distances are straight-line estimates.
            Confirm services, numbers and hours before travelling.
          </p>
          {shown.length === 0 ? (
            <p className="py-5 text-center text-sm text-muted-foreground">
              No results in this category within 5 km.
            </p>
          ) : (
            <ul className="space-y-3">
              {shown.slice(0, 30).map((place) => {
                const Icon = icons[place.kind];
                return (
                  <li key={place.id} className="rounded-2xl bg-secondary/30 p-3">
                    <div className="flex items-start gap-3">
                      <Icon className="mt-0.5 h-5 w-5 shrink-0 text-primary-glow" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium">{place.name}</p>
                        <p className="mt-1 text-xs capitalize text-muted-foreground">
                          {place.dist.toFixed(1)} km · {labels[place.kind]}
                        </p>
                        <p className="mt-1 text-[11px] text-warning">
                          Verification: community-listed, unverified
                        </p>
                        {place.openingHours && (
                          <p className="mt-1 flex items-start gap-1 text-xs text-muted-foreground">
                            <Clock3 className="mt-0.5 h-3 w-3 shrink-0" /> Hours (unverified):{" "}
                            {place.openingHours}
                          </p>
                        )}
                        {place.phone && (
                          <p className="mt-1 text-xs text-muted-foreground">
                            Listed number (unverified): {place.phone}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <Button asChild size="sm" variant="secondary">
                        <a
                          href={`https://www.openstreetmap.org/directions?route=${geo.coords?.lat},${geo.coords?.lon};${place.lat},${place.lon}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <Navigation className="h-3.5 w-3.5" /> Directions
                        </a>
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setCorrectionPlace(place)}>
                        <Flag className="h-3.5 w-3.5" /> Report incorrect info
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
      )}

      <Panel>
        <h2 className="mb-1 font-semibold">National helplines (India)</h2>
        <p className="mb-3 text-xs text-muted-foreground">
          Availability can vary; call 112 in an immediate emergency.
        </p>
        <div className="grid grid-cols-2 gap-2">
          {HELPLINES.map((helpline) => (
            <a
              key={helpline.num}
              href={`tel:${helpline.num}`}
              className="rounded-2xl bg-accent p-3"
            >
              <p className="text-lg font-bold">{helpline.num}</p>
              <p className="mt-1 text-xs text-muted-foreground">{helpline.name}</p>
              <Phone className="mt-2 h-3.5 w-3.5 text-primary-glow" />
            </a>
          ))}
        </div>
      </Panel>
      <Panel>
        <p className="text-sm font-medium">
          Verified women’s support and participating help-point directory not connected
        </p>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          Saheli does not invent support centres, safe-place status, phone numbers, opening hours or
          live availability. A maintained official directory is required for verified details.
        </p>
        {corrections.length > 0 && (
          <p className="mt-3 text-xs text-muted-foreground">
            {corrections.length} correction{corrections.length === 1 ? "" : "s"} saved privately on
            this device.
          </p>
        )}
      </Panel>
      <Dialog
        open={Boolean(correctionPlace)}
        onOpenChange={(open) => {
          if (!open) setCorrectionPlace(null);
        }}
      >
        <DialogContent className="max-w-[calc(100%-2rem)] rounded-3xl">
          <DialogHeader>
            <DialogTitle>Report incorrect information</DialogTitle>
            <DialogDescription>
              {correctionPlace?.name}. This private prototype report is not sent to a map provider
              or official reviewer.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="correction">What is incorrect?</Label>
            <Textarea
              id="correction"
              required
              maxLength={1000}
              value={correctionText}
              onChange={(event) => setCorrectionText(event.target.value)}
              placeholder="Do not include personal information."
            />
          </div>
          <DialogFooter>
            <Button onClick={saveCorrection} disabled={!correctionText.trim()}>
              Save correction report
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
