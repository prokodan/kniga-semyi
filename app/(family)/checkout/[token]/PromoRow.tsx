"use client";
// Л1f (флаг promo_v1): строка «Есть промокод?» — общая для оплаты книги (CheckoutForm) и «Добавить язык» (Л8e, A-04, AddLangForm).
// Итог: «Промокод −20 % → −2 980 ₸», «У вас уже скидка больше — оставили её» или «Код не подошёл». Подарок — ссылка на
// «Активировать подарок». Тексты — словарь (lib/i18n/dict/*/pay.ts, #1177).
import Link from "next/link";
import { useT } from "@/lib/i18n/client";
import { formatKzt } from "@/lib/payments/plans";

/** Л1f: ответ сервера о промокоде (lib/payments/promo/checkout.ts → PromoView). */
export interface PromoView {
  code: string;
  label: string;
  applied: boolean;
  discountKzt: number;
  kept: boolean;
  message: string | null;
  gift: boolean;
}

/** Классы подписи, поля и кнопки — вида экрана (прежний или v3). */
export interface PromoRowCls {
  codeLabel: string;
  input: string;
  apply: string;
}

export function PromoRow(p: {
  c: PromoRowCls;
  open: boolean;
  onOpen(): void;
  code: string;
  onCode(v: string): void;
  busy: boolean;
  onApply(): void;
  state: PromoView | null;
  message: string | null;
  giftHref: string;
}) {
  const { t } = useT();
  if (!p.open) {
    return (
      <button type="button" onClick={p.onOpen} className="flex min-h-12 items-center self-start text-ink-soft underline underline-offset-4" data-testid="promo-open">
        {t("pay.promo.open")}
      </button>
    );
  }
  const s = p.state;
  return (
    <div className="flex flex-col gap-2" data-testid="promo-row">
      <label htmlFor="promo-code" className={p.c.codeLabel}>
        {t("pay.promo.label")}
      </label>
      <div className="flex gap-2">
        <input
          id="promo-code"
          type="text"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          value={p.code}
          onChange={(e) => p.onCode(e.target.value)}
          className={p.c.input}
        />
        <button type="button" onClick={p.onApply} disabled={p.busy || !p.code.trim()} className={p.c.apply} data-testid="promo-apply">
          {p.busy ? t("pay.checking") : t("pay.apply")}
        </button>
      </div>
      {s?.applied && (
        <p role="status" className="text-sm text-jade" data-testid="promo-status">
          {t("pay.promo.applied", { label: s.label, amount: formatKzt(s.discountKzt) })}
        </p>
      )}
      {s?.kept && (
        <p role="status" className="text-sm text-ink-soft" data-testid="promo-status">
          {s.message ?? t("api.promo.kept")}
        </p>
      )}
      {s?.gift && (
        <p role="status" className="text-sm text-ink-soft" data-testid="promo-status">
          {t("pay.promo.giftCode")}{" "}
          <Link href={`${p.giftHref}?promo=${encodeURIComponent(s.code)}`} className="text-ink underline underline-offset-4">
            {t("pay.promo.activateGift")}
          </Link>
        </p>
      )}
      {p.message && (
        <p role="alert" className="text-sm text-danger" data-testid="promo-status">
          {p.message}
        </p>
      )}
      <p className="text-sm text-muted">{t("pay.promo.note")}</p>
    </div>
  );
}
