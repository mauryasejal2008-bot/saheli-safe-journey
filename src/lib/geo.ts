import { useCallback, useEffect, useState } from "react";
import { useLocalStore, type LocationSnapshot } from "@/lib/store";

export type Coords = LocationSnapshot;
export type LocationPermission = "unknown" | "prompt" | "granted" | "denied" | "unsupported";

export function useGeolocation() {
  const [coords, setCoords] = useLocalStore<Coords | null>("lastLocation", null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [permission, setPermission] = useState<LocationPermission>("unknown");

  useEffect(() => {
    if (!("geolocation" in navigator)) {
      setPermission("unsupported");
      return;
    }
    if (!navigator.permissions?.query) {
      setPermission("prompt");
      return;
    }
    let status: PermissionStatus | null = null;
    const update = () => setPermission((status?.state ?? "prompt") as LocationPermission);
    navigator.permissions.query({ name: "geolocation" }).then((result) => {
      status = result;
      update();
      result.addEventListener("change", update);
    }).catch(() => setPermission("prompt"));
    return () => status?.removeEventListener("change", update);
  }, []);

  const request = useCallback(() => new Promise<Coords | null>((resolve) => {
    if (!("geolocation" in navigator)) {
      setError("Location is not supported on this device.");
      setPermission("unsupported");
      resolve(null);
      return;
    }
    setLoading(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const next = {
          lat: position.coords.latitude,
          lon: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp || Date.now(),
        };
        setCoords(next);
        setPermission("granted");
        setLoading(false);
        resolve(next);
      },
      (positionError) => {
        setError(positionError.code === 1
          ? "Location permission was denied. You can enable it in browser settings."
          : positionError.code === 3
            ? "Location timed out. Move to an open area and retry."
            : "GPS or location services are unavailable right now.");
        if (positionError.code === 1) setPermission("denied");
        setLoading(false);
        resolve(null);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 },
    );
  }), [setCoords]);

  return { coords, error, loading, permission, request };
}

export function locationIsStale(location: LocationSnapshot, now = Date.now()) {
  return now - location.timestamp > 10 * 60 * 1000;
}

export function osmEmbed(lat: number, lon: number, d = 0.01) {
  return `https://www.openstreetmap.org/export/embed.html?bbox=${lon - d},${lat - d},${lon + d},${lat + d}&layer=mapnik&marker=${lat},${lon}`;
}
