"use client";
// S1а: кнопки «страницы оплаты» демо-провайдера: «Оплатить (демо)» / «Отменить» → POST /api/checkout/pay → возврат на сайт.
import { useRouter } from "next/navigation";
import { useState } from "react";
import { answerIn, isLate } from "@/lib/net-error";
import { FailNote, SlowNote } from "@/components/ui/form";
import { buttonCls, MAIN } from "@/components/ui/Button";
import { SHOP_V3 } from "@/components/ui/v3/shop";
import { PriceChanged, priceChangeOf, type PriceChange } from "@/components/pay/PriceChanged";
import { useT } from "@/lib/i18n/client";
import { formatKzt } from "@/lib/payments/plans";
import { payFailText } from "@/lib/payments/screen";

export function PayDemo({
  token,
  orderId,
  status,
  doneHref,
  failHref,
  expectKzt,
  change: known = null,
  v3 = false,
}: {
  token: string;
  orderId: string;
  status: string;
  doneHref: string;
  failHref: string;
  /** Д3c: флаг design_v3 — кнопки v3, действия те же */
  v3?: boolean;
  /** П2 (#1762, флаг price_recheck): сумма на этой странице; сервер возьмёт ровно её или ответит новой ценой. Нет — как раньше */
  expectKzt?: number;
  /** П2: заказ уже стоит не столько, сколько при оформлении */
  change?: PriceChange | null;
}) {
  const { t } = useT();
  const primary = v3 ? SHOP_V3.primary : buttonCls("primary", "lg", `button w-full ${MAIN}`);
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [late, setLate] = useState<PriceChange | null>(null);
  const change = late ?? known;
  const closed = status !== "created" && status !== "pending";

  async function act(action: "pay" | "cancel") {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout/pay", {
        method: "POST",
        headers: { "content-type": "application/json", "x-family-token": token },
        body: JSON.stringify({ orderId, action, ...(expectKzt !== undefined && action === "pay" ? { expectKzt: change ? change.nowKzt : expectKzt } : {}) }),
        signal: answerIn(),
      });
      const data = (await res.json().catch(() => ({}))) as { status?: string; message?: string; redirectUrl?: string };
      const changed = priceChangeOf(res.status, data);
      if (changed) {
        setLate(changed);
        router.refresh();
        setBusy(false);
        return;
      }
      if (!res.ok) throw new Error(data.message ?? t("pay.err.retryDash"));
      if (data.redirectUrl) {
        window.location.assign(data.redirectUrl);
        return;
      }
      router.replace(data.status === "paid" ? doneHref : failHref);
    } catch (e) {
      setError(payFailText(e, t, "pay.err.retryDash"));
      if (isLate(e)) router.refresh(); // #2007: оплата могла пройти — страница покажет «Оплачено»
      setBusy(false);
    }
  }

  if (closed) {
    return (
      <a href={status === "paid" ? doneHref : failHref} className={primary}>
        {status === "paid" ? t("pay.demo.paidBack") : t("pay.demo.closedBack")}
      </a>
    );
  }
  return (
    <div className="flex flex-col gap-3">
      {change && <PriceChanged change={change} t={t} v3={v3} codeHint />}
      {error && <FailNote text={error} testId="pay-demo-error" />}
      <SlowNote busy={busy} />
      <button data-testid="pay-demo-confirm" type="button" disabled={busy} onClick={() => void act("pay")} className={primary}>
        {busy ? t("pay.demo.processing") : change ? t("pay.price.pay", { price: formatKzt(change.nowKzt) }) : t("pay.payDemo")}
      </button>
      <button data-testid="pay-demo-cancel" type="button" disabled={busy} onClick={() => void act("cancel")} className={v3 ? SHOP_V3.secondary : buttonCls("secondary", "md", "w-full")}>
        {change ? t("pay.price.back") : t("pay.cancel")}
      </button>
    </div>
  );
}
