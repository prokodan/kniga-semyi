"use client";
// D1 (флаг book_nav): «Оформить · 6 900 ₸» в карточке «Сказка» допов — та же демо-покупка, что раньше была внутри
// страницы сказки (POST /api/extras/tale { action: "buy", kind: "tale2" }; ИИ не зовём). После покупки — страница допов
// с плашкой «Сказка оформлена (демо)» и «К сказке».
import { useT } from "@/lib/i18n/client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatKzt } from "@/lib/payments/plans";
import { SHOP_V3 } from "@/components/ui/v3/shop";

export function TaleBuy({
  token,
  price,
  doneHref,
  label,
  expectKzt,
  v3 = false,
}: {
  token: string;
  price: number;
  doneHref: string;
  /** Ф2: подпись кнопки на экране «Тариф и покупки» */
  label?: string;
  /** Р6б (флаг rod_discount): сумма с экрана — сервер возьмёт ровно её или попросит обновить страницу */
  expectKzt?: number;
  /** Д3c: флаг design_v3 — медная кнопка; покупка та же */
  v3?: boolean;
}) {
  const router = useRouter();
  const { t } = useT();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function buy() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/extras/tale", {
        method: "POST",
        headers: { "content-type": "application/json", "x-family-token": token },
        body: JSON.stringify({ action: "buy", kind: "tale2", ...(expectKzt !== undefined ? { expectKzt } : {}) }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { message?: string } | null;
        throw new Error(data?.message ?? t("tale.err.buy"));
      }
      router.replace(doneHref);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error && e.message !== "Failed to fetch" ? e.message : t("tale.err.net"));
      if (expectKzt !== undefined) router.refresh(); // цена могла измениться — показать новую
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <button data-testid="tale-buy"
        type="button"
        onClick={() => void buy()}
        disabled={busy}
        className={v3 ? SHOP_V3.primary : "button flex min-h-12 items-center justify-center rounded-button bg-seal px-6 py-4 text-elder font-semibold text-paper active:bg-seal-dark disabled:opacity-60"}
      >
        {busy ? t("tale.buying") : (label ?? t("tale.buy", { price: formatKzt(price) }))}
      </button>
      <p className="text-sm text-muted">{t("tale.demo")}</p>
      {error ? (
        <p role="alert" className="text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
