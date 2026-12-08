import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { CheckCircle2, PhoneCall, Siren, Phone, Share2 } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/app/AppShell";
import { useLocalStore, uid, type Contact, type Journey } from "@/lib/store";
import { checkInJourney, formatTime, journeyDeadline } from "@/lib/journey";
import { useI18n } from "@/lib/i18n";

export function QuickCheckIn() {
  const { t } = useI18n();
  const [journey, setJourney] = useLocalStore<Journey | null>("journey", null);
  const [contacts] = useLocalStore<Contact[]>("contacts", []);
  const [, setEvents] = useLocalStore<{ id: string; kind: "safe" | "contact"; at: number }[]>(
    "quickCheckIns",
    [],
  );
  const [contactOpen, setContactOpen] = useState(false);
  const active = journey?.status === "active" ? journey : null;
  const recipients = contacts.filter(
    (contact) => contact.trusted && contact.emergencyAlerts !== false,
  );

  const safe = () => {
    const at = Date.now();
    if (!setEvents((previous) => [...previous.slice(-19), { id: uid(), kind: "safe", at }])) return;
    if (!active) {
      toast.success(t("imSafe"), {
        description: new Date(at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      });
      return;
    }
    const next = checkInJourney(active, at);
    if (!setJourney(next)) return;
    toast.success(t("imSafe"), {
      description: `${t("nextCheckIn")}: ${formatTime(journeyDeadline(next))}`,
    });
  };
  const share = async () => {
    const text = t("contactRequest");
    try {
      if (navigator.share) await navigator.share({ title: "Saheli", text });
      else {
        await navigator.clipboard.writeText(text);
        toast.success(t("copyDetails"));
      }
      setEvents((previous) => [
        ...previous.slice(-19),
        { id: uid(), kind: "contact", at: Date.now() },
      ]);
      toast.info(t("deliveryUnconfirmed"));
    } catch {
      /* Cancelled or unavailable: no delivery is claimed. */
    }
  };

  return (
    <Panel>
      <h2 className="text-sm font-semibold">{t("quickCheckIn")}</h2>
      <p className="mt-1 text-xs text-muted-foreground">{t("quickCheckInHint")}</p>
      <div className="mt-3 grid gap-2">
        <Button
          className="min-h-12 justify-start bg-success text-success-foreground hover:bg-success/90"
          onClick={safe}
        >
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          {t("imSafe")}
        </Button>
        <Button
          variant="secondary"
          className="min-h-12 justify-start"
          onClick={() => setContactOpen(true)}
        >
          <PhoneCall className="h-5 w-5 shrink-0" />
          {t("needContact")}
        </Button>
        <Button asChild variant="destructive" className="min-h-12 justify-start">
          <Link to="/sos">
            <Siren className="h-5 w-5 shrink-0" />
            {t("needEmergency")}
          </Link>
        </Button>
      </div>
      <Dialog open={contactOpen} onOpenChange={setContactOpen}>
        <DialogContent className="max-w-[calc(100%-2rem)] rounded-3xl">
          <DialogHeader>
            <DialogTitle>{t("needContact")}</DialogTitle>
            <DialogDescription>
              {t("quickCheckInHint")} {t("deliveryUnconfirmed")}.
            </DialogDescription>
          </DialogHeader>
          {recipients.length ? (
            <ul className="space-y-2">
              {recipients.map((contact) => (
                <li
                  key={contact.id}
                  className="flex items-center gap-2 rounded-xl bg-secondary/45 p-3"
                >
                  <span className="min-w-0 flex-1 truncate text-sm">{contact.name}</span>
                  {contact.phone ? (
                    <Button asChild size="sm" variant="secondary">
                      <a href={`tel:${contact.phone}`}>
                        <Phone className="h-3.5 w-3.5" />
                        {t("callTrusted")}
                      </a>
                    </Button>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">{t("trustedCircle")} · 0</p>
          )}
          <Button onClick={() => void share()}>
            <Share2 className="h-4 w-4" />
            {t("shareRequest")}
          </Button>
        </DialogContent>
      </Dialog>
    </Panel>
  );
}
