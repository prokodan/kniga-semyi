// П2 (#1762, флаг price_recheck): пересчёт цены перед оплатой — чистая часть: что изменилось, почему и из какой корзины вышел заказ.
// Сверяет и оформляет заново lib/payments/service.ts (recheck, createOrder), показывают экраны оплаты. Контракт — docs/status/П2.md.
import { COMMUNITY_PCT } from "./catalog";
import { quote, type QuoteInput, type QuoteLine } from "./pricing";

/**
 * Почему цена другая — только то, что семья знает о СВОИХ покупках:
 *   second_used — скидку «вторая книга» уже взяла другая книга; second_gone — первую книгу вернули, скидки нет;
 *   second_new — книга стала второй, скидка появилась; other — прайс, зачёт или скидка Рода (без подробностей).
 */
export const PRICE_WHYS = ["second_used", "second_gone", "second_new", "other"] as const;
export type PriceWhy = (typeof PRICE_WHYS)[number];

export interface PriceChange {
  wasKzt: number;
  nowKzt: number;
  why: PriceWhy;
}

/** Причина: какой расчёт дал бы прежнюю сумму. */
export function whyChanged(input: QuoteInput, wasKzt: number): PriceWhy {
  const at = (paidBooks: number) => quote({ ...input, paidBooks }).amountKzt;
  if (input.paidBooks !== 1 && at(1) === wasKzt) return input.paidBooks === 0 ? "second_gone" : "second_used";
  if (input.paidBooks === 1 && at(0) === wasKzt) return "second_new";
  return "other";
}

/**
 * Корзина, из которой вышел заказ: позиции и код общины. null — в заказе промокод: его скидка забронирована за заказом
 * (lib/payments/promo), цену не пересматриваем. У доплаты и печати после цифры код скрыт за зачётом (rule upgrade / print_credit):
 * остаток скидки ровно в процент общины — это код общины, иначе — промокод.
 */
export function cartOfLines(lines: readonly QuoteLine[]): { items: { sku: string; meta?: Record<string, string> }[]; community: { ref: string; pct: number } | null } | null {
  let community: { ref: string; pct: number } | null = null;
  for (const l of lines) {
    if (l.rule?.startsWith("promo:")) return null;
    if (l.rule?.startsWith("community:")) community = { ref: l.rule.slice("community:".length), pct: COMMUNITY_PCT };
    const rest = l.creditKzt ? l.discountKzt - l.creditKzt - (l.rodCreditKzt ?? 0) : 0;
    if (rest <= 0 || l.centerPrint) continue; // А2: скидку семье центра сервер найдёт сам
    if (rest !== Math.round(((l.unitKzt - l.creditKzt!) * COMMUNITY_PCT) / 100)) return null;
    community ??= { ref: "akcc", pct: COMMUNITY_PCT };
  }
  return { items: lines.map((l) => ({ sku: l.sku, ...(l.meta ? { meta: l.meta } : {}) })), community };
}
