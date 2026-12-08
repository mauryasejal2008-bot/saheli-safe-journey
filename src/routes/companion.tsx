import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import {
  HeartHandshake,
  SendHorizonal,
  RotateCcw,
  Phone,
  ShieldCheck,
  Users,
  Siren,
} from "lucide-react";
import { headFor, PageHeader } from "@/components/app/AppShell";
import { DictationButton } from "@/components/app/VoiceControls";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { chatCompanion } from "@/lib/ai.functions";
import { DEFAULT_SETTINGS, useLocalStore, uid, type ChatMsg, type Settings } from "@/lib/store";
import { LANGUAGES, type LanguageCode } from "@/lib/i18n";

export const Route = createFileRoute("/companion")({
  head: () =>
    headFor(
      "AI Safety Companion",
      "Ask safety questions in 12 Indian language options and get calm, practical Gemini guidance.",
    ),
  component: Companion,
});

const basePrompts = [
  "Plan my journey",
  "I feel unsafe",
  "I’m travelling alone",
  "Find nearby help",
  "Safety tips",
];
const prompts: Record<LanguageCode, string[]> = {
  en: basePrompts,
  hi: [
    "मेरी यात्रा की योजना बनाएं",
    "मुझे असुरक्षित महसूस हो रहा है",
    "मैं अकेली यात्रा कर रही हूँ",
    "पास में मदद खोजें",
    "सुरक्षा सुझाव",
  ],
  hinglish: [
    "Meri journey plan karo",
    "Mujhe unsafe feel ho raha hai",
    "Main akeli travel kar rahi hoon",
    "Nearby help dhundo",
    "Safety tips",
  ],
  bn: basePrompts,
  mr: basePrompts,
  ta: basePrompts,
  te: basePrompts,
  kn: basePrompts,
  ml: basePrompts,
  gu: basePrompts,
  pa: basePrompts,
  ur: basePrompts,
};

