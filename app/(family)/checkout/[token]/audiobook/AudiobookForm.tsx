"use client";
// А4 (флаг audiobook_v1, #1518): «Оплатить (демо)» → POST /api/families/<токен>/audiobook/buy { kind, lang, promo? }.
// Строка «Есть промокод?» (флаг promo_v1) — расчёт делает сервер ({ …, promo, preview: true }), как у языка книги (AddLangForm).
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { SlowNote } from "@/components/ui/form";
import { buttonCls, MAIN } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import { SHOP_V3 } from "@/components/ui/v3/shop";
import { useT } from "@/lib/i18n/client";
import { formatKzt } from "@/lib/payments/plans";
import { answerIn, isLate, isNetError } from "@/lib/net-error";
import { payErrorText, payFailText } from "@/lib/payments/screen";
import type { AudiobookKind } from "@/lib/payments/audiobook";
import { PriceChanged, priceChangeOf, type PriceChange } from "@/components/pay/PriceChanged";
import { PromoRow, type PromoRowCls, type PromoView } from "../PromoRow";

type PromoState = PromoView & { input: string; amountKzt: number };

const PROMO_CLS: Record<"legacy" | "v3", PromoRowCls> = {
  legacy: { codeLabel: "font-semibold", input: "min-h-12 min-w-0 flex-1 rounded-button border border-line bg-paper px-4 text-ink", apply: buttonCls("secondary", "md") },
  v3: { codeLabel: SHOP_V3.h3, input: SHOP_V3.input, apply: SHOP_V3.secondaryInline },
};

