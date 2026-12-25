"use client";

// #630 (б): «Дальше, не ждать» на экране ожидания — запись (RecordFlow) и киоск (KioskSession). Первые ≈ 10 с вместо
// кнопки — индикатор. Компонент живёт, пока открыт экран ожидания: новый ответ — новый отсчёт.
import { useT } from "@/lib/i18n/client";
import { useEffect, useState } from "react";
import { scheduleSkip } from "./wait-skip";

export function WaitSkip(props: { onSkip: () => void; className: string; size?: "elder" | "kiosk" }) {
  const { t } = useT();
  const [shown, setShown] = useState(false);
  useEffect(() => scheduleSkip(() => setShown(true)), []);

  if (!shown) {
    const dot = props.size === "kiosk" ? "size-5" : "size-4";
    return (
      <p data-wait-indicator className="flex min-h-12 items-center justify-center gap-3" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span key={i} className={`inline-block ${dot} motion-safe:animate-pulse rounded-full bg-seal`} style={{ animationDelay: `${i * 300}ms` }} />
        ))}
      </p>
    );
  }
  return (
    <button type="button" onClick={props.onSkip} className={props.className}>
      {t("record.waitSkip")}
    </button>
  );
}
