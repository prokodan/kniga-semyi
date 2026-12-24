"use client";
// Ц4 (§12.3): планшет центра раз в минуту сообщает, что он на связи, и узнаёт, не отключили ли его и не закончился ли день. «Показ» и «Чтение»
// спрашивают чаще сами (GET /api/kiosk/show/alive). Во время записи экран не уводим: рассказ останется на планшете, показываем полоску.
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useKiosk } from "@/components/kiosk/KioskContext";
import { KV3 } from "@/components/kiosk/v3";
import { useT } from "@/lib/i18n/client";
import { ask, useLeave } from "./leave";

const PULSE_MS = 60_000;
const NEEDS_DAY = /^\/kiosk\/(queue|new)(\/|$)/;

export function KioskPulse() {
  const { kind } = useKiosk();
  const path = usePathname() ?? "";
  const { t } = useT();
  const leave = useLeave();
  const [gone, setGone] = useState(false);
  const recording = path.startsWith("/kiosk/session/");

  // «Назад» браузера достаёт страницу из памяти, минуя сервер: перечитываем — режим и день решает он
  useEffect(() => {
    if (kind === "off") return;
    const back = (e: PageTransitionEvent) => {
      if (e.persisted) window.location.reload();
    };
    window.addEventListener("pageshow", back);
    return () => window.removeEventListener("pageshow", back);
  }, [kind]);

  useEffect(() => {
    if (kind !== "tablet" || path === "/kiosk/show" || path === "/kiosk/read") return;
    let alive = true;
    const pulse = async () => {
      const r = await ask("/api/kiosk/tablet", undefined, "GET");
      if (!alive) return;
      if (r.status === 401) return recording ? setGone(true) : leave("/kiosk");
      if (r.ok && !r.day && NEEDS_DAY.test(path)) leave("/kiosk/code");
    };
    const id = window.setInterval(() => void pulse(), PULSE_MS);
    const seen = () => {
      if (document.visibilityState === "visible") void pulse(); // планшет разбудили — не ждём минуты
    };
    document.addEventListener("visibilitychange", seen);
    return () => {
      alive = false;
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", seen);
    };
  }, [kind, path, recording, leave]);

  if (!gone || !recording) return null;
  return (
    <div role="alert" className="fixed inset-x-0 top-0 z-50 flex flex-wrap items-center justify-center gap-4 bg-paper p-4 text-elder text-walnut" data-testid="kiosk-gone-band">
      <span>{t("ki.gone.recording")}</span>
      <a href="/kiosk" className={`${KV3.choice} ${KV3.choiceOn} flex-none border-walnut`}>
        {t("ki.gone.next")}
      </a>
    </div>
  );
}
