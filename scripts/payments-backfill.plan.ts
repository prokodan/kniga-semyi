// S1а, Р12 «подарить купленное»: план переноса оплаченных демо-заказов (demo_orders, paid_demo) в orders + entitlements.
// Чистые функции без сети — проверяются тестами (scripts/payments-backfill.test.ts). Запуск — scripts/payments-backfill.ts.
//
// Каждый старый заказ → один заказ orders (mode demo, status paid, provider demo, price_version legacy, ключ
// идемпотентности legacy:<id старого заказа> — повтор запуска ничего не дублирует) и права по позициям:
// тариф книги → book.*, доп «Сказка для внуков» → extra.tale, «Сказка 2.0» → extra.tale2, язык → extra.lang.<код>.
// Источник права: демо-семьи (is_demo — Пак, Хан, фикстуры) — demo; остальные — migration.
import { skuTitle } from "@/lib/payments/catalog";
import { legacySkus } from "@/lib/payments/service";
import type { LegacyOrder, NewEntitlement, NewOrder } from "@/lib/payments/store";

export interface BackfillItem {
  legacyId: string;
  familyShort: string;
  order: NewOrder;
  /** order_id подставляется после вставки заказа */
  grants: Omit<NewEntitlement, "order_id">[];
}

export function planBackfill(rows: readonly (LegacyOrder & { is_demo: boolean })[], only: readonly string[] = []): BackfillItem[] {
  return rows
    .filter((r) => only.length === 0 || only.some((p) => r.family_id.startsWith(p)))
    .flatMap((r): BackfillItem[] => {
      const skus = legacySkus(r);
      if (skus.length === 0) return [];
      const source = r.is_demo ? "demo" : "migration";
      const items = skus.map((sku, i) => {
        const amount = i === 0 ? r.amount_kzt : 0; // сумма старого заказа целиком — на первую позицию (как было записано)
        return { sku, title: skuTitle(sku), unitKzt: amount, discountKzt: 0, totalKzt: amount, rule: null };
      });
      return [
        {
          legacyId: r.id,
          familyShort: r.family_id.slice(0, 8),
          order: {
            family_id: r.family_id,
            mode: "demo",
            status: "paid",
            items,
            amount_kzt: r.amount_kzt,
            discount_kzt: 0,
            price_version: "legacy",
            discount_rule: null,
            provider: "demo",
            idempotency_key: `legacy:${r.id}`,
            created_at: r.created_at,
            paid_at: r.paid_at ?? r.created_at,
          },
          grants: skus.map((sku) => ({ family_id: r.family_id, sku, source })),
        },
      ];
    });
}

/** Отчёт без ПД: короткие id семей, SKU и суммы. */
export function planReport(plan: readonly BackfillItem[]): string[] {
  const fams = new Map<string, string[]>();
  for (const p of plan) fams.set(p.familyShort, [...(fams.get(p.familyShort) ?? []), ...p.grants.map((g) => `${g.sku} (${g.source})`)]);
  return [
    `заказов к переносу: ${plan.length}, семей: ${fams.size}, прав: ${plan.reduce((s, p) => s + p.grants.length, 0)}`,
    ...[...fams].map(([f, skus]) => `  ${f}: ${skus.join(", ")}`),
  ];
}
