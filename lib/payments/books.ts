// Т3 (флаг payments_v2): что у семьи уже куплено по книге и как новая покупка книги соотносится с купленным.
// Чистый модуль без окружения и базы: его читают и расчёт цены (pricing.ts), и сервис (service.ts), и экран оплаты.
//
// Решения Данила 10.12:
//   • тариф цифры той же книги выше купленного («Короткая» → «Стандарт») — доплата РАЗНИЦЫ цен, это не «вторая книга»;
//   • печать после купленной цифры той же книги — цена печати МИНУС уже уплаченное за цифру (зачёт), не «вторая книга»;
//   • «вторая книга −20 %» — только НОВАЯ книга: другой рассказчик или другая семья того же плательщика.
//
// «Та же книга» — совпадает ключ книги: id рассказчика из meta.storyteller строки заказа; нет ключа — «основная книга
// семьи» (так покупает экран оплаты сегодня). Без базы и аккаунтов ничего больше про «ту же книгу» знать нельзя.
import { findSku, isBookSku } from "./catalog";

/** Уже действующая у семьи книга (одна позиция права на книгу). */
export interface OwnedBook {
  sku: string;
  /** Сколько уплачено именно за эту позицию (после скидок и зачётов) — основа зачёта при печати; подарок — 0 */
  paidKzt: number;
  /** Ключ книги: id рассказчика; null — основная книга семьи */
  book: string | null;
}

export type BookRelation =
  /** Такой книги у семьи ещё нет — обычная покупка (первая или «вторая книга») */
  | { kind: "new" }
  /** Эта книга уже есть в том же или более полном виде — второй раз не продаём */
  | { kind: "owned"; sku: string }
  /** Тариф цифры выше купленного: доплата разницы цен */
  | { kind: "upgrade"; from: string }
  /** Печать при купленной цифре: зачёт уплаченного за цифру */
  | { kind: "print_after_digital"; from: string; creditKzt: number };

/** Ступени цифровых тарифов: больше — полнее. Печать — отдельная ветка (включает цифровую версию). */
const DIGITAL_RANK: Readonly<Record<string, number>> = {
  "book.digital.short": 1,
  "book.digital.standard": 2,
  "book.digital.full": 3,
};

export const isPrintSku = (sku: string): boolean => sku.startsWith("book.print.");
export const isDigitalSku = (sku: string): boolean => sku.startsWith("book.digital.");

/** Ступень цифрового тарифа; неизвестный цифровой SKU — 0 (ниже любого известного). */
export function digitalRank(sku: string): number {
  return DIGITAL_RANK[sku] ?? 0;
}

/**
 * Как покупка книги `sku` (книга `key`) соотносится с тем, что уже куплено.
 * Печать включает цифровую версию, поэтому при купленной печати любая книга той же книги — «уже есть»
 * (ещё один экземпляр — отдельный товар `extra.copy`, он «скоро»).
 */
export function bookRelation(owned: readonly OwnedBook[], sku: string, key: string | null = null): BookRelation {
  if (!isBookSku(sku) || !findSku(sku)) return { kind: "new" };
  const mine = owned.filter((b) => isBookSku(b.sku) && b.book === key);
  if (mine.length === 0) return { kind: "new" };

  const print = mine.find((b) => isPrintSku(b.sku));
  if (print) return { kind: "owned", sku: print.sku };

  const best = mine.reduce((a, b) => (digitalRank(b.sku) > digitalRank(a.sku) ? b : a));
  if (isPrintSku(sku)) {
    // Зачёт — всё, что семья уже заплатила за цифру этой книги (в том числе доплатами за повышение тарифа).
    return { kind: "print_after_digital", from: best.sku, creditKzt: mine.reduce((s, b) => s + b.paidKzt, 0) };
  }
  return digitalRank(sku) <= digitalRank(best.sku) ? { kind: "owned", sku: best.sku } : { kind: "upgrade", from: best.sku };
}

/** Сколько разных книг у семьи (ключ книги — рассказчик): основа правила «вторая книга». */
export function distinctBooks(owned: readonly OwnedBook[]): number {
  return new Set(owned.filter((b) => isBookSku(b.sku)).map((b) => b.book ?? "")).size;
}
