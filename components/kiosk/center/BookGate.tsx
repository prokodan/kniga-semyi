"use client";
// Ц4 (docs/v3/CENTERS.md §5.6): прежде чем открыть запись, планшет называет серверу книгу, которую записывает. Дальше сервер пускает
// запросы записи только к ней. Из страницы (GET) это делать нельзя: её может заранее открыть сам браузер.
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { KV3 } from "@/components/kiosk/v3";
import { useT } from "@/lib/i18n/client";
import { ask, useLeave } from "./leave";

export function BookGate({ familyId, children }: { familyId: string; children: ReactNode }) {
  const { t } = useT();
  const leave = useLeave();
  const [state, setState] = useState<"wait" | "on" | "error">("wait");
  const open = useCallback(async () => {
    const r = await ask("/api/kiosk/tablet", { book: familyId });
    if (r.ok) setState("on");
    else if (r.status === 401) leave("/kiosk");
    else setState("error");
  }, [familyId, leave]);
  useEffect(() => {
    const id = window.setTimeout(() => void open(), 0);
    return () => window.clearTimeout(id);
  }, [open]);
  if (state === "on") return <>{children}</>;
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 px-8 text-center">
      <p className={KV3.big} aria-live="polite">
        {t(state === "error" ? "ki.err.net" : "ki.wait")}
      </p>
      {state === "error" && (
        <button type="button" onClick={() => void open()} className={KV3.primary}>
          {t("ki.again")}
        </button>
      )}
    </main>
  );
}
