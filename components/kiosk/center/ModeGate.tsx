"use client";
// Ц4 (§12.3): «Показ» и «Чтение» начинаются с того, что сервер запомнил режим планшета. Пока не запомнил — книг на экране нет: иначе
// «Назад» вернула бы к спискам без кода.
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { KV3 } from "@/components/kiosk/v3";
import { useT } from "@/lib/i18n/client";
import { ask, useLeave } from "./leave";

export function ModeGate({ mode, ready, children }: { mode: "show" | "read"; ready: boolean; children: ReactNode }) {
  const { t } = useT();
  const leave = useLeave();
  const [state, setState] = useState<"wait" | "on" | "error">(ready ? "on" : "wait");
  const enter = useCallback(async () => {
    const r = await ask("/api/kiosk/mode", { mode });
    if (r.ok) setState("on");
    else if (r.status === 401) leave("/kiosk");
    else setState("error");
  }, [mode, leave]);
  useEffect(() => {
    if (ready) return;
    const id = window.setTimeout(() => void enter(), 0);
    return () => window.clearTimeout(id);
  }, [ready, enter]);
  if (state === "on") return <>{children}</>;
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 px-8 text-center">
      <p className={KV3.big} aria-live="polite">
        {t(state === "error" ? "ki.err.net" : "ki.wait")}
      </p>
      {state === "error" && (
        <button type="button" onClick={() => void enter()} className={KV3.primary}>
          {t("ki.again")}
        </button>
      )}
    </main>
  );
}
