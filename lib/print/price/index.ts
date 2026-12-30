import "server-only";
// Порт цены печати (docs/v3/PRINT.md §3). Владелец — П1. П0 оставил договор: по нему П3 (админка), П4 (семья) и П6 (центры) пишут экраны, не
// дожидаясь расчёта. printPricing() = null — расчёта или хранилища нет: оплата печати закрыта, экран говорит спокойное «сейчас не принимаем».
import type { PrintAssignee } from "../orders";
import type { PriceRule, TariffTerms } from "./settings";
import type { PriceMode, PriceScope, PrintKind, PrintPages } from "../types";

/** Из чего сложилась цена, целые тенге. Семье и партнёру не показываем: экран П3, снимок заказа. */
export interface PriceParts {
  printKzt: number;
  packagingKzt: number;
  deliveryKzt: number;
  digitalKzt: number;
  costKzt: number;
  /** НДС и сборы, которые уйдут с этой цены: эквайринг, налог с оборота, НДС */
  feesKzt: number;
  profitKzt: number;
}

export type PriceReview = "below_min" | "above_max" | "low_profit" | "pages" | "other";
/** Почему не продаём: режим «закрыто» · нет действующего тарифа · партнёр на паузе · нет свежего курса */
export type PriceClosed = "mode" | "no_tariff" | "paused" | "no_rate";

export type PrintPrice =
  | {
      state: "ok";
      mode: Exclude<PriceMode, "closed">;
      kind: PrintKind;
      copies: number;
      /** Первый экземпляр, каждый следующий, весь тираж */
      firstKzt: number;
      copyKzt: number;
      totalKzt: number;
    }
  /** «Уточняем цену, ответим за один рабочий день»: оплату не открываем, у нас задача */
  | { state: "review"; reason: PriceReview }
  | { state: "closed"; reason: PriceClosed }
  /** В эту страну ещё не печатаем: «Печать в вашей стране скоро» и «Сообщить мне» */
  | { state: "soon" };

export interface PrintQuote {
  id: string;
  price: PrintPrice;
  expiresAt: string;
  /** Была другая цена: книга изменилась или расчёт истёк — показываем «было / стало» до оплаты */
  beforeKzt: number | null;
}

export interface PriceAsk {
  country: string;
  zone?: string;
  kind: PrintKind;
  copies: number;
}

export interface PrintPricing {
  /** «от N ₸» для публичных страниц: самая тонкая типовая книга вида. null — печать закрыта. */
  from(kind: PrintKind): Promise<number | null>;
  /** «Примерно N ₸» — по типовой книге версии, пока вёрстки нет. */
  estimate(ask: PriceAsk): Promise<PrintPrice>;
  /** Точная цена по собранному файлу; держится quote_days дней. Цену клиент не присылает — только страну, зону, вид и тираж. */
  quote(familyId: string, ask: PriceAsk, fileId: string): Promise<PrintQuote>;
  /** Кому уйдёт заказ страны и вида: первый по приоритету активный партнёр с действующим тарифом. null — печатаем сами или ещё не печатаем. */
  route(country: string, kind: PrintKind): Promise<string | null>;
  /** Кому можно отдать или передать этот заказ печати и на каких условиях (П3). */
  assignees(printOrderId: string): Promise<(PrintAssignee & { name: string })[]>;
  /**
   * Калькулятор и предпросмотр П3: цена и разбор для разных страниц. rule — настройки с экрана, ещё не сохранённые; terms — предложенный тариф;
   * без них — действующие.
   */
  preview(o: { scope: PriceScope; country: string; kind: PrintKind; zone?: string; copies: number; pages: readonly PrintPages[]; rule?: PriceRule; terms?: TariffTerms }): Promise<{ price: PrintPrice; parts: PriceParts | null }[]>;
  /** Обратный расчёт: какая прибыль выйдет при такой цене для семьи. null — тарифа нет или страницы вне него. */
  profitAt(o: { scope: PriceScope; country: string; kind: PrintKind; zone?: string; pages: PrintPages; familyKzt: number; rule?: PriceRule; terms?: TariffTerms }): Promise<number | null>;
}

export const printPricing = (): PrintPricing | null => null;

/** Деньги заказа печати. П3 зовёт отсюда, сам в lib/payments не ходит. */
export interface PrintPayments {
  /** Отменить печать и вернуть деньги за неё: сначала заказ печати → «Отменён», потом возврат. После «В печати» — not_allowed. */
  cancel(o: { printOrderId: string; reason: string; by: string; key: string }): Promise<{ ok: true; refundKzt: number } | { ok: false; code: "not_found" | "not_allowed" | "refund_failed" }>;
}

export const printPayments = (): PrintPayments | null => null;
