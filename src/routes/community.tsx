import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import {
  Megaphone,
  Sparkles,
  ThumbsUp,
  Loader2,
  MapPin,
  LocateFixed,
  Camera,
  Trash2,
  WifiOff,
} from "lucide-react";
import { toast } from "sonner";
import { headFor, PageHeader, Panel, SimBadge } from "@/components/app/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { categorizeReport } from "@/lib/ai.functions";
import { useLocalStore, uid, type Report } from "@/lib/store";
import { reportFormSchema } from "@/lib/safety-validation";
import { useGeolocation } from "@/lib/geo";

export const Route = createFileRoute("/community")({
  head: () =>
    headFor(
      "Community Safety",
      "Create private, user-submitted infrastructure reports with optional photos, offline saving and AI categorisation.",
    ),
  component: Community,
});

const severityColor = {
  low: "bg-success/15 text-success",
  medium: "bg-warning/15 text-warning",
  high: "bg-destructive/15 text-destructive",
};
const categories = [
  "Poor lighting",
  "Broken streetlight",
  "Isolated location",
  "Harassment concern",
  "Transport safety",
  "Unsafe infrastructure",
  "Non-functional help point",
  "Incorrect emergency information",
  "Other safety",
];
const defaultCategory = "Poor lighting";
const emptyForm = { title: "", description: "", area: "", category: defaultCategory };

