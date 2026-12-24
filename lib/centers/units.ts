// Ц7 (docs/v3/CENTERS.md §8.1): что появляется на балансе за каждую строку счёта. Цен здесь нет — они в org_prices. Чистый модуль.
import { BALANCE_UNITS, type BalanceUnit } from "@/lib/types";

export type Units = Partial<Record<BalanceUnit, number>>;

/** Цифровая книга: обычная цена и цена «от N в одном счёте» — разные sku одного товара. */
export const isDigital = (sku: string): boolean => /^center\.book(?:\.\d+)?$/.test(sku);

const GIVES: Readonly<Record<string, Units>> = {
  "center.print": { book: 1, print: 1 },
  "center.set": { book: 1, print: 1, audio: 1 },
  // А2: доплата за печать уже записанной книги — цифровая у неё есть
  "center.print.add": { print: 1 },
  "center.audio": { audio: 1 },
  "extra.tale2": { tale: 1 },
  "extra.lang": { lang: 1 },
};

export function givesOf(sku: string): Units | null {
  if (isDigital(sku)) return { book: 1 };
  return Object.hasOwn(GIVES, sku) ? GIVES[sku]! : null;
}

export function unitsOf(lines: readonly { sku: string; qty: number }[]): Units {
  const sum: Units = {};
  for (const l of lines) for (const [u, n] of Object.entries(givesOf(l.sku) ?? {}) as [BalanceUnit, number][]) sum[u] = (sum[u] ?? 0) + n * l.qty;
  return Object.fromEntries(BALANCE_UNITS.flatMap((u) => (sum[u] ? [[u, sum[u]]] : [])));
}
