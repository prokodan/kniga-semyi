// П2 (#1762, флаг price_recheck): «Цена изменилась. Было X, стало Y» — почему и что без согласия не спишем. Кнопку «Оплатить Y» рисует
// сам экран: его же кнопка оплаты с новой суммой. Без хуков — годится и серверной странице, и форме.
import { cardCls } from "@/components/ui/Card";
import { SHOP_V3 } from "@/components/ui/v3/shop";
import type { T } from "@/lib/i18n/translate";
import { formatKzt } from "@/lib/payments/plans";
import { PRICE_WHYS, type PriceChange, type PriceWhy } from "@/lib/payments/recheck";

export type { PriceChange };

/** Ответ ручки оплаты: новая цена, если отказ — из-за неё. */
export function priceChangeOf(status: number, data: unknown): PriceChange | null {
  const d = data as { error?: unknown; price?: { wasKzt?: unknown; nowKzt?: unknown; why?: unknown } } | null;
  if (status !== 409 || d?.error !== "price_changed" || typeof d.price?.wasKzt !== "number" || typeof d.price.nowKzt !== "number") return null;
  const why = PRICE_WHYS.includes(d.price.why as PriceWhy) ? (d.price.why as PriceWhy) : "other";
  return { wasKzt: d.price.wasKzt, nowKzt: d.price.nowKzt, why };
}

export function PriceChanged({ change, t, v3 = false, codeHint = false }: { change: PriceChange; t: T; v3?: boolean; /** Страница после выбора: код вводят, вернувшись к заказу */ codeHint?: boolean }) {
  return (
    <div role="alert" data-testid="price-changed" data-why={change.why} className={v3 ? SHOP_V3.note : cardCls("deep", "md", "text-ink-soft", "border-gold/50")}>
      <strong className={v3 ? "text-walnut" : "text-ink"}>{t("pay.price.title")}</strong>
      <p className={v3 ? "text-lg text-walnut" : "text-lg text-ink"}>{t("pay.price.line", { was: formatKzt(change.wasKzt), now: formatKzt(change.nowKzt) })}</p>
      <p>
        {t(`pay.price.why.${change.why}`)} {t("pay.price.confirm")}
      </p>
      {codeHint ? <p>{t("pay.price.codeHint")}</p> : null}
    </div>
  );
}
