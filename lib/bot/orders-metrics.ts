// Т3 (#985, флаг payments_v2): метрики бота по новым заказам (orders), а не по demo_orders.
// Только числа: ни id семей, ни токенов, ни адресов. Чистые функции — тест в orders-metrics.test.ts.
import type { ProductMetrics } from "@/lib/analytics/metrics";
import type { PaidBookLine } from "@/lib/payments/store";
import { isDigitalSku } from "@/lib/payments/books";
import { K_MIN } from "./config";

/**
 * Воронка «оплачено» из orders: подменяет шаг paid (число семей когорты с оплаченной книгой).
 * Шаг «paywall» не может быть меньше paid (семья, оплатившая напрямую, прошла и paywall) — иначе в воронке «минус».
 */
export function withOrderFunnel(m: ProductMetrics, paidFamilies: number): ProductMetrics {
  const paid = Math.max(0, Math.floor(paidFamilies));
  return { ...m, funnel: { ...m.funnel, paywall: Math.max(m.funnel.paywall, paid), paid } };
}

/**
 * Средняя цена цифровой книги по оплаченным строкам заказов (без печати, без допов, до зачёта — то, что семья заплатила за книгу).
 * Меньше K_MIN строк — null: по одной-двум покупкам видна конкретная семья; бот откатывается на константу.
 */
export function averageBookPriceKzt(lines: readonly PaidBookLine[]): number | null {
  const digital = lines.filter((l) => isDigitalSku(l.sku) && l.creditKzt === 0 && l.totalKzt > 0);
  if (digital.length < K_MIN) return null;
  return Math.round(digital.reduce((a, l) => a + l.totalKzt, 0) / digital.length);
}
