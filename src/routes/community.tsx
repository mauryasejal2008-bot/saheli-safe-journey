import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Megaphone, Sparkles, ThumbsUp, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { headFor, PageHeader, Panel, SimBadge } from "@/components/app/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { categorizeReport } from "@/lib/ai.functions";
import { useLocalStore, uid, SAMPLE_REPORTS, type Report } from "@/lib/store";

export const Route = createFileRoute("/community")({
  head: () => headFor("Community Safety Map", "Report poorly lit streets, broken streetlights and infrastructure concerns."),
  component: Community,
});

const sevColor = { low: "bg-success/15 text-success", medium: "bg-warning/15 text-warning", high: "bg-destructive/15 text-destructive" };

function Community() {
  const [reports, setReports] = useLocalStore<Report[]>("reports", SAMPLE_REPORTS);
  const [form, setForm] = useState({ title: "", description: "", area: "" });
  const [filter, setFilter] = useState<string>("All");
  const cat = useServerFn(categorizeReport);
  const m = useMutation({ mutationFn: cat });

  const counts = reports.reduce<Record<string, number>>((a, r) => ({ ...a, [r.category]: (a[r.category] ?? 0) + 1 }), {});
  const shown = reports.filter((r) => filter === "All" || r.category === filter).sort((a, b) => b.createdAt - a.createdAt);
  const max = Math.max(1, ...Object.values(counts));

  return (
    <div className="space-y-4">
      <PageHeader title="Community Safety" subtitle="Report infrastructure that needs fixing." icon={<Megaphone className="h-5 w-5" />} />
      <Panel>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            m.mutate(
              { data: { title: form.title, description: form.description } },
              {
                onSuccess: (r) => {
                  setReports((p) => [{ id: uid(), ...form, category: r.category, severity: r.severity, createdAt: Date.now(), upvotes: 0 }, ...p]);
                  setForm({ title: "", description: "", area: "" });
                  toast.success(r.ai ? `AI categorised as “${r.category}”` : "Report saved (AI unavailable, set to Other)");
                },
                onError: () => toast.error("Couldn't submit. Try again."),
              },
            );
          }}
        >
          <div className="space-y-1.5"><Label htmlFor="rt">What's the issue?</Label><Input id="rt" required maxLength={200} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Streetlight not working" /></div>
          <div className="space-y-1.5"><Label htmlFor="rd">Details</Label><Textarea id="rd" required maxLength={2000} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Describe the infrastructure problem" /></div>
          <div className="space-y-1.5"><Label htmlFor="ra">Area / landmark</Label><Input id="ra" required value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} placeholder="e.g. Near Gate 2, City Park" /></div>
          <Button type="submit" className="w-full bg-gradient-primary" disabled={m.isPending}>{m.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} Submit & categorise with AI</Button>
          <p className="text-xs text-muted-foreground">Reports describe infrastructure only — no personal details. Saved on this device.</p>
        </form>
      </Panel>

      <Panel>
        <h2 className="mb-3 font-semibold">Issue dashboard</h2>
        <div className="space-y-2">
          {Object.entries(counts).map(([k, v]) => (
            <div key={k} className="text-xs">
              <div className="mb-1 flex justify-between"><span>{k}</span><span className="text-muted-foreground">{v}</span></div>
              <div className="h-2 rounded-full bg-muted"><div className="h-2 rounded-full bg-gradient-primary" style={{ width: `${(v / max) * 100}%` }} /></div>
            </div>
          ))}
        </div>
      </Panel>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {["All", ...Object.keys(counts)].map((c) => (
          <Button key={c} size="sm" variant={filter === c ? "default" : "secondary"} className="shrink-0" onClick={() => setFilter(c)}>{c}</Button>
        ))}
      </div>

      {shown.map((r) => (
        <Panel key={r.id}>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-accent px-2 py-0.5 text-[11px]">{r.category}</span>
            <span className={`rounded-full px-2 py-0.5 text-[11px] capitalize ${sevColor[r.severity]}`}>{r.severity}</span>
            {r.sample && <SimBadge>Sample</SimBadge>}
          </div>
          <h3 className="mt-2 font-semibold">{r.title}</h3>
          <p className="text-sm text-muted-foreground">{r.description}</p>
          <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
            <span className="min-w-0 truncate">{r.area} · {new Date(r.createdAt).toLocaleDateString()}</span>
            <Button size="sm" variant="ghost" onClick={() => setReports((p) => p.map((x) => (x.id === r.id ? { ...x, upvotes: x.upvotes + 1 } : x)))}><ThumbsUp className="h-3.5 w-3.5" /> {r.upvotes}</Button>
          </div>
        </Panel>
      ))}
    </div>
  );
}
