"use client";
// Ц4 (§12.3 «Готово»): «Спасибо! Ваш рассказ сохранён». Код для семьи (Ц6, HandoverSlot) — сразу, если книга «семье сейчас», иначе по кнопке.
// Через 2 минуты экран закрывается сам: следующий человек не увидит ни имени, ни кода.
import { useCallback, useEffect, useState } from "react";
import { HandoverSlot } from "@/components/kiosk/finish/HandoverSlot";
import { KV3 } from "@/components/kiosk/v3";
import { useT } from "@/lib/i18n/client";
import type { BookPlan } from "@/lib/types";
import { ask, useLeave } from "./leave";

export const DONE_MS = 2 * 60_000;

export function Done({ familyId, plan, saved, message, onMore }: { familyId: string; plan: BookPlan; saved: boolean; message: string | null; onMore: () => void }) {
  const { t } = useT();
  const leave = useLeave();
  const [code, setCode] = useState(plan === "now");
  const close = useCallback(async () => {
    await ask("/api/kiosk/tablet", undefined, "DELETE"); // нет сети — книгу снимет следующая запись или конец дня
    leave("/kiosk", { forgetLang: true });
  }, [leave]);
  useEffect(() => {
    const id = window.setTimeout(() => void close(), DONE_MS);
    return () => window.clearTimeout(id);
  }, [close, code]);
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-8 overflow-y-auto text-center" data-testid="kiosk-done">
      <h1 className="font-display text-5xl leading-tight font-bold break-words text-paper sm:text-6xl">{t(saved ? "ki.done.title" : "ki.done.none")}</h1>
      {message && <p className="text-kiosk text-on-dark">{message}</p>}
      {code && <HandoverSlot familyId={familyId} plan={plan} onDone={() => void close()} />}
      <button type="button" data-testid="kiosk-done-close" onClick={() => void close()} className={KV3.primary}>
        {t("ki.done.close")}
      </button>
      <div className="flex flex-col gap-4 sm:flex-row">
        <button type="button" data-testid="kiosk-more" onClick={onMore} className={KV3.secondary}>
          {t("ki.done.more")}
        </button>
        {!code && (
          <button type="button" data-testid="kiosk-done-code" onClick={() => setCode(true)} className={KV3.secondary}>
            {t("ki.done.code")}
          </button>
        )}
      </div>
      <p className={KV3.soft}>{t("ki.done.auto")}</p>
    </div>
  );
}