export function AudiobookForm({
  token,
  kind,
  lang,
  name,
  price,
  promo,
  expectKzt,
  v3 = false,
}: {
  token: string;
  kind: AudiobookKind;
  lang: string;
  /** Название языка на языке интерфейса */
  name: string;
  price: string;
  v3?: boolean;
  promo?: { initial?: string; giftHref: string };
  /** Сумма с экрана (флаги rod_discount, price_recheck): сервер возьмёт ровно её, попросит обновить страницу или ответит новой ценой */
  expectKzt?: number;
}) {
  const { t } = useT();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [promoOpen, setPromoOpen] = useState(Boolean(promo?.initial));
  const [promoCode, setPromoCode] = useState(promo?.initial ?? "");
  const [promoState, setPromoState] = useState<PromoState | null>(null);
  const [promoMsg, setPromoMsg] = useState<string | null>(null);
  // код из ссылки проверяется сразу: до ответа платить нельзя — ушла бы полная цена (#1911)
  const [promoBusy, setPromoBusy] = useState(Boolean(promo?.initial));
  // П2 (#1762): цена изменилась — «было, стало»; платим только после согласия (той же кнопкой с новой суммой)
  const [change, setChange] = useState<PriceChange | null>(null);
  const enc = encodeURIComponent(token);
  const url = `/api/families/${enc}/audiobook/buy`;
  const applied = promoState?.applied ? promoState : null;

  async function fetchPromo(v: string): Promise<{ state: PromoState } | { message: string }> {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ kind, lang, promo: v, preview: true }),
        signal: AbortSignal.timeout?.(15_000), // #1911: кнопка ждёт проверку — не вечно
      });
      const data = (await res.json().catch(() => ({}))) as { preview?: { amountKzt: number; promo: PromoView | null }; message?: string };
      const pv = data.preview?.promo;
      if (!res.ok || !pv) return { message: data.message ?? t("api.promo.notValid") };
      return { state: { ...pv, input: v, amountKzt: data.preview!.amountKzt } };
    } catch (e) {
      return { message: payErrorText(e, t, "pay.err.server") };
    }
  }

  const showPromo = (r: { state: PromoState } | { message: string }) => {
    setPromoState("state" in r ? r.state : null);
    setPromoMsg("message" in r ? r.message : null);
  };

  async function applyPromo(value: string) {
    const v = value.trim();
    setPromoState(null);
    setPromoMsg(null);
    setChange(null);
    if (!v || promoBusy) return;
    setPromoBusy(true);
    showPromo(await fetchPromo(v));
    setPromoBusy(false);
  }

  useEffect(() => {
    if (!promo?.initial) return;
    let alive = true;
    void fetchPromo(promo.initial).then((r) => {
      if (!alive) return;
      showPromo(r);
      setPromoBusy(false);
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function pay() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ kind, lang, ...(applied ? { promo: applied.input } : {}), ...(expectKzt !== undefined ? { expectKzt: change ? change.nowKzt : applied ? applied.amountKzt : expectKzt } : {}) }),
        signal: answerIn(),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string; redirectUrl?: string | null };
      const changed = priceChangeOf(res.status, data);
      if (changed) {
        if (applied) showPromo(await fetchPromo(applied.input)); // код мог проиграть новой скидке — итог с ним считает сервер
        setChange(changed);
        router.refresh();
        return;
      }
      if (!res.ok) throw new Error(data.message ?? t("pay.err.retry"));
      if (data.redirectUrl) {
        window.location.assign(data.redirectUrl); // #1900: страница банка; открывает купленное подтверждённая оплата
        return;
      }
      setDone(true);
    } catch (e) {
      setError(payFailText(e, t, "pay.err.retry"));
      if (isNetError(e)) return; // #1909: без сети обновлять страницу нельзя — браузер ушёл бы с неё
      if (applied) showPromo(await fetchPromo(applied.input)); // #1990: код мог перестать действовать — полная цена и причина
      if (expectKzt !== undefined || isLate(e)) router.refresh(); // цена могла измениться, а покупка — пройти без ответа (#2007): страница покажет
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="flex flex-col gap-3">
        <section data-testid="audiobook-done" className={v3 ? SHOP_V3.cardOwned : cardCls("paper", "md", "flex flex-col gap-1", "border-jade/40")}>
          <p className="text-sm tracking-widest text-jade uppercase">{t("ab.pay.paid")}</p>
          <p className="text-ink-soft">{t(`ab.pay.done.${kind}`, { lang: name })}</p>
        </section>
        <Link href={`/f/${enc}`} className={v3 ? SHOP_V3.primary : buttonCls("primary", "lg", `button w-full ${MAIN}`)}>
          {t("ab.pay.toBook")}
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {promo && (
        <PromoRow
          c={PROMO_CLS[v3 ? "v3" : "legacy"]}
          open={promoOpen}
          onOpen={() => setPromoOpen(true)}
          code={promoCode}
          onCode={(v) => {
            setPromoCode(v);
            setPromoState(null);
            setPromoMsg(null);
            setChange(null);
          }}
          busy={promoBusy}
          onApply={() => void applyPromo(promoCode)}
          state={promoState}
          message={promoMsg}
          giftHref={promo.giftHref}
        />
      )}
      {applied && applied.discountKzt > 0 && (
        <p className="flex items-baseline justify-between text-sm" data-testid="promo-line">
          <span className="text-ink-soft">{t("pay.promo.line", { label: applied.label })}</span>
          <span className="text-jade">−{formatKzt(applied.discountKzt)}</span>
        </p>
      )}
      {change && <PriceChanged change={change} t={t} v3={v3} />}
      {error && <p role="alert" className={cardCls("paper", "md", "text-danger", "border-danger/40")}>{error}</p>}
      <SlowNote busy={busy} />
      <button
        data-testid="audiobook-pay"
        type="button"
        onClick={() => void pay()}
        disabled={busy || promoBusy}
        className={v3 ? SHOP_V3.primary : buttonCls("primary", "lg", `w-full ${MAIN}`)}
      >
        {busy ? t("pay.processing") : promoBusy ? t("pay.checking") : t("ab.pay.pay", { price: change ? formatKzt(change.nowKzt) : applied ? formatKzt(applied.amountKzt) : price })}
      </button>
    </div>
  );
}
