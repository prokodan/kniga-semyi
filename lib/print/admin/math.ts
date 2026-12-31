// П3 (#2163): арифметика экрана цен. Саму цену считает только П1 (printPricing): здесь — разложить сборы на банк и налог и показать прибыль после
// скидки (docs/v3/PRINT.md §3.4): прибыль = выручка × (1 − сборы) − себестоимость.
import type { PriceParts } from "../price";
import type { PriceRule } from "../price/settings";

/** Самая большая скидка семьи — вторая книга. У центра скидка договорная, −10 % за 30 книг. */
export const DEEPEST_BP: Readonly<Record<PriceRule["scope"], number>> = { family: 2_000, center: 1_000 };

export interface Fees {
  bankKzt: number;
  taxKzt: number;
}

/** Сборы одной строкой → банк и налог, по ставкам. Остаток от округления — в налоге: сумма всегда сходится. */
export function splitFees(feesKzt: number, rule: Pick<PriceRule, "acquiringBp" | "turnoverBp" | "vatMode" | "vatBp">, priceKzt: number): Fees {
  const bankKzt = Math.min(feesKzt, Math.round((priceKzt * rule.acquiringBp) / 10_000));
  return { bankKzt, taxKzt: feesKzt - bankKzt };
}

/** Прибыль, если семья заплатит со скидкой: сборы падают вместе с ценой, себестоимость — нет. */
export function profitAfter(o: { priceKzt: number; parts: Pick<PriceParts, "costKzt" | "feesKzt"> }, discountBp: number): { priceKzt: number; profitKzt: number } {
  const keep = (10_000 - discountBp) / 10_000;
  const priceKzt = Math.round(o.priceKzt * keep);
  return { priceKzt, profitKzt: priceKzt - Math.ceil(o.parts.feesKzt * keep) - o.parts.costKzt };
}

/**
 * Прибыль для поля «Наша прибыль», при которой выйдет желаемая цена. Прибыль из profitAt — то, что останется ровно при этой цене; в поле она даёт
 * ту же цену, если цена оканчивается на …900 (шаг и хвост настройки), иначе — ближайшую сверху.
 */
export function fitsTail(priceKzt: number, rule: Pick<PriceRule, "roundStep" | "roundTail">): boolean {
  return rule.roundStep > 0 && (((priceKzt - rule.roundTail) % rule.roundStep) + rule.roundStep) % rule.roundStep === 0;
}
export const nextTail = (priceKzt: number, rule: Pick<PriceRule, "roundStep" | "roundTail">): number =>
  Math.ceil((priceKzt - rule.roundTail) / rule.roundStep) * rule.roundStep + rule.roundTail;
