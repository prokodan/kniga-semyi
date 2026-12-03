"use client";

// #630 (б): «Дальше, не ждать» на экране ожидания — запись (RecordFlow) и киоск (KioskSession). С флагом question_voice
// первые ≈ 10 с вместо кнопки — индикатор; без флага кнопка сразу, как было. Компонент живёт, пока открыт экран ожидания:
// новый ответ — новый отсчёт.
import { useEffect, useState } from "react";
import { scheduleSkip, skipShownAtStart } from "./wait-skip";

export function WaitSkip(props: { voice: boolean; onSkip: () => void; className: string; size?: "elder" | "kiosk" }) {
  const [shown, setShown] = useState(() => skipShownAtStart(props.voice));
  useEffect(() => scheduleSkip(props.voice, () => setShown(true)), [props.voice]);

  if (!shown) {
    const dot = props.size === "kiosk" ? "size-5" : "size-4";
    return (
      <p data-wait-indicator className="flex min-h-12 items-center justify-center gap-3" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span key={i} className={`inline-block ${dot} animate-pulse rounded-full bg-seal`} style={{ animationDelay: `${i * 300}ms` }} />
        ))}
      </p>
    );
  }
  return (
    <button type="button" onClick={props.onSkip} className={props.className}>
      Дальше, не ждать
    </button>
  );
}
