import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Users, Pencil, Trash2, Plus } from "lucide-react";
import { toast } from "sonner";
import { headFor, PageHeader, Panel } from "@/components/app/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useLocalStore, uid, type Contact } from "@/lib/store";

export const Route = createFileRoute("/circle")({
  head: () => headFor("Trusted Circle", "Manage the people you trust to receive your safety alerts."),
  component: Circle,
});

const empty = { name: "", phone: "", relation: "" };

function Circle() {
  const [contacts, setContacts] = useLocalStore<Contact[]>("contacts", []);
  const [editing, setEditing] = useState<Contact | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(empty);

  const openFor = (c: Contact | null) => {
    setEditing(c);
    setForm(c ? { name: c.name, phone: c.phone, relation: c.relation } : empty);
    setOpen(true);
  };

  return (
    <div className="space-y-4">
      <PageHeader title="Trusted Circle" subtitle="Stored only on this device." icon={<Users className="h-5 w-5" />} />
      <Button className="w-full bg-gradient-primary" onClick={() => openFor(null)}><Plus className="h-4 w-4" /> Add contact</Button>
      {contacts.length === 0 && <Panel className="text-center text-sm text-muted-foreground">No contacts yet. Add someone you trust.</Panel>}
      {contacts.map((c) => (
        <Panel key={c.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <div className="min-w-0">
            <p className="truncate font-semibold">{c.name}</p>
            <p className="truncate text-xs text-muted-foreground">{c.relation} · {c.phone}</p>
            <label className="mt-2 flex items-center gap-2 text-xs">
              <Switch checked={c.trusted} onCheckedChange={(v) => setContacts((p) => p.map((x) => (x.id === c.id ? { ...x, trusted: v } : x)))} aria-label={`Alert ${c.name}`} />
              Receives alerts
            </label>
          </div>
          <div className="flex gap-1">
            <Button size="icon" variant="ghost" aria-label={`Edit ${c.name}`} onClick={() => openFor(c)}><Pencil className="h-4 w-4" /></Button>
            <Button size="icon" variant="ghost" aria-label={`Remove ${c.name}`} onClick={() => { setContacts((p) => p.filter((x) => x.id !== c.id)); toast("Contact removed"); }}><Trash2 className="h-4 w-4 text-destructive" /></Button>
          </div>
        </Panel>
      ))}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Edit contact" : "Add contact"}</DialogTitle></DialogHeader>
          <form
            id="contact-form"
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (editing) setContacts((p) => p.map((x) => (x.id === editing.id ? { ...x, ...form } : x)));
              else setContacts((p) => [...p, { id: uid(), ...form, trusted: true }]);
              setOpen(false);
              toast.success(editing ? "Contact updated" : "Contact added");
            }}
          >
            <div className="space-y-1.5"><Label htmlFor="cn">Name</Label><Input id="cn" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div className="space-y-1.5"><Label htmlFor="cp">Phone</Label><Input id="cp" required type="tel" pattern="[0-9+\- ]{6,16}" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            <div className="space-y-1.5"><Label htmlFor="cr">Relation</Label><Input id="cr" required value={form.relation} onChange={(e) => setForm({ ...form, relation: e.target.value })} placeholder="e.g. Sister, Friend" /></div>
          </form>
          <DialogFooter><Button type="submit" form="contact-form">Save</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
