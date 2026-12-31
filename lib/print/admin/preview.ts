// П3 (#2163): предпросмотр цены для экрана — 80, 120 и 200 страниц: цена семьи, разбор и прибыль после самой большой скидки. Считает П1
// (printPricing().preview), здесь только раскладываем ответ по столбцам. Без базы и окружения: порт приходит снаружи.
import type { PrintPrice, PrintPricing } from "../price";
import type { PriceRule, TariffTerms } from "../price/settings";
import { DEEPEST_BP, profitAfter, splitFees } from "./math";
import { SAMPLES } from "./samples";
import { CLOSED, reviewWord } from "./words";

export interface PriceBreakdown {
  printKzt: number;
  packagingKzt: number;
  deliveryKzt: number;
  digitalKzt: number;
  bankKzt: number;
  taxKzt: number;
  profitKzt: number;
  /** После самой большой скидки: сколько заплатит семья и что останется нам */
  lowKzt: number;
  lowProfitKzt: number;
}
export interface PriceColumn {
  pages: number;
  state: PrintPrice["state"];
  /** Почему цены нет — словами; null, когда цена есть */
  why: string | null;
  firstKzt: number | null;
  copyKzt: number | null;
  parts: PriceBreakdown | null;
}

const why = (p: PrintPrice): string | null =>
  p.state === "ok" ? null : p.state === "review" ? `уточняем цену: ${reviewWord(p.reason)}` : p.state === "closed" ? `оплата закрыта: ${CLOSED[p.reason]}` : "в эту страну ещё не печатаем";

export async function priceColumns(pricing: Pick<PrintPricing, "preview">, o: { rule: PriceRule; terms?: TariffTerms }): Promise<PriceColumn[]> {
  const { scope, country, kind } = o.rule;
  const rows = await pricing.preview({ scope, country, kind, copies: 1, pages: SAMPLES, rule: o.rule, ...(o.terms ? { terms: o.terms } : {}) });
  return SAMPLES.map((pages, i) => {
    const r = rows[i];
    if (!r) return { pages: pages.total, state: "review", why: reviewWord("other"), firstKzt: null, copyKzt: null, parts: null };
    const { price, parts } = r;
    const first = price.state === "ok" ? price.firstKzt : null;
    // цены нет, а разбор есть («прибыль ниже минимальной») — сумму восстанавливаем из частей: видно, насколько не сошлось
    const paid = first ?? (parts ? parts.costKzt + parts.feesKzt + parts.profitKzt : null);
    const fees = parts && paid !== null ? splitFees(parts.feesKzt, o.rule, paid) : null;
    const low = parts && paid !== null ? profitAfter({ priceKzt: paid, parts }, DEEPEST_BP[scope]) : null;
    return {
      pages: pages.total,
      state: price.state,
      why: why(price),
      firstKzt: first,
      copyKzt: price.state === "ok" ? price.copyKzt : null,
      parts:
        parts && fees && low
          ? { printKzt: parts.printKzt, packagingKzt: parts.packagingKzt, deliveryKzt: parts.deliveryKzt, digitalKzt: parts.digitalKzt, ...fees, profitKzt: parts.profitKzt, lowKzt: low.priceKzt, lowProfitKzt: low.profitKzt }
          : null,
    };
  });
}

/**
 * Прибыль, с которой цена и правда будет желаемой. profitAt округляет до тенге: 11 105,5 → 11 106, а с 11 106 цена 29 900 перескочила бы на
 * 30 900. Поэтому пробуем и на тенге меньше. Ни одна не подошла (цена не на «…900» или вне границ) — отдаём как посчитали.
 */
export async function profitForPrice(pricing: Pick<PrintPricing, "preview">, o: { rule: PriceRule; pages: number; priceKzt: number; profitKzt: number }): Promise<number> {
  for (const profitKzt of [o.profitKzt, o.profitKzt - 1]) {
    if (profitKzt < 0) break;
    const at = (await priceColumns(pricing, { rule: { ...o.rule, profitKzt } })).find((c) => c.pages === o.pages);
    if (at?.firstKzt === o.priceKzt) return profitKzt;
  }
  return o.profitKzt;
}

/** Ответ калькулятора настроек экрану: «сейчас / станет», расчёт по тарифу и обратный расчёт. */
export interface RulePreview {
  now: PriceColumn[] | null;
  next: PriceColumn[];
  /** Что вышло бы по тарифу с этой прибылью — когда выбран другой режим */
  byTariff: PriceColumn[] | null;
  wish: { priceKzt: number; pages: number; profitKzt: number | null; /** Цена не на «…900»: ближайшая сверху */ nextKzt: number | null } | null;
}

/** Почему цены нет — одной фразой на причину: у всех столбцов она одна — без страниц, иначе «Книга в 80 и 120 страниц — …». */
export function priceNotes(columns: readonly PriceColumn[], estimate = false): string[] {
  const by = new Map<string, number[]>();
  for (const c of columns) {
    // прикидка «что вышло бы по тарифу» при фиксированной цене: семьи платят как платили, «оплата закрыта» тут неправда
    const text = estimate ? c.why?.replace(/^оплата закрыта: /, "по тарифу пока не посчитать: ") : c.why;
    if (text) by.set(text, [...(by.get(text) ?? []), c.pages]);
  }
  return [...by].map(([text, pages]) => (pages.length === columns.length ? `${text.charAt(0).toUpperCase()}${text.slice(1)}.` : `Книга в ${pages.join(" и ")} страниц — ${text}.`));
}

/** «Если прибыль 14 000 ₸, книга в 120 страниц стоит 33 900 ₸» — средний столбец. */
export const middle = (c: readonly PriceColumn[]): PriceColumn | null => c[1] ?? c[0] ?? null;
