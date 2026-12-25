// 2А: что написать на экране оплаты — чистые функции без сервера (их проверяют тесты): цена на карточке тарифа тем же quote(), что
// итог (#1904), уже купленная версия (#1943), код общины, который ничего не дал (#1961), слова при обрыве связи (#1909).
import type { Key, T } from "@/lib/i18n/translate";
import { isLate, isNetError } from "@/lib/net-error";
import { editionItemFor, type OwnedBook } from "./books";
import { skuOfPlan, type PriceBook } from "./catalog";
import { DEFAULT_PLAN_ID, type Plan } from "./plans";
import { isCenterPrintRule, quote, type CenterPrintOffer, type QuoteLine } from "./pricing";
import { rodInputs, type RodView } from "./rod/view";

/** Входы расчёта экрана — одни и те же для итога и для карточек. */
export interface PlanPriceInput {
  book: PriceBook;
  paidBooks: number;
  /** Нет — прежний экран без сведений о купленном */
  owned?: readonly OwnedBook[];
  /** Оплаченные товары — когда книг (owned) не передали: своя же покупка не считается «второй книгой» */
  paidSkus?: readonly string[];
  /** Флаг book_editions: тариф может быть апгрейдом версии */
  editions: boolean;
  community?: { ref: string; pct: number } | null;
  rod?: RodView | null;
  centerPrint?: CenterPrintOffer | null;
}

export interface PlanPrice {
  sku: string;
  /** К оплате сейчас — как в итоге */
  payKzt: number;
  /** Цена прайса */
  fullKzt: number;
  /** За что скидка или зачёт; null — платят цену прайса */
  label: Key | null;
  /** Эта версия у книги уже есть */
  owned: boolean;
}

/** Товар тарифа: версия книги или её апгрейд (как на сервере). */
export const planSku = (planId: string, i: Pick<PlanPriceInput, "owned" | "editions">): string | undefined =>
  (i.editions && i.owned ? editionItemFor(planId, i.owned) : null) ?? skuOfPlan(planId) ?? undefined;

export function planLine(planId: string, i: PlanPriceInput): QuoteLine | null {
  const sku = planSku(planId, i);
  if (!sku) return null;
  return quote({ items: [{ sku }], book: i.book, paidBooks: !i.owned && i.paidSkus?.includes(sku) ? 0 : i.paidBooks, ...(i.owned ? { owned: i.owned } : {}), community: i.community ?? null, ...rodInputs(i.rod), centerPrint: i.centerPrint ?? null }).lines[0] ?? null;
}

/** Подпись зачёта уплаченного. */
export const creditLabel = (rule: string | null): Key => (rule === "upgrade" ? "pay.credit.upgrade" : "pay.credit.digital");

/** Подпись скидки строки (без зачёта и промокода — у них строки свои). */
export function discountLabel(line: Pick<QuoteLine, "rule" | "centerPrint">): Key {
  if (line.rule === "second_book") return "pay.secondBook";
  if (line.rule === "rod") return "pay.rod.book";
  return isCenterPrintRule(line.rule) || line.centerPrint ? "pay.centerPrint" : "pay.community.label";
}

export function planPrice(planId: string, i: PlanPriceInput): PlanPrice | null {
  const line = planLine(planId, i);
  if (!line) return null;
  const label = line.discountKzt <= 0 ? null : (line.creditKzt ?? 0) > 0 ? creditLabel(line.rule) : (line.rodCreditKzt ?? 0) > 0 ? "pay.rod.credit" : discountLabel(line);
  return { sku: line.sku, payKzt: line.totalKzt, fullKzt: line.unitKzt, label, owned: line.rule === "owned" };
}

/** С какого тарифа открыть оплату: из ссылки; иначе «Стандарт»; уже купленное само не выбирается (#1943) — первая доплата, затем печать. */
export function startPlan(plans: readonly Plan[], owned: (planId: string) => boolean, initial?: string): string {
  if (initial && plans.some((p) => p.id === initial)) return initial;
  const usual = plans.find((p) => p.id === DEFAULT_PLAN_ID) ?? plans[0];
  if (usual && !owned(usual.id)) return usual.id;
  return (plans.find((p) => !owned(p.id)) ?? usual)?.id ?? "";
}

/** #1961: код общины принят, но на этой позиции осталась другая, бо́льшая скидка. */
export function communityKept(line: QuoteLine, pct: number): boolean {
  if (line.rule?.startsWith("community:")) return false;
  const credit = line.creditKzt ?? 0;
  if (credit <= 0) return line.discountKzt > 0;
  const rest = line.unitKzt - credit;
  return rest > 0 && ((line.rodCreditKzt ?? 0) > 0 || line.centerPrint === true || line.discountKzt - credit !== Math.round((rest * pct) / 100));
}

/** #2007: оплата, на которую ответа не дождались, могла пройти: сначала проверить, потом платить ещё раз. */
export function payFailText(e: unknown, t: T, fallback: Key, net: Key = "pay.err.net"): string {
  return isLate(e) && !isNetError(e) ? t("act.err.latePay") : payErrorText(e, t, fallback, net);
}

/** #1909: обрыв связи — «Нет связи…» на языке сайта; слова сервера — как есть; ошибку браузера или кода человеку не показываем. */
export function payErrorText(e: unknown, t: T, fallback: Key, net: Key = "pay.err.net"): string {
  if (isNetError(e)) return t(net);
  return e instanceof Error && e.name === "Error" && e.message ? e.message : t(fallback);
}
