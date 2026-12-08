import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Users, Pencil, Trash2, Plus, Phone, Star, Share2 } from "lucide-react";
import { toast } from "sonner";
import { headFor, PageHeader, Panel } from "@/components/app/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { contactFormSchema } from "@/lib/safety-validation";
import { journeyMessage } from "@/lib/journey";
import { useLocalStore, uid, type Contact, type Journey } from "@/lib/store";

export const Route = createFileRoute("/circle")({
  head: () =>
    headFor(
      "Trusted Circle",
      "Manage trusted contacts, primary contact, calling and user-initiated journey sharing.",
    ),
  component: Circle,
});

const empty = { name: "", phone: "", relation: "" };

function Circle() {
  const [contacts, setContacts] = useLocalStore<Contact[]>("contacts", []);
  const [journey] = useLocalStore<Journey | null>("journey", null);
  const [editing, setEditing] = useState<Contact | null>(null);
  const [removing, setRemoving] = useState<Contact | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");

  const openFor = (contact: Contact | null) => {
    setEditing(contact);
    setForm(
      contact ? { name: contact.name, phone: contact.phone, relation: contact.relation } : empty,
    );
    setError("");
    setOpen(true);
  };
  const save = () => {
    const parsed = contactFormSchema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the contact details.");
      return;
    }
    const { name, phone, relation } = parsed.data;
    if (
      contacts.some(
        (contact) => contact.id !== editing?.id && contact.phone.replace(/[\s()-]/g, "") === phone,
      )
    ) {
      setError("This phone number is already in your circle.");
      return;
    }
    const saved = editing
      ? setContacts((previous) =>
          previous.map((contact) =>
            contact.id === editing.id ? { ...contact, name, phone, relation } : contact,
          ),
        )
      : setContacts((previous) => [
          ...previous,
          {
            id: uid(),
            name,
            phone,
            relation,
            trusted: true,
            primary: previous.length === 0,
            journeySharing: true,
            emergencyAlerts: true,
          },
        ]);
    if (!saved) {
      setError("Not saved. Browser storage is blocked or full; retry after freeing space.");
      return;
    }
    setOpen(false);
    toast.success(editing ? "Contact updated" : "Contact added");
  };
  const makePrimary = (id: string) => {
    if (
      !setContacts((previous) =>
        previous.map((contact) => ({ ...contact, primary: contact.id === id })),
      )
    )
      return;
    toast.success("Primary contact updated");
  };
  const shareJourney = async (contact: Contact) => {
    const text =
      journey?.status === "active"
        ? `For ${contact.name}: ${journeyMessage(journey)}`
        : `For ${contact.name}: I’m using Saheli Journey Guardian and would like you in my Trusted Circle.`;
    try {
      if (navigator.share) await navigator.share({ title: "Saheli journey details", text });
      else {
        await navigator.clipboard.writeText(text);
        toast.success("Message copied — send it yourself");
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError"))
        toast.error("Sharing is unavailable. Retry or call your contact.");
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Trusted Circle"
        subtitle="Saved only on this device. You choose when to call or share."
        icon={<Users className="h-5 w-5" />}
      />
      <Button className="min-h-11 w-full bg-gradient-primary" onClick={() => openFor(null)}>
        <Plus className="h-4 w-4" /> Add trusted contact
      </Button>
      {contacts.length === 0 && (
        <Panel className="py-8 text-center">
          <Users className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-3 font-medium">Your circle is empty</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Add someone you trust for quick calling and journey sharing.
          </p>
        </Panel>
      )}
      {contacts.map((contact) => (
        <Panel key={contact.id} className="p-4">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="truncate font-semibold">{contact.name}</p>
                {contact.primary && (
                  <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-[9px] font-semibold text-primary-glow">
                    PRIMARY
                  </span>
                )}
              </div>
              <p className="mt-1 truncate text-xs text-muted-foreground">
                {contact.relation} · {contact.phone || "No phone · demo contact"}
              </p>
            </div>
            <div className="flex gap-1">
              <Button
                size="icon"
                variant="ghost"
                aria-label={`Make ${contact.name} primary`}
                onClick={() => makePrimary(contact.id)}
              >
                <Star
                  className={`h-4 w-4 ${contact.primary ? "fill-primary text-primary-glow" : ""}`}
                />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                aria-label={`Edit ${contact.name}`}
                onClick={() => openFor(contact)}
              >
                <Pencil className="h-4 w-4" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                aria-label={`Remove ${contact.name}`}
                onClick={() => setRemoving(contact)}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          </div>
          <div className="mt-3 space-y-2 rounded-2xl bg-secondary/25 p-3">
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              <Switch
                checked={contact.trusted}
                onCheckedChange={(value) =>
                  setContacts((previous) =>
                    previous.map((item) =>
                      item.id === contact.id ? { ...item, trusted: value } : item,
                    ),
                  )
                }
                aria-label={`Include ${contact.name} in safety options`}
              />
              Include in safety options
            </label>
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              <Switch
                checked={contact.journeySharing !== false}
                onCheckedChange={(value) =>
                  setContacts((previous) =>
                    previous.map((item) =>
                      item.id === contact.id ? { ...item, journeySharing: value } : item,
                    ),
                  )
                }
                aria-label={`Allow journey sharing with ${contact.name}`}
              />
              Journey-specific sharing permission
            </label>
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              <Switch
                checked={contact.emergencyAlerts !== false}
                onCheckedChange={(value) =>
                  setContacts((previous) =>
                    previous.map((item) =>
                      item.id === contact.id ? { ...item, emergencyAlerts: value } : item,
                    ),
                  )
                }
                aria-label={`Allow emergency handoffs with ${contact.name}`}
              />
              Emergency handoff preference
            </label>
          </div>
          <p className="mt-2 text-[11px] text-muted-foreground">
            Selection is a preference, not a sent message. Contact acknowledgement is unavailable;
            calls and messages require your action.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {contact.phone ? (
              <Button asChild size="sm" variant="secondary">
                <a href={`tel:${contact.phone}`}>
                  <Phone className="h-3.5 w-3.5" /> Call
                </a>
              </Button>
            ) : (
              <Button size="sm" variant="secondary" disabled>
                <Phone className="h-3.5 w-3.5" /> No number
              </Button>
            )}
            <Button
              size="sm"
              variant="secondary"
              onClick={() => void shareJourney(contact)}
              disabled={contact.journeySharing === false}
            >
              <Share2 className="h-3.5 w-3.5" />{" "}
              {contact.journeySharing === false ? "Sharing off" : "Share journey"}
            </Button>
          </div>
        </Panel>
      ))}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-3xl">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit contact" : "Add contact"}</DialogTitle>
            <DialogDescription>
              Use a number the person has agreed to share with you.
            </DialogDescription>
          </DialogHeader>
          <form
            id="contact-form"
            className="space-y-3"
            onSubmit={(event) => {
              event.preventDefault();
              save();
            }}
          >
            <div className="space-y-1.5">
              <Label htmlFor="cn">Name</Label>
              <Input
                id="cn"
                required
                maxLength={80}
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cp">Phone number</Label>
              <Input
                id="cp"
                required
                maxLength={40}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "contact-error" : undefined}
                type="tel"
                autoComplete="tel"
                value={form.phone}
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
                placeholder="+91 98765 43210"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cr">Relationship</Label>
              <Input
                id="cr"
                required
                maxLength={60}
                value={form.relation}
                onChange={(event) => setForm({ ...form, relation: event.target.value })}
                placeholder="e.g. Sister, Friend"
              />
            </div>
            {error && (
              <p id="contact-error" role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
          </form>
          <DialogFooter>
            <Button type="submit" form="contact-form">
              Save contact
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={Boolean(removing)}
        onOpenChange={(value) => {
          if (!value) setRemoving(null);
        }}
      >
        <AlertDialogContent className="rounded-3xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Remove {removing?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the contact from this device. Existing journey history is not changed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep contact</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground"
              onClick={() => {
                if (removing)
                  if (
                    !setContacts((previous) =>
                      previous.filter((contact) => contact.id !== removing.id),
                    )
                  )
                    return;
                setRemoving(null);
                toast.success("Contact removed");
              }}
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
