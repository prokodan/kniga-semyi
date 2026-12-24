// Ц7: счёт без базы — выбор цены и сверка остатка с журналом. Одинаков у обоих адаптеров.
import type { OrgPriceRow } from "@/lib/types";

/** Свои цены центра главнее общих; строки уже идут от новых к старым. */
export function bestPrices(rows: readonly { org_ref: string; sku: string; amount_kzt: number; min_qty: number }[], orgId: string): OrgPriceRow[] {
  const best = new Map<string, OrgPriceRow>();
  for (const own of [true, false])
    for (const r of rows) if ((r.org_ref === orgId) === own && !best.has(r.sku)) best.set(r.sku, { sku: r.sku, amountKzt: r.amount_kzt, minQty: r.min_qty, own });
  return [...best.values()];
}

type Rest = { org_id: string; unit: string; available: number; held: number };
export function countMismatches(rows: readonly Rest[], log: readonly Rest[]): number {
  const key = (r: Rest) => `${r.org_id}:${r.unit}`;
  const sum = new Map(log.map((r) => [key(r), r]));
  const bad = rows.filter((r) => (sum.get(key(r))?.available ?? 0) !== r.available || (sum.get(key(r))?.held ?? 0) !== r.held).length;
  const have = new Set(rows.map(key));
  return bad + log.filter((r) => !have.has(key(r)) && (r.available !== 0 || r.held !== 0)).length;
}
