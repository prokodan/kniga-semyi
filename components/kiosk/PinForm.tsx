"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useEarlyFields } from "@/components/ui/useEarlyFields";
import { kField, kioskPost, kPrimary } from "./ui";
import { KV3 } from "./v3";
import { cardCls } from "@/components/ui/Card";
import { useT } from "@/lib/i18n/client";
import { errorText } from "@/lib/net-error";

// Вход волонтёра по PIN. Проверка — на сервере (/api/kiosk/login), неверный PIN — без подсказок.
// Д4a (флаг design_v3): v3 — те же поле, ошибка и кнопка, вид тёмного киоска (поле на орехе, медная кнопка).
// Ц4: to — куда после входа (из «Показа» — на главный экран).
export function PinForm({ v3 = false, to = "/kiosk/queue" }: { v3?: boolean; to?: string }) {
  const router = useRouter();
  const { t } = useT();
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // PIN набрали до гидрации: React 19 оставляет цифры в поле, но onChange не зовёт — без этого «Войти» остаётся выключенной (#1243: общий хук)
  const early = useEarlyFields((_, value) => setPin(value));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy || !pin) return;
    setBusy(true);
    setError(null);
    try {
      await kioskPost("/api/kiosk/login", { pin });
      if (to !== "/kiosk/queue") return window.location.assign(to);
      router.replace("/kiosk/queue");
      router.refresh();
    } catch (err) {
      setError(errorText(err, t("ki.err.net"), "PIN не подошёл", t("act.err.late")));
      setPin("");
      setBusy(false);
    }
  }

  if (v3) {
    return (
      <form onSubmit={(e) => void submit(e)} className="flex w-full flex-col gap-5">
        <label className={KV3.label}>
          PIN волонтёра
          <input
            className={`${KV3.field} text-center font-display text-4xl tracking-[0.4em]`}
            ref={early}
            type="password"
            inputMode="numeric"
            autoComplete="off"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            autoFocus
            required
          />
        </label>
        {error && (
          <p role="alert" className={`${KV3.error} text-center`}>
            {error}
          </p>
        )}
        <button type="submit" className={KV3.primary} disabled={busy || !pin}>
          {busy ? "Проверяем…" : "Войти"}
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={(e) => void submit(e)} className="flex w-full max-w-md flex-col gap-5">
      <label className="flex flex-col gap-2 text-elder text-ink-soft">
        PIN волонтёра
        <input
          className={`${kField} text-center font-serif text-4xl tracking-[0.4em]`}
          ref={early}
          type="password"
          inputMode="numeric"
          autoComplete="off"
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          autoFocus
          required
        />
      </label>
      {error && (
        <p role="alert" className={cardCls("paper", "md", "text-center text-elder text-danger", "border-danger/40")}>
          {error}
        </p>
      )}
      <button type="submit" className={kPrimary} disabled={busy || !pin}>
        {busy ? "Проверяем…" : "Войти"}
      </button>
    </form>
  );
}
