import { useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Mic, MicOff, Volume2, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

type SpeechResult = { results: ArrayLike<{ 0: { transcript: string } }> };
type Recognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechResult) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
};
type RecognitionConstructor = new () => Recognition;
function recognitionConstructor() {
  const speechWindow = window as unknown as {
    SpeechRecognition?: RecognitionConstructor;
    webkitSpeechRecognition?: RecognitionConstructor;
  };
  return speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
}

export function SpeakButton({ text, className = "" }: { text: string; className?: string }) {
  const { t, locale } = useI18n();
  const [speaking, setSpeaking] = useState(false);
  const speak = () => {
    if (!("speechSynthesis" in window)) {
      toast.error(t("voiceUnsupported"));
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = locale;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  return (
    <Button
      type="button"
      variant="secondary"
      className={className}
      onClick={speak}
      disabled={speaking}
    >
      <Volume2 className="h-4 w-4" />
      {speaking ? "…" : t("speakInstructions")}
    </Button>
  );
}

export function DictationButton({ onText }: { onText: (text: string) => void }) {
  const { t, locale } = useI18n();
  const [listening, setListening] = useState(false);
  const recognition = useRef<Recognition | null>(null);
  useEffect(() => () => recognition.current?.stop(), []);
  const toggle = () => {
    if (listening) {
      recognition.current?.stop();
      setListening(false);
      return;
    }
    const Constructor = recognitionConstructor();
    if (!Constructor) {
      toast.error(t("voiceUnsupported"));
      return;
    }
    const instance = new Constructor();
    instance.lang = locale;
    instance.interimResults = false;
    instance.continuous = false;
    instance.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript;
      if (transcript) onText(transcript);
    };
    instance.onerror = () => {
      setListening(false);
      toast.error(t("voiceUnsupported"));
    };
    instance.onend = () => setListening(false);
    recognition.current = instance;
    try {
      instance.start();
      setListening(true);
    } catch {
      toast.error(t("voiceUnsupported"));
    }
  };
  return (
    <Button
      type="button"
      size="icon"
      variant={listening ? "destructive" : "secondary"}
      className="shrink-0 rounded-full"
      onClick={toggle}
      aria-label={listening ? t("stopListening") : t("listen")}
      aria-pressed={listening}
    >
      {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
    </Button>
  );
}

export function VoiceNavigationButton() {
  const { t, locale } = useI18n();
  const navigate = useNavigate();
  const [listening, setListening] = useState(false);
  const recognition = useRef<Recognition | null>(null);
  useEffect(() => () => recognition.current?.stop(), []);
  const toggle = () => {
    if (listening) {
      recognition.current?.stop();
      setListening(false);
      return;
    }
    const Constructor = recognitionConstructor();
    if (!Constructor) {
      toast.error(t("voiceUnsupported"));
      return;
    }
    const instance = new Constructor();
    instance.lang = locale;
    instance.interimResults = false;
    instance.continuous = false;
    instance.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript?.toLowerCase() ?? "";
      const destination = /sos|एसओएस|emergency/.test(transcript)
        ? "/sos"
        : /journey|यात्रा|प्रवास|பயணம்/.test(transcript)
          ? "/journey"
          : /help|मदद|मदत|உதவி/.test(transcript)
            ? "/help"
            : /companion|साथी|सोबती/.test(transcript)
              ? "/companion"
              : /setting|सेटिंग/.test(transcript)
                ? "/settings"
                : "/";
      void navigate({ to: destination });
      toast.success(transcript);
    };
    instance.onerror = () => {
      setListening(false);
      toast.error(t("voiceUnsupported"));
    };
    instance.onend = () => setListening(false);
    recognition.current = instance;
    try {
      instance.start();
      setListening(true);
    } catch {
      toast.error(t("voiceUnsupported"));
    }
  };
  return (
    <Button type="button" variant="secondary" onClick={toggle} aria-pressed={listening}>
      {listening ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Mic className="h-4 w-4" />}
      {listening ? t("stopListening") : t("voiceNavigation")}
    </Button>
  );
}
