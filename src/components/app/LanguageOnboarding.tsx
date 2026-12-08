import { useEffect, useState } from "react";
import { Languages } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { LANGUAGES, useI18n, type LanguageCode } from "@/lib/i18n";
import { useLocalStore, type Profile } from "@/lib/store";

export function LanguageOnboarding() {
  const { language, setLanguage, t } = useI18n();
  const [profile, setProfile, ready] = useLocalStore<Profile>("profile", { name: "" });
  const [dismissed, setDismissed] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (ready && !profile.name && !profile.onboardingComplete && !dismissed) setOpen(true);
  }, [ready, profile.name, profile.onboardingComplete, dismissed]);
  const choose = (code: LanguageCode) => setLanguage(code);
  const finish = () => {
    setProfile((previous) => ({ ...previous, onboardingComplete: true }));
    setDismissed(true);
    setOpen(false);
  };
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) finish();
      }}
    >
      <DialogContent className="max-h-[90vh] max-w-[calc(100%-2rem)] overflow-y-auto rounded-3xl">
        <DialogHeader>
          <div className="mb-2 grid h-12 w-12 place-items-center rounded-2xl bg-accent text-primary-glow">
            <Languages className="h-6 w-6" />
          </div>
          <DialogTitle>{t("chooseLanguage")}</DialogTitle>
          <DialogDescription>{t("languageHint")}</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={t("language")}>
          {LANGUAGES.map((item) => (
            <button
              key={item.code}
              role="radio"
              aria-checked={language === item.code}
              onClick={() => choose(item.code)}
              className={`min-h-12 rounded-2xl border px-3 text-start text-sm font-medium transition-colors ${language === item.code ? "border-primary bg-accent text-foreground" : "border-border bg-secondary/35 text-muted-foreground"}`}
            >
              {item.native}
            </button>
          ))}
        </div>
        <Button className="min-h-11 w-full bg-gradient-primary" onClick={finish}>
          {t("continue")}
        </Button>
        <p className="text-[11px] leading-relaxed text-muted-foreground">
          Critical translations are built in for core safety controls; professional regional review
          is recommended before production use.
        </p>
      </DialogContent>
    </Dialog>
  );
}
