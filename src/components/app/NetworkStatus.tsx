import { useEffect, useState } from "react";
import { CloudOff, Wifi } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useI18n } from "@/lib/i18n";

export function NetworkStatus() {
  const [online, setOnline] = useState(true);
  const { t } = useI18n();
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
  return (
    <Link
      to="/resources"
      className={`inline-flex min-h-8 items-center gap-1.5 rounded-full border px-2.5 text-[10px] font-semibold ${online ? "border-success/20 bg-success/10 text-success" : "border-warning/30 bg-warning/10 text-warning"}`}
      aria-label={`${online ? t("online") : t("offline")}. ${t("resources")}`}
    >
      {online ? <Wifi className="h-3.5 w-3.5" /> : <CloudOff className="h-3.5 w-3.5" />}
      {online ? t("online") : t("offline")}
    </Link>
  );
}
