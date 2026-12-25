"use client";
// D1 (флаг book_nav): «Оформить · 6 900 ₸» в карточке «Сказка» допов — та же демо-покупка, что раньше была внутри
// страницы сказки (POST /api/extras/tale { action: "buy", kind: "tale2" }; ИИ не зовём). После покупки — страница допов
// с плашкой «Сказка оформлена (демо)» и «К сказке».
import { FailNote, SlowNote } from "@/components/ui/form";
import { useT } from "@/lib/i18n/client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatKzt } from "@/lib/payments/plans";
import { answerIn, isLate, isNetError } from "@/lib/net-error";
import { payFailText } from "@/lib/payments/screen";
import { PriceChanged, priceChangeOf, type PriceChange } from "@/components/pay/PriceChanged";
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
  /** Сумма с экрана (флаги rod_discount, price_recheck): сервер возьмёт ровно её, попросит обновить страницу или ответит новой ценой */
  expectKzt?: number;
  /** Д3c: флаг design_v3 — медная кнопка; покупка та же */
  v3?: boolean;
}) {
  const router = useRouter();
  const { t } = useT();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // П2 (#1762): цена изменилась — «было, стало» и оплата только после согласия
  const [change, setChange] = useState<PriceChange | null>(null);

  async function buy() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/extras/tale", {
        method: "POST",
        headers: { "content-type": "application/json", "x-family-token": token },
        body: JSON.stringify({ action: "buy", kind: "tale2", ...(expectKzt !== undefined ? { expectKzt: change ? change.nowKzt : expectKzt } : {}) }),
        signal: answerIn(),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { message?: string } | null;
        const changed = priceChangeOf(res.status, data);
        if (changed) {
          setChange(changed);
          router.refresh();
          setBusy(false);
          return;
        }
        throw new Error(data?.message ?? t("tale.err.buy"));
      }
      const paid = (await res.json().catch(() => null)) as { redirectUrl?: string | null } | null;
      if (paid?.redirectUrl) {
        window.location.assign(paid.redirectUrl); // #1900: страница банка; сказку открывает подтверждённая оплата
        return;
      }
      router.replace(doneHref);
      router.refresh();
    } catch (e) {
      setError(payFailText(e, t, "tale.err.buy", "tale.err.net"));
      // #1909: без сети обновлять страницу нельзя — браузер ушёл бы с неё
      if ((expectKzt !== undefined || isLate(e)) && !isNetError(e)) router.refresh(); // цена могла измениться, а покупка — пройти без ответа (#2007)
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      {change ? <PriceChanged change={change} t={t} v3={v3} /> : null}
      {error ? <FailNote text={error} testId="tale-buy-error" /> : null}
      <SlowNote busy={busy} />
      <button data-testid="tale-buy"
        type="button"
        onClick={() => void buy()}
        disabled={busy}
        className={v3 ? SHOP_V3.primary : "button flex min-h-12 items-center justify-center rounded-button bg-seal px-6 py-4 text-elder font-semibold text-paper active:bg-seal-dark disabled:opacity-60"}
      >
        {busy ? t("tale.buying") : change ? t("tale.buy", { price: formatKzt(change.nowKzt) }) : (label ?? t("tale.buy", { price: formatKzt(price) }))}
      </button>
      <p className="text-sm text-muted">{t("tale.demo")}</p>
    </div>
  );
}