async function compressedPhoto(file: File) {
  if (!file.type.startsWith("image/")) throw new Error("Choose an image file");
  if (file.size > 8 * 1024 * 1024) throw new Error("Choose an image smaller than 8 MB");
  const url = URL.createObjectURL(file);

  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, 1000 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Photo processing is unavailable");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.72);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function Community() {
  const [reports, setReports] = useLocalStore<Report[]>("reports", []);
  const [voted, setVoted] = useLocalStore<string[]>("reportVotes", []);
  const [form, setForm] = useState(emptyForm);
  const [location, setLocation] = useState<{ lat: number; lon: number } | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [formError, setFormError] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [filter, setFilter] = useState("All");
  const geo = useGeolocation();
  const categorize = useServerFn(categorizeReport);
  const mutation = useMutation({ mutationFn: categorize });
  const counts = reports.reduce<Record<string, number>>(
    (result, report) => ({ ...result, [report.category]: (result[report.category] ?? 0) + 1 }),
    {},
  );
  const shown = reports
    .filter((report) => filter === "All" || report.category === filter)
    .sort((a, b) => b.createdAt - a.createdAt);
  const max = Math.max(1, ...Object.values(counts));

  const attachLocation = async () => {
    const next = await geo.request();
    if (next) {
      setLocation({ lat: next.lat, lon: next.lon });
      toast.success("Current location attached");
    }
  };
  const attachPhoto = async (file?: File) => {
    if (!file) return;
    setPhotoError("");
    try {
      setPhoto(await compressedPhoto(file));
    } catch (error) {
      setPhotoError(error instanceof Error ? error.message : "Couldn’t process this photo");
    }
  };
  const saveReport = (result: {
    category: string;
    severity: "low" | "medium" | "high";
    ai: boolean;
  }) => {
    const parsed = reportFormSchema.safeParse(form);
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Check the report details.");
      return;
    }
    setFormError("");
    const report: Report = {
      id: uid(),
      ...parsed.data,
      category: result.ai ? result.category : form.category,
      severity: result.severity,
      createdAt: Date.now(),
      upvotes: 0,
      classification: result.ai ? "ai" : "fallback",
      status: "unverified",
      ...(location ?? {}),
      ...(photo ? { photo } : {}),
    };
    if (!setReports((previous) => [report, ...previous])) return;
    setForm(emptyForm);
    setLocation(null);
    setPhoto(null);
    toast.success(
      result.ai
        ? `AI suggested “${result.category}”`
        : navigator.onLine
          ? "Report saved with your category"
          : "Offline report saved on this device",
    );
  };
  const submit = () => {
    const parsed = reportFormSchema.safeParse(form);
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Check the report details.");
      return;
    }
    setFormError("");
    if (!navigator.onLine) {
      saveReport({ category: form.category, severity: "medium", ai: false });
      return;
    }
    mutation.mutate(
      { data: { title: form.title, description: form.description } },
      {
        onSuccess: (result) => {
          saveReport(result);
          if (!result.ai)
            toast.info(
              "AI categorisation was unavailable. Your report was saved with your selected category.",
            );
        },
        onError: () =>
          toast.error("AI is unavailable. Your draft is still here; retry or save without AI."),
      },
    );
  };
  const toggleVote = (report: Report) => {
    const hasVoted = voted.includes(report.id);
    setVoted((previous) =>
      hasVoted ? previous.filter((id) => id !== report.id) : [...previous, report.id],
    );
    setReports((previous) =>
      previous.map((item) =>
        item.id === report.id
          ? { ...item, upvotes: Math.max(0, item.upvotes + (hasVoted ? -1 : 1)) }
          : item,
      ),
    );
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Community Safety"
        subtitle="User-submitted, unverified reports stored privately on this device."
        icon={<Megaphone className="h-5 w-5" />}
      />
      <Panel>
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="rt">What’s the concern?</Label>
            <Input
              id="rt"
              disabled={mutation.isPending}
              required
              maxLength={200}
              value={form.title}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
              placeholder="e.g. Streetlight not working"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="rc">Category</Label>
            <select
              disabled={mutation.isPending}
              id="rc"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={form.category}
              onChange={(event) => setForm({ ...form, category: event.target.value })}
            >
              {categories.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="rd">Description</Label>
            <Textarea
              id="rd"
              disabled={mutation.isPending}
              required
              maxLength={2000}
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
              placeholder="Describe only what you observed; avoid names, faces and personal details."
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ra">Area / approximate landmark</Label>
            <Input
              id="ra"
              disabled={mutation.isPending}
              required
              maxLength={160}
              value={form.area}
              onChange={(event) => setForm({ ...form, area: event.target.value })}
              placeholder="e.g. Near Gate 2, City Park"
            />
          </div>
          <Button
            type="button"
            variant="secondary"
            className="w-full"
            onClick={() => void attachLocation()}
            disabled={geo.loading || mutation.isPending}
          >
            <LocateFixed className="h-4 w-4" />
            {geo.loading
              ? "Getting location…"
              : location
                ? `Location attached · ${location.lat.toFixed(4)}, ${location.lon.toFixed(4)}`
                : "Attach current location (optional)"}
          </Button>
          <div className="rounded-2xl border border-dashed border-border p-3">
            <Label
              htmlFor="report-photo"
              className="flex cursor-pointer items-center gap-2 text-sm"
            >
              <Camera className="h-4 w-4 text-primary-glow" /> Optional photo
            </Label>
            <Input
              id="report-photo"
              disabled={mutation.isPending}
              type="file"
              accept="image/*"
              className="mt-2"
              onChange={(event) => void attachPhoto(event.target.files?.[0])}
            />
            <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
              Avoid faces, number plates and identifying details. Photos are resized and stored only
              in this browser.
            </p>
            {photoError && (
              <p role="alert" className="mt-2 text-xs text-destructive">
                {photoError}
              </p>
            )}
            {photo && (
              <div className="relative mt-3">
                <img
                  src={photo}
                  alt="Report attachment preview"
                  className="max-h-56 w-full rounded-xl object-cover"
                />
                <Button
                  type="button"
                  size="icon"
                  variant="destructive"
                  className="absolute right-2 top-2"
                  onClick={() => setPhoto(null)}
                  aria-label="Remove photo"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
          {geo.error && (
            <p role="alert" className="text-sm text-destructive">
              {geo.error}
            </p>
          )}
          {formError && (
            <p role="alert" className="text-sm text-destructive">
              {formError}
            </p>
          )}
          <Button
            type="submit"
            className="min-h-11 w-full bg-gradient-primary"
            disabled={mutation.isPending}
          >
            {mutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}{" "}
            Submit & categorise with AI
          </Button>
          <Button
            type="button"
            variant="secondary"
            className="w-full"
            disabled={
              mutation.isPending ||
              !form.title.trim() ||
              !form.description.trim() ||
              !form.area.trim()
            }
            onClick={() => saveReport({ category: form.category, severity: "medium", ai: false })}
          >
            <WifiOff className="h-4 w-4" /> Save without AI (works offline)
          </Button>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Reports and photos stay on this device. With AI categorisation, title and description
            are sent to the AI service. Reports are not officially confirmed danger zones.
          </p>
        </form>
      </Panel>

      {reports.length > 0 && (
        <Panel>
          <h2 className="mb-3 font-semibold">Local issue dashboard</h2>
          <div className="space-y-2">
            {Object.entries(counts).map(([category, count]) => (
              <div key={category} className="text-xs">
                <div className="mb-1 flex justify-between">
                  <span>{category}</span>
                  <span className="text-muted-foreground">{count}</span>
                </div>
                <div className="h-2 rounded-full bg-muted">
                  <div
                    className="h-2 rounded-full bg-gradient-primary"
                    style={{ width: `${(count / max) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Panel>
      )}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {["All", ...Object.keys(counts)].map((category) => (
          <Button
            key={category}
            size="sm"
            variant={filter === category ? "default" : "secondary"}
            className="shrink-0"
            onClick={() => setFilter(category)}
          >
            {category}
          </Button>
        ))}
      </div>
      {reports.length === 0 && (
        <Panel className="py-8 text-center">
          <Megaphone className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-3 font-medium">No local reports yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Submit an observed concern to start your private list.
          </p>
        </Panel>
      )}
      {shown.map((report) => (
        <Panel key={report.id}>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-accent px-2 py-0.5 text-[11px]">
              {report.category}
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] capitalize ${severityColor[report.severity]}`}
            >
              {report.severity} impact estimate
            </span>
            {report.sample && <SimBadge>DEMO MODE</SimBadge>}
          </div>
          <h3 className="mt-3 font-semibold">{report.title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{report.description}</p>
          {report.photo && (
            <img
              src={report.photo}
              alt="User-submitted report attachment"
              className="mt-3 max-h-72 w-full rounded-2xl object-cover"
            />
          )}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-warning/10 px-2 py-1 text-[11px] text-warning">
              {report.status ?? "unverified"}
            </span>
            <select
              aria-label={`Update status for ${report.title}`}
              className="h-8 rounded-md border border-input bg-background px-2 text-xs"
              value={report.status ?? "unverified"}
              onChange={(event) =>
                setReports((previous) =>
                  previous.map((item) =>
                    item.id === report.id
                      ? { ...item, status: event.target.value as NonNullable<Report["status"]> }
                      : item,
                  ),
                )
              }
            >
              <option value="unverified">Unverified</option>
              <option value="needs-review">Needs review</option>
              <option value="resolved">Marked resolved by reporter</option>
            </select>
          </div>
          <p className="mt-2 text-xs text-warning">User-submitted · unverified · device-local</p>
          <div className="mt-2 flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="min-w-0 truncate">
              {report.area} · {new Date(report.createdAt).toLocaleString()}
            </span>
            <Button
              size="sm"
              variant="ghost"
              aria-pressed={voted.includes(report.id)}
              onClick={() => toggleVote(report)}
            >
              <ThumbsUp
                className={`h-3.5 w-3.5 ${voted.includes(report.id) ? "fill-primary" : ""}`}
              />
              {report.upvotes}
            </Button>
          </div>
          {report.lat !== undefined && report.lon !== undefined && (
            <a
              className="mt-2 inline-flex items-center gap-1 text-xs text-primary-glow underline"
              href={`https://www.openstreetmap.org/?mlat=${report.lat}&mlon=${report.lon}#map=18/${report.lat}/${report.lon}`}
              target="_blank"
              rel="noreferrer"
            >
              <MapPin className="h-3.5 w-3.5" /> View submitted location
            </a>
          )}
        </Panel>
      ))}
    </div>
  );
}
