"use client";
// Ц4 (§12.3 «Код волонтёра»): четыре цифры крупными клавишами. Счёт ошибок держит сервер на строке планшета: перезагрузка его не сбрасывает.
import { useEffect, useState } from "react";
import { KV3 } from "@/components/kiosk/v3";
import { useEarlyFields } from "@/components/ui/useEarlyFields";
import { CENTER } from "@/lib/centers/settings";
import { useT } from "@/lib/i18n/client";
import type { TabletMode } from "@/lib/types";
import { minutesLeft, waitUntil } from "./countdown";
import { ask, useLeave } from "./leave";
import { CenterMark } from "./parts";

const LEN = CENTER.volunteerCodeLength;
const DIGITS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];
const only = (s: string) => s.replace(/\D/g, "").slice(0, LEN);

export function CodeScreen({ next, back, mode, paused }: { next: string; back: string; mode: TabletMode; paused: number | null }) {
  const { t } = useT();
  const leave = useLeave();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [pause, setPause] = useState<{ minutes: number } | null>(paused === null ? null : { minutes: paused });
  const [left, setLeft] = useState(paused ?? 0);
  const [error, setError] = useState<string | null>(null);
  // #1939: минуты убывают сами; срок вышел — снова ввод. Паузу держит сервер: экран, который открылся раньше, её не обойдёт
  useEffect(() => {
    if (!pause) return;
    const until = waitUntil(pause.minutes, Date.now());
    const tick = () => {
      const now = minutesLeft(until, Date.now());
      setLeft(now ?? 0);
      if (now === null) setPause(null);
    };
    const id = window.setInterval(tick, 1000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [pause]);
  const early = useEarlyFields((_, v) => setCode(only(v)));

  async function open(e: React.FormEvent) {
    e.preventDefault();
    if (busy || code.length !== LEN) return;
    setBusy(true);
    setError(null);
    const r = await ask("/api/kiosk/day", { code });
    if (r.ok) return leave(next);
    if (r.status === 401) return leave("/kiosk");
    setBusy(false);
    setCode("");
    if (r.error === "paused") {
      const minutes = r.minutes ?? Math.round(CENTER.badCodesPauseMs / 60_000);
      setLeft(minutes);
      return setPause({ minutes });
    }
    setError(r.error === "wrong" ? t("ki.code.wrong", { n: r.left ?? 0 }) : t("ki.err.net"));
  }

  const key = "press flex min-h-16 items-center justify-center rounded-card-v3 border border-line-dark bg-walnut-soft font-display text-4xl font-bold text-paper active:bg-walnut disabled:opacity-40";
  const add = (d: string) => setCode((c) => only(c + d));

  return (
    <main className={`${KV3.main} min-h-dvh items-center justify-center text-center`} data-testid="kiosk-code">
      <CenterMark />
      <h1 className={KV3.h1Sm}>{t("ki.code.title")}</h1>
      {pause ? (
        <p role="alert" className={`${KV3.error} max-w-2xl text-center`} data-testid="kiosk-code-paused">
          {t("ki.code.paused", { n: left })}
        </p>
      ) : (
        <form onSubmit={(e) => void open(e)} className="flex w-full max-w-md flex-col gap-5">
          <input
            ref={early}
            data-testid="kiosk-code-input"
            aria-label={t("ki.code.title")}
            className={`${KV3.field} min-h-20 text-center font-display text-5xl tracking-[0.6em]`}
            type="password"
            inputMode="none"
            autoComplete="off"
            autoFocus
            value={code}
            onChange={(e) => setCode(only(e.target.value))}
          />
          {error && (
            <p role="alert" className={`${KV3.error} text-center`}>
              {error}
            </p>
          )}
          <div className="grid grid-cols-3 gap-3">
            {DIGITS.map((d) => (
              <button key={d} type="button" onClick={() => add(d)} disabled={busy} className={key}>
                {d}
              </button>
            ))}
            <span />
            <button type="button" onClick={() => add("0")} disabled={busy} className={key}>
              0
            </button>
            <button type="button" onClick={() => setCode((c) => c.slice(0, -1))} disabled={busy || !code} aria-label={t("ki.code.erase")} className={key}>
              ⌫
            </button>
          </div>
          <button type="submit" data-testid="kiosk-code-go" disabled={busy || code.length !== LEN} className={KV3.primary}>
            {t("ki.code.go")}
          </button>
        </form>
      )}
      <p className={`${KV3.soft} max-w-2xl`}>{t("ki.code.where")}</p>
      <a href={back} data-testid="kiosk-code-back" className={KV3.quiet}>
        {t(mode === "show" ? "ki.code.back.show" : mode === "read" ? "ki.code.back.read" : "ki.back")}
      </a>
    </main>
  );
}
