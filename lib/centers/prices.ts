// Ц7 (docs/v3/CENTERS.md §8.1): прайс центра и счёт по нему. ЦЕН И ПОРОГОВ ЗДЕСЬ НЕТ: они приходят из org_prices (сказка и язык — из
// обычного прайса). Публичным страницам этот файл брать нельзя: цены центров видит только руководитель (сторож — prices.test.ts).
// Чистый модуль: им же считает итог форма «Купить книги».
import type { OrgInvoiceLine, OrgPriceRow } from "@/lib/types";
import { isDigital } from "./units";

/** Что можно купить; порядок — порядок на экране. */
export const ITEMS = ["book", "print", "set", "audio", "tale", "lang"] as const;
export type ItemKey = (typeof ITEMS)[number];
export type Order = Partial<Record<ItemKey, number>>;

/** Обычные допы: цена та же, что у семьи (prices), а не прайс центров. */
export const EXTRA_SKUS = ["extra.tale2", "extra.lang"] as const;

export interface Tier {
  sku: string;
  amountKzt: number;
  /** Цена действует от стольких штук в одном счёте */
  minQty: number;
}

export interface PriceItem {
  key: ItemKey;
  /** По возрастанию minQty; первая — цена от одной штуки */
  tiers: Tier[];
}

/** Штук одного вида в счёте — не больше: больше обсуждаем лично, а опечатка «1000» не станет счётом. */
export const MAX_QTY = 500;

const KEY: Readonly<Record<string, ItemKey>> = { "center.print": "print", "center.set": "set", "center.audio": "audio", "extra.tale2": "tale", "extra.lang": "lang" };
export const itemOf = (sku: string): ItemKey | null => (isDigital(sku) ? "book" : Object.hasOwn(KEY, sku) ? KEY[sku]! : null);

export const PRINT_SKU = "center.print";
export const SET_SKU = "center.set";

/**
 * П6: печать и комплект в прайсе — по правилам пакета. contract — строки договора этого центра, которые нам подходят; остальным центрам
 * цена общая. null — сейчас не продаём. Строка договора, которая не подошла, общей ценой не подменяется: договорились о другой.
 */
export function withPackage<R extends Pick<OrgPriceRow, "sku" | "amountKzt" | "minQty" | "own">>(rows: readonly R[], common: { print: number | null; set: number | null }, contract: readonly R[]): (R | Pick<OrgPriceRow, "sku" | "amountKzt" | "minQty" | "own">)[] {
  const has = (sku: string) => rows.some((r) => r.own && r.sku === sku);
  const row = (sku: string, amountKzt: number | null) => (amountKzt === null || has(sku) ? [] : [{ sku, amountKzt, minQty: 1, own: false }]);
  return [...rows.filter((r) => r.sku !== PRINT_SKU && r.sku !== SET_SKU), ...contract, ...row(PRINT_SKU, common.print), ...row(SET_SKU, common.set)];
}

/** Прайс для экрана. Нет цены книги от одной штуки — прайса нет (null): счёт не делаем и ничего не выдумываем. */
export function priceList(rows: readonly Pick<OrgPriceRow, "sku" | "amountKzt" | "minQty">[], extras: Readonly<Record<string, number | undefined>> = {}): PriceItem[] | null {
  const all = [...rows.filter((r) => !(EXTRA_SKUS as readonly string[]).includes(r.sku))];
  for (const sku of EXTRA_SKUS) if (extras[sku]) all.push({ sku, amountKzt: extras[sku]!, minQty: 1 });
  const items = ITEMS.flatMap((key): PriceItem[] => {
    const tiers = all.filter((r) => itemOf(r.sku) === key && r.amountKzt > 0).map(({ sku, amountKzt, minQty }) => ({ sku, amountKzt, minQty })).sort((a, b) => a.minQty - b.minQty);
    return tiers[0]?.minQty === 1 ? [{ key, tiers }] : [];
  });
  return items[0]?.key === "book" ? items : null;
}

/** Цена за штуку при таком количестве: действует одна, самая высокая из доступных ступеней. Скидки не складываются. */
export const tierFor = (item: PriceItem, qty: number): Tier => item.tiers.findLast((t) => t.minQty <= qty) ?? item.tiers[0]!;

/** Строки счёта. null — пусто или количество не подходит. Чего нет в прайсе, то не продаётся: тоже null. */
export function orderLines(items: readonly PriceItem[], order: Order, title: (key: ItemKey) => string): OrgInvoiceLine[] | null {
  const lines: OrgInvoiceLine[] = [];
  for (const key of ITEMS) {
    const qty = order[key] ?? 0;
    if (qty === 0) continue;
    const item = items.find((i) => i.key === key);
    if (!item || !Number.isInteger(qty) || qty < 0 || qty > MAX_QTY) return null;
    const tier = tierFor(item, qty);
    lines.push({ sku: tier.sku, title: title(key), qty, unitKzt: tier.amountKzt, totalKzt: tier.amountKzt * qty });
  }
  return lines.length ? lines : null;
}

export const totalOf = (lines: readonly Pick<OrgInvoiceLine, "totalKzt">[]): number => lines.reduce((s, l) => s + l.totalKzt, 0);
