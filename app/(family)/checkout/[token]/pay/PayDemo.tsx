"use client";
// S1а: кнопки «страницы оплаты» демо-провайдера: «Оплатить (демо)» / «Отменить» → POST /api/checkout/pay → возврат на сайт.
import { useRouter } from "next/navigation";
import { useState } from "react";
import { buttonCls, MAIN } from "@/components/ui/Button";
import { SHOP_V3 } from "@/components/ui/v3/shop";
import { useT } from "@/lib/i18n/client";

export function PayDemo({
  token,
  orderId,
  status,
  doneHref,
  failHref,
  v3 = false,
}: {
  token: string;
  orderId: string;
  status: string;
  doneHref: string;
  failHref: string;
  /** Д3c: флаг design_v3 — кнопки v3, действия те же */
  v3?: boolean;
}) {
  const { t } = useT();
  const primary = v3 ? SHOP_V3.primary : buttonCls("primary", "lg", `button w-full ${MAIN}`);
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const closed = status !== "created" && status !== "pending";

  async function act(action: "pay" | "cancel") {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout/pay", {
        method: "POST",
        headers: { "content-type": "application/json", "x-family-token": token },
        body: JSON.stringify({ orderId, action }),
      });
      const data = (await res.json().catch(() => ({}))) as { status?: string; message?: string };
      if (!res.ok) throw new Error(data.message ?? t("pay.err.retryDash"));
      router.replace(data.status === "paid" ? doneHref : failHref);
    } catch (e) {
      setError(e instanceof Error ? e.message : t("pay.err.retryDash"));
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
      <button data-testid="pay-demo-confirm" type="button" disabled={busy} onClick={() => void act("pay")} className={primary}>
        {busy ? t("pay.demo.processing") : t("pay.payDemo")}
      </button>
      <button data-testid="pay-demo-cancel" type="button" disabled={busy} onClick={() => void act("cancel")} className={v3 ? SHOP_V3.secondary : buttonCls("secondary", "md", "w-full")}>
        {t("pay.cancel")}
      </button>
      {error && (
        <p role="alert" className="text-center text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
