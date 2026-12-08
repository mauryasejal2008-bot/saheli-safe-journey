import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  BookOpenCheck,
  Phone,
  MessageSquare,
  MapPin,
  CloudOff,
  ShieldCheck,
  Copy,
} from "lucide-react";
import { toast } from "sonner";
import { headFor, PageHeader, Panel } from "@/components/app/AppShell";
import { Button } from "@/components/ui/button";
import { useLocalStore, type Contact, type LocationSnapshot } from "@/lib/store";
import { locationIsStale } from "@/lib/geo";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/resources")({
  head: () =>
    headFor(
      "Emergency Resources",
      "Offline-ready saved contacts, last known location and India's national emergency helpline directory.",
    ),
  component: ResourcesPage,
});

type EmergencyResource = { number: string; name: string; description: string };
const COUNTRY_DIRECTORIES: Record<"IN", EmergencyResource[]> = {
  IN: [
    {
      number: "112",
      name: "Emergency Response",
      description:
        "National emergency response for immediate danger, police, fire or medical emergencies.",
    },
    {
      number: "181",
      name: "Women Helpline",
      description:
        "Support and referral for women affected by violence or abuse. Availability can vary by state.",
    },
    {
      number: "1098",
      name: "Child Helpline",
      description: "Emergency support for children in need of care and protection.",
    },
    {
      number: "1091",
      name: "Women Helpline",
      description: "Women’s safety helpline; availability can vary by location.",
    },
    {
      number: "108",
      name: "Ambulance",
      description: "Emergency medical response where this service is available.",
    },
  ],
};

function ResourcesPage() {
  const { t } = useI18n();
  const [contacts] = useLocalStore<Contact[]>("contacts", []);
  const [location] = useLocalStore<LocationSnapshot | null>("lastLocation", null);
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  const saved = contacts.filter((contact) => contact.trusted);
  const locationText = location
    ? `Last known location captured ${new Date(location.timestamp).toLocaleString()} (±${Math.round(location.accuracy)}m): https://www.openstreetmap.org/?mlat=${location.lat}&mlon=${location.lon}`
    : "No saved location.";
  const copyLocation = async () => {
    try {
      await navigator.clipboard.writeText(locationText);
      toast.success(t("copyDetails"));
    } catch {
      toast.error(t("retry"));
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("resources")}
        subtitle="National calling options and information already saved on this device."
        icon={<BookOpenCheck className="h-5 w-5" />}
      />
      <Panel className={online ? "border-success/25" : "border-warning/30 bg-warning/5"}>
        <div className="flex items-start gap-3">
          <CloudOff className={`mt-0.5 h-5 w-5 ${online ? "text-success" : "text-warning"}`} />
          <div>
            <h2 className="text-sm font-semibold">{online ? t("online") : t("offline")}</h2>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {t("offlineReady")} Calls and SMS handoff use your phone’s own service. This screen
              does not make an unopened app reload offline.
            </p>
          </div>
        </div>
      </Panel>
      <Panel>
        <h2 className="font-semibold">National emergency directory · India</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Standard public helpline numbers. Availability varies; 112 is the immediate-emergency
          option.
        </p>
        <ul className="mt-3 space-y-3">
          {COUNTRY_DIRECTORIES.IN.map((resource) => (
            <li key={resource.number} className="rounded-2xl bg-secondary/40 p-3">
              <div className="flex items-start gap-3">
                <a
                  href={`tel:${resource.number}`}
                  className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-accent text-lg font-extrabold text-primary-glow"
                  aria-label={`Call ${resource.number} ${resource.name}`}
                >
                  {resource.number}
                </a>
                <div>
                  <h3 className="text-sm font-semibold">{resource.name}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    {resource.description}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-muted-foreground">
          The directory is structured by country code so additional maintained directories can be
          added without changing the screen.
        </p>
      </Panel>
      <Panel>
        <h2 className="flex items-center gap-2 font-semibold">
          <ShieldCheck className="h-4 w-4 text-primary-glow" /> Offline emergency steps
        </h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
          <li>Move to a public or safer place if you can.</li>
          <li>
            Call 112. If you cannot speak, use the SMS or share actions below to prepare a message;
            sending requires your action and mobile service.
          </li>
          <li>
            Contact someone you trust and tell them your last known location and what you need.
          </li>
        </ol>
      </Panel>
      <Panel>
        <h2 className="flex items-center gap-2 font-semibold">
          <MapPin className="h-4 w-4 text-primary-glow" /> Last available location
        </h2>
        {location ? (
          <>
            <p className="mt-2 text-sm">
              {location.lat.toFixed(5)}, {location.lon.toFixed(5)} · ±
              {Math.round(location.accuracy)}m
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Captured {new Date(location.timestamp).toLocaleString()} ·{" "}
              {locationIsStale(location) ? "stale" : "recent"}
            </p>
          </>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">No location has been saved.</p>
        )}
        <Button
          variant="secondary"
          className="mt-3"
          onClick={() => void copyLocation()}
          disabled={!location}
        >
          <Copy className="h-4 w-4" />
          {t("copyDetails")}
        </Button>
      </Panel>
      <Panel>
        <h2 className="font-semibold">Saved emergency contacts</h2>
        {saved.length ? (
          <ul className="mt-3 space-y-2">
            {saved.map((contact) => (
              <li key={contact.id} className="rounded-2xl bg-secondary/40 p-3">
                <p className="text-sm font-medium">
                  {contact.name}
                  {contact.primary ? " · Primary" : ""}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {contact.phone || "No phone number"}
                </p>
                {contact.phone && (
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <Button asChild size="sm" variant="secondary">
                      <a href={`tel:${contact.phone}`}>
                        <Phone className="h-3.5 w-3.5" /> Call
                      </a>
                    </Button>
                    <Button asChild size="sm" variant="secondary">
                      <a
                        href={`sms:${contact.phone}?body=${encodeURIComponent(`Saheli: Please contact me. ${locationText}`)}`}
                      >
                        <MessageSquare className="h-3.5 w-3.5" /> Prepare SMS
                      </a>
                    </Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">
            No saved trusted contacts. Add them while online so they remain available here.
          </p>
        )}
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          SMS opens your device’s messaging app. Saheli cannot confirm sending, delivery or
          acknowledgement.
        </p>
      </Panel>
    </div>
  );
}