function Companion() {
  const [messages, setMessages] = useLocalStore<ChatMsg[]>("chat", []);
  const [settings, setSettings] = useLocalStore<Settings>("settings", DEFAULT_SETTINGS);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const chat = useServerFn(chatCompanion);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const generation = useRef(0);
  const mutation = useMutation({ mutationFn: chat });
  const language = settings.language;

  useEffect(() => {
    if (messages.length)
      endRef.current?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
        block: "nearest",
      });
  }, [messages, mutation.isPending]);
  const send = (content: string) => {
    const trimmed = content.trim();
    if (!trimmed || mutation.isPending || trimmed.length > 4000) return;
    const requestGeneration = generation.current;
    const next = [...messages, { id: uid(), role: "user" as const, content: trimmed }];
    if (!setMessages(next)) return;
    setText("");
    setError(null);
    mutation.mutate(
      {
        data: {
          messages: next.slice(-30).map(({ role, content }) => ({ role, content })),
          language,
        },
      },
      {
        onSuccess: (result) => {
          if (generation.current !== requestGeneration) return;
          if (result.error || !result.text.trim())
            setError(result.error || "The companion returned an empty reply. Please retry.");
          else if (
            !setMessages((previous) => [
              ...previous,
              { id: uid(), role: "assistant", content: result.text },
            ])
          )
            setError("The reply could not be saved. Free browser storage and retry.");
        },
        onError: () => {
          if (generation.current === requestGeneration)
            setError("Couldn’t reach the companion. For emergencies call 112.");
        },
      },
    );
  };
  const clear = () => {
    generation.current += 1;
    setMessages([]);
    setError(null);
  };

  return (
    <div className="flex min-h-[calc(100vh-10rem)] flex-col">
      <div className="flex items-start justify-between gap-2">
        <PageHeader
          title="Safety Companion"
          subtitle="Practical multilingual guidance · Powered by Gemini"
          icon={<HeartHandshake className="h-5 w-5" />}
        />
        {messages.length > 0 && (
          <Button size="sm" variant="secondary" onClick={clear}>
            <RotateCcw className="h-4 w-4" /> Clear chat
          </Button>
        )}
      </div>
      <div className="mb-3 grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 rounded-2xl border border-border bg-card p-2">
        <select
          aria-label="Companion language"
          className="h-9 min-w-0 rounded-md border border-input bg-background px-2 text-xs"
          value={language}
          onChange={(event) => {
            generation.current += 1;
            setError(null);
            setSettings((previous) => ({
              ...previous,
              language: event.target.value as LanguageCode,
            }));
          }}
        >
          {LANGUAGES.map((item) => (
            <option key={item.code} value={item.code}>
              {item.native}
            </option>
          ))}
        </select>
        <Link
          to="/circle"
          className="grid h-9 w-9 place-items-center rounded-md text-muted-foreground hover:bg-accent"
          aria-label="Emergency trusted contacts"
        >
          <Users className="h-4 w-4" />
        </Link>
        <a
          href="tel:112"
          className="inline-flex h-9 items-center gap-1 rounded-md bg-destructive/10 px-2 text-xs font-semibold text-destructive"
        >
          <Phone className="h-3.5 w-3.5" /> 112
        </a>
      </div>
      <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
        {prompts[language].map((prompt) => (
          <Button
            variant="secondary"
            disabled={mutation.isPending}
            key={prompt}
            onClick={() => send(prompt)}
            className="shrink-0 rounded-full border border-border bg-card px-3 py-2 text-xs transition-colors hover:border-primary"
          >
            {prompt}
          </Button>
        ))}
      </div>
      <Button asChild variant="destructive" className="mb-3 min-h-11">
        <Link to="/sos">
          <Siren className="h-4 w-4" /> Emergency help — no chat required
        </Link>
      </Button>
      <div className="flex-1 space-y-3">
        {messages.length === 0 && (
          <div className="rounded-3xl border border-border bg-card p-4">
            <p className="text-sm leading-relaxed text-muted-foreground">
              Namaste! Ask about journey planning or staying safe in your selected language. I can’t
              send alerts, track you or predict crime. For immediate help, call 112 without waiting
              for a reply.
            </p>
          </div>
        )}
        {messages.map((message) =>
          message.role === "user" ? (
            <div
              key={message.id}
              className="ms-auto max-w-[85%] rounded-2xl rounded-br-md bg-primary px-4 py-2 text-sm text-primary-foreground"
            >
              {message.content}
            </div>
          ) : (
            <div
              key={message.id}
              className="prose prose-sm prose-invert max-w-none text-sm leading-relaxed [&_li]:my-0.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-1.5 [&_ul]:list-disc [&_ul]:pl-5"
            >
              <ReactMarkdown>{message.content}</ReactMarkdown>
            </div>
          ),
        )}
        {mutation.isPending && (
          <div className="flex gap-1 py-2" aria-label="Companion is typing">
            {[0, 1, 2].map((index) => (
              <span
                key={index}
                className="h-2 w-2 animate-bounce rounded-full bg-primary-glow"
                style={{ animationDelay: `${index * 120}ms` }}
              />
            ))}
          </div>
        )}
        {error && (
          <div role="alert" className="rounded-xl bg-destructive/15 p-3 text-sm text-destructive">
            <p>{error}</p>
            <Button
              variant="secondary"
              size="sm"
              className="mt-2"
              onClick={() => {
                const last = messages.filter((message) => message.role === "user").at(-1);
                if (last) send(last.content);
              }}
            >
              Retry last question
            </Button>
          </div>
        )}
        <div ref={endRef} />
      </div>
      <div className="mt-3 flex items-start gap-2 text-[11px] leading-relaxed text-muted-foreground">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <p>
          Chat is saved on this device; messages are sent to the AI service for responses.{" "}
          <Link to="/settings" className="underline">
            Privacy settings
          </Link>
        </p>
      </div>
      <form
        className="mt-3 flex items-end gap-2 rounded-3xl border border-border bg-card p-2"
        onSubmit={(event) => {
          event.preventDefault();
          send(text);
        }}
      >
        <Textarea
          ref={inputRef}
          rows={1}
          maxLength={4000}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              send(text);
            }
          }}
          placeholder="Type in your language…"
          aria-label="Message"
          className="min-h-10 resize-none border-0 bg-transparent focus-visible:ring-0"
        />
        <DictationButton
          onText={(dictated) =>
            setText((previous) => `${previous}${previous ? " " : ""}${dictated}`)
          }
        />
        <Button
          type="submit"
          size="icon"
          className="shrink-0 rounded-full"
          disabled={!text.trim() || mutation.isPending}
          aria-label="Send"
        >
          <SendHorizonal className="h-4 w-4" />
        </Button>
      </form>
    </div>
  );
}
