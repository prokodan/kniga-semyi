"use client";
import { useState } from "react";
import { KioskBrandV3 } from "@/components/kiosk/BrandV3";
import { KV3 } from "@/components/kiosk/v3";
import { useEarlyFields } from "@/components/ui/useEarlyFields";
import { useT } from "@/lib/i18n/client";
import { ask, useLeave } from "./leave";

// Ц4 (§12.3 «Подключить»): код из кабинета → планшет закреплён за центром и берёт его оформление и языки.
// code — из адреса, который показал кабинет: остаётся нажать кнопку.
export function ConnectScreen({ code: given = "" }: { code?: string }) {
  const { t } = useT();
  const leave = useLeave();
  const [code, setCode] = useState(given);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [center, setCenter] = useState<string | null>(null);
  const early = useEarlyFields((_, v) => setCode(v));

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !code.trim()) return;
    setBusy(true);
    setError(null);
    const r = await ask("/api/kiosk/tablet/pair", { code });
    if (r.ok) return setCenter(r.center ?? "");
    if (r.error === "already") return leave("/kiosk");
    setBusy(false);
    setError(r.error === "wrong" ? t("ki.connect.wrong") : r.error === "paused" ? t("ki.connect.paused") : t("ki.err.net"));
  }

  return (
    <main className={`${KV3.main} min-h-dvh`} data-testid="kiosk-connect-screen">
      <KioskBrandV3 sub={t("ki.connect.sub")} />
      <div className="flex flex-1 flex-col items-center justify-center gap-8 py-6 text-center">
        {center !== null ? (
          <>
            <h1 className={KV3.h1Sm} data-testid="kiosk-connected">
              {t("ki.connect.done", { center })}
            </h1>
            <p className={KV3.lead}>{t("ki.connect.done.text")}</p>
            <button type="button" onClick={() => leave("/kiosk")} className={KV3.primary}>
              {t("ki.connect.start")}
            </button>
          </>
        ) : (
          <>
            <h1 className={KV3.h1Sm}>{t("ki.connect.title")}</h1>
            <p className={`${KV3.lead} max-w-2xl`}>{t("ki.connect.how")}</p>
            <form onSubmit={(e) => void send(e)} className="flex w-full max-w-lg flex-col gap-5">
              <input
                ref={early}
                data-testid="kiosk-connect-input"
                aria-label={t("ki.connect.title")}
                className={`${KV3.field} min-h-20 text-center font-display text-4xl tracking-[0.2em] uppercase`}
                autoComplete="off"
                autoCapitalize="characters"
                autoCorrect="off"
                spellCheck={false}
                autoFocus
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
              {error && (
                <p role="alert" className={`${KV3.error} text-center`}>
                  {error}
                </p>
              )}
              <button type="submit" disabled={busy || !code.trim()} className={KV3.primary}>
                {t("ki.connect.go")}
              </button>
            </form>
            <a href="/kiosk" className={KV3.quiet}>
              {t("ki.back")}
            </a>
          </>
        )}
      </div>
    </main>
  );
}
