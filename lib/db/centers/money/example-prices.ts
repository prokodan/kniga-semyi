// Ц7: прайс центров для запуска БЕЗ базы (локально, e2e, тесты) — зеркало миграции 20261224120000_centers_money.sql, как DEFAULT_ORG_PRICES
// у семей. С базой и в Production цены только из org_prices: этот файл берёт одно хранилище памяти (сторож — lib/centers/prices.test.ts,
// он же сверяет числа с миграцией).
import { PRICE_REF } from "./types";

export interface PriceSeed {
  org_ref: string;
  sku: string;
  amount_kzt: number;
  min_qty: number;
}

export const EXAMPLE_PRICES: readonly PriceSeed[] = [
  { org_ref: PRICE_REF, sku: "center.book", amount_kzt: 11_920, min_qty: 1 },
  { org_ref: PRICE_REF, sku: "center.book.30", amount_kzt: 10_430, min_qty: 30 },
  { org_ref: PRICE_REF, sku: "center.print", amount_kzt: 27_900, min_qty: 1 },
  { org_ref: PRICE_REF, sku: "center.set", amount_kzt: 32_900, min_qty: 1 },
  { org_ref: PRICE_REF, sku: "center.audio", amount_kzt: 5_520, min_qty: 1 },
];
