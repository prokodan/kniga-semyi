"use client";
// Л1f (флаг promo_v1): код подарка → «Проверить» (что дарят) → «Активировать» → POST /api/checkout/gift. Без оплаты.
import Link from "next/link";
import { useEffect, useState } from "react";
import { answerIn } from "@/lib/net-error";
import { SlowNote } from "@/components/ui/form";
import { buttonCls, MAIN } from "@/components/ui/Button";
import { cardCls } from "@/components/ui/Card";
import { useEarlyFields } from "@/components/ui/useEarlyFields";
import { SHOP_V3 } from "@/components/ui/v3/shop";
import { DeliveryFields, EMPTY_DELIVERY, focusDelivery } from "@/components/pay/DeliveryFields";
import { checkDelivery, type DeliveryField } from "@/lib/payments/delivery";
import { payErrorText, payFailText } from "@/lib/payments/screen";
import { useT } from "@/lib/i18n/client";

/** print — подарили печатную книгу: спросим, куда её отправить (#1910) */
type Gift = { sku: string; title: string; code: string; print?: boolean };

/** #1293: книга аккаунта, для которой можно активировать подарок (token — ссылка этой книги, name — её название). */
export type GiftBook = { token: string; name: string };

export function GiftForm({ token: hereToken, initial, v3 = false, books }: { token: string; initial?: string; v3?: boolean; books?: GiftBook[] }) {
  const { t } = useT();
  // #1293: у аккаунта больше одной книги — подарок для выбранной (по умолчанию — книга этой ссылки)
  const [token, setToken] = useState(hereToken);
  const [code, setCode] = useState(initial ?? "");
  const [gift, setGift] = useState<Gift | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ title: string } | null>(null);
  const [delivery, setDelivery] = useState(EMPTY_DELIVERY);
  const [badDelivery, setBadDelivery] = useState<DeliveryField[]>([]);
  const earlyCode = useEarlyFields<HTMLInputElement>((_, value) => setCode(value)); // код, набранный до загрузки скриптов
  const enc = encodeURIComponent(token);

  async function call(body: Record<string, unknown>) {
    const res = await fetch("/api/checkout/gift", {
      method: "POST",
      headers: { "content-type": "application/json", "x-family-token": token },
      body: JSON.stringify(body),
      signal: answerIn(),
    });
    const data = (await res.json().catch(() => ({}))) as { gift?: Gift; title?: string; status?: string; message?: string };
    return { res, data };
  }

  // код из ссылки — сразу показать, что за подарок (проверяет сервер)
  useEffect(() => {
    if (!initial) return;
    let alive = true;
    void call({ code: initial, preview: true })
      .then(({ res, data }) => {
        if (!alive) return;
        if (res.ok && data.gift) setGift(data.gift);
        else setError(data.message ?? t("api.promo.notValid"));
      })
      .catch((e: unknown) => alive && setError(payErrorText(e, t, "pay.err.server", "pay.err.netShort")));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial]);

  async function check() {
    if (busy || !code.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const { res, data } = await call({ code: code.trim(), preview: true });
      if (!res.ok || !data.gift) throw new Error(data.message ?? t("api.promo.notValid"));
      setGift(data.gift);
    } catch (e) {
      setGift(null);
      setError(payErrorText(e, t, "pay.err.server", "pay.err.netShort")); // #1909: слова браузера («Failed to fetch») не показываем
    } finally {
      setBusy(false);
    }
  }

  async function activate() {
    if (busy || !gift) return;
    const to = gift.print ? checkDelivery(delivery) : null;
    setBadDelivery(to?.bad ?? []);
    if (to?.bad.length) {
      setError(t("api.pay.needDelivery"));
      focusDelivery(to.bad);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const { res, data } = await call({ code: gift.code, ...(to ? { delivery: to.value } : {}) });
      if (!res.ok || data.status !== "paid") throw new Error(data.message ?? t("pay.gift.failed"));
      setDone({ title: data.title ?? gift.title });
    } catch (e) {
      setError(payFailText(e, t, "pay.gift.failed", "pay.err.netShort"));
    } finally {
      setBusy(false);
    }
  }

  const primary = v3 ? SHOP_V3.primary : buttonCls("primary", "lg", `button w-full ${MAIN}`);

  if (done) {
    return (
      <div className="flex flex-col gap-3" data-testid="gift-done">
        <section role="status" className={v3 ? SHOP_V3.cardOwned : cardCls("paper", "md", "flex flex-col gap-1", "border-jade/40")}>
          <p className="text-sm tracking-widest text-jade uppercase">{t("pay.gift.done")}</p>
          <p className={v3 ? SHOP_V3.h3 : "font-serif text-2xl"}>{done.title}</p>
          <p className="text-ink-soft">{t("pay.gift.doneNote")}</p>
        </section>
        <Link href={`/f/${enc}`} className={primary}>
          {t("nav.toBook")}
        </Link>
      </div>
    );
  }

  const choose = books && books.length > 1 && (
    <fieldset className="flex flex-col gap-2" data-testid="gift-books">
      <legend className={v3 ? SHOP_V3.h3 : "font-semibold"}>{t("pay.gift.which")}</legend>
      {books.map((b, i) => (
        <label key={i} className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-card border px-4 py-3 ${b.token === token ? "border-seal bg-paper-deep" : "border-line bg-paper"}`}>
          <input
            type="radio"
            name="gift-book"
            checked={b.token === token}
            onChange={() => {
              setToken(b.token);
              setGift(null); // «уже есть у книги» проверяется для каждой книги заново
              setError(null);
            }}
            className="size-5 accent-seal"
            data-testid={`gift-book-${i}`}
          />
          <span className="font-semibold">{t("pay.gift.bookName", { name: b.name })}</span>
        </label>
      ))}
    </fieldset>
  );

  return (
    <div className="flex flex-col gap-3">
      {choose}
      <label htmlFor="gift-code" className={v3 ? SHOP_V3.h3 : "font-semibold"}>
        {t("pay.gift.code")}
      </label>
      <div className="flex gap-2">
        <input
          ref={earlyCode}
          id="gift-code"
          type="text"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          value={code}
          onChange={(e) => {
            setCode(e.target.value);
            setGift(null);
            setError(null);
          }}
          className={v3 ? SHOP_V3.input : "min-h-12 min-w-0 flex-1 rounded-button border border-line bg-paper px-4 text-ink"}
        />
        <button type="button" onClick={() => void check()} disabled={busy || !code.trim()} className={v3 ? SHOP_V3.secondaryInline : buttonCls("secondary", "md")} data-testid="gift-check">
          {busy && !gift ? t("pay.checking") : t("pay.check")}
        </button>
      </div>
      {gift && (
        <section className={v3 ? SHOP_V3.card : cardCls("paper", "md", "flex flex-col gap-1")} data-testid="gift-preview">
          <span className="flex items-baseline justify-between gap-3">
            <span className="font-semibold">{gift.title}</span>
            <span className="whitespace-nowrap text-jade">{t("pay.free")}</span>
          </span>
          <span className="text-sm text-ink-soft">{t("pay.gift.noPay")}</span>
        </section>
      )}
      {gift?.print && <DeliveryFields value={delivery} onChange={setDelivery} bad={badDelivery} v3={v3} />}
      {error && (
        <p role="alert" className="text-danger">
          {error}
        </p>
      )}
      <SlowNote busy={busy} />
      <button type="button" onClick={() => void activate()} disabled={busy || !gift} className={primary} data-testid="gift-activate">
        {busy && gift ? t("pay.gift.activating") : t("pay.gift.title")}
      </button>
    </div>
  );
}
