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
export function withOrderFunnel(m: ProductMetrics, paidFamilies: number, orders?: ProductMetrics["orders"]): ProductMetrics {
  const paid = Math.max(0, Math.floor(paidFamilies));
  return { ...m, funnel: { ...m.funnel, paywall: Math.max(m.funnel.paywall, paid), paid }, ...(orders ? { orders } : {}) };
}

/**
 * S3d (#985, #1000): строки оплат окна — живые деньги отдельно от демо (Ф1: демо — отдельной строкой). Меньше K_MIN заказов — «<3» и без суммы:
 * по одной покупке видна конкретная семья.
 */
export function ordersLine(m: ProductMetrics): string | null {
  const o = m.orders;
  if (!o) return null;
  const part = (x: { orders: number; kzt: number }) =>
    x.orders === 0 ? "0" : x.orders < K_MIN ? `&lt;${K_MIN}` : `${x.orders} · ${Math.round(x.kzt).toLocaleString("ru-RU")} ₸`;
  // Ф1 (staging 11.12): демо — своей строкой («демо: N»), живые — как были; в /today, сводке 09:00 и /funnel
  const fams = o.demoFamilies > 0 ? `; демо-семей с книгой в когорте: ${o.demoFamilies < K_MIN ? `&lt;${K_MIN}` : o.demoFamilies}` : "";
  return [`💳 Оплаты: живые ${part(o.live)}`, `🧪 демо: ${part(o.demo)} (в воронку и выручку не входят${fams})`].join("\n");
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
