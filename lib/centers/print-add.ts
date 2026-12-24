// А2 (docs/v3/CENTERS.md §8.6, решение Данила 24.12.2026): печать к уже записанной книге — доплата разницы. Центр платит цену «Печатной» минус
// то, что за эту книгу уже заплатил. Своей цены у доплаты нет: обе суммы из org_prices и счетов центра. Чистый модуль.
import type { OrgBalanceMove, OrgInvoiceLine } from "@/lib/types";
import { itemOf, tierFor, type PriceItem } from "./prices";
import { givesOf } from "./units";

/** Строка счёта на доплату: на баланс придёт одна печатная книга. */
export const PRINT_ADD_SKU = "center.print.add";

export type BookMove = Pick<OrgBalanceMove, "kind" | "d_available" | "org_book_id" | "link_id" | "invoice_id">;

/** Движения книг центра по порядку, подарочные ссылки этой книги и строки оплаченных счетов. */
export interface BookLedger {
  moves: readonly BookMove[];
  links: readonly string[];
  invoices: Readonly<Record<string, readonly OrgInvoiceLine[]>>;
}

const oneOf = (items: readonly PriceItem[], key: PriceItem["key"]): number | null => {
  const item = items.find((i) => i.key === key);
  return item ? tierFor(item, 1).amountKzt : null;
};

/** Чем пополнился баланс: цена каждой книги из счёта. Книга внутри «Печатной» и комплекта стоит столько же, сколько одна цифровая. */
function lotsOf(lines: readonly OrgInvoiceLine[], single: number): number[] {
  return lines.flatMap((l) => {
    const gives = givesOf(l.sku) ?? {};
    const kzt = Object.keys(gives).length === 1 ? l.unitKzt : Math.min(single, l.unitKzt);
    return gives.book ? Array<number>(gives.book * l.qty).fill(kzt) : [];
  });
}

/**
 * Сколько центр заплатил за книгу. Единицы на балансе одинаковые, поэтому порядок один: первой уходит купленная раньше. Подарок команды и
 * исправление — ноль. Чего в журнале не видно, то ноль: сумм не выдумываем.
 */
export function paidForBook(l: BookLedger, bookId: string, items: readonly PriceItem[]): number {
  const single = oneOf(items, "book") ?? 0;
  const free: number[] = [];
  const held = new Map<string, number>();
  for (const m of l.moves) {
    const key = m.link_id ?? m.org_book_id ?? "";
    if (m.kind === "hold") held.set(key, free.shift() ?? 0);
    else if (m.kind === "release") {
      if (held.has(key)) free.unshift(held.get(key)!);
      held.delete(key);
    } else if (m.d_available > 0) {
      const lots = m.invoice_id ? lotsOf(l.invoices[m.invoice_id] ?? [], single) : [];
      for (let i = 0; i < m.d_available; i++) free.push(lots[i] ?? 0);
    } else if (m.d_available < 0) free.splice(Math.max(0, free.length + m.d_available));
  }
  return [bookId, ...l.links].map((k) => held.get(k)).find((v) => v !== undefined) ?? 0;
}

export interface PrintAdd {
  printKzt: number;
  paidKzt: number;
  addKzt: number;
}

/** null — доплаты нет: за книгу не платили, печати нет в прайсе или разница не положительна. Тогда — обычная покупка «Печатной». */
export function printAddOf(items: readonly PriceItem[], paidKzt: number): PrintAdd | null {
  const printKzt = oneOf(items, "print");
  if (!printKzt || paidKzt <= 0 || paidKzt >= printKzt) return null;
  return { printKzt, paidKzt, addKzt: printKzt - paidKzt };
}
