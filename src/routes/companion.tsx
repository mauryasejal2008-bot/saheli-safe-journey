import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { HeartHandshake, SendHorizonal, RotateCcw } from "lucide-react";
import { headFor, PageHeader } from "@/components/app/AppShell";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { chatCompanion } from "@/lib/ai.functions";
import { useLocalStore, uid, type ChatMsg } from "@/lib/store";

export const Route = createFileRoute("/companion")({
  head: () => headFor("AI Safety Companion", "Ask safety questions in Hindi or English and get calm, practical guidance."),
  component: Companion,
});

const SUGGEST = ["Tips for travelling alone at night", "मुझे कैब में असुरक्षित लग रहा है, क्या करूँ?", "How do I prepare for a late-night commute?"];

function Companion() {
  const [msgs, setMsgs] = useLocalStore<ChatMsg[]>("chat", []);
  const [text, setText] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const chat = useServerFn(chatCompanion);
  const ref = useRef<HTMLTextAreaElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const m = useMutation({ mutationFn: chat });

  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); ref.current?.focus(); }, [msgs, m.isPending]);

  const send = (content: string) => {
    if (!content.trim() || m.isPending) return;
    const next = [...msgs, { id: uid(), role: "user" as const, content: content.trim() }];
    setMsgs(next);
    setText("");
    setErr(null);
    m.mutate(
      { data: { messages: next.slice(-30).map(({ role, content }) => ({ role, content })) } },
      {
        onSuccess: (r) => (r.error ? setErr(r.error) : setMsgs((p) => [...p, { id: uid(), role: "assistant", content: r.text }])),
        onError: () => setErr("Couldn't reach the companion. For emergencies call 112."),
      },
    );
  };

  return (
    <div className="flex min-h-[calc(100vh-9rem)] flex-col">
      <div className="flex items-start justify-between">
        <PageHeader title="Safety Companion" subtitle="Hindi · English · Powered by Gemini" icon={<HeartHandshake className="h-5 w-5" />} />
        {msgs.length > 0 && <Button size="sm" variant="secondary" onClick={() => setMsgs([])}><RotateCcw className="h-4 w-4" /> Clear chat</Button>}
      </div>
      <div className="flex-1 space-y-3">
        {msgs.length === 0 && (
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Namaste! Ask me anything about staying safe. I can't send alerts or predict crime.</p>
            {SUGGEST.map((s) => (
              <button key={s} onClick={() => send(s)} className="block w-full rounded-2xl border border-border bg-card p-3 text-left text-sm hover:border-primary">{s}</button>
            ))}
          </div>
        )}
        {msgs.map((x) =>
          x.role === "user" ? (
            <div key={x.id} className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-primary px-4 py-2 text-sm text-primary-foreground">{x.content}</div>
          ) : (
            <div key={x.id} className="prose prose-sm prose-invert max-w-none text-sm leading-relaxed [&_li]:my-0.5 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-1.5"><ReactMarkdown>{x.content}</ReactMarkdown></div>
          ),
        )}
        {m.isPending && <div className="flex gap-1 py-2" aria-label="Companion is typing">{[0, 1, 2].map((i) => <span key={i} className="h-2 w-2 animate-bounce rounded-full bg-primary-glow" style={{ animationDelay: `${i * 120}ms` }} />)}</div>}
        {err && <p className="rounded-xl bg-destructive/15 p-3 text-sm text-destructive">{err}</p>}
        <div ref={end} />
      </div>
      <form className="sticky bottom-24 mt-4 flex items-end gap-2 rounded-3xl border border-border bg-card p-2" onSubmit={(e) => { e.preventDefault(); send(text); }}>
        <Textarea ref={ref} rows={1} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(text); } }} placeholder="Type in Hindi or English…" aria-label="Message" className="min-h-10 resize-none border-0 bg-transparent focus-visible:ring-0" />
        <Button type="submit" size="icon" className="shrink-0 rounded-full" disabled={!text.trim() || m.isPending} aria-label="Send"><SendHorizonal className="h-4 w-4" /></Button>
      </form>
    </div>
  );
}
