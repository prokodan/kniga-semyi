// Контракт демо-заказов семьи (I7) — вынесен из app/api/checkout/orders.ts (А3б): адаптеры lib/db/api/checkout/{supabase,sql}.ts
// не импортируют app/**. orders.ts реэкспортирует.
import type { SaveDemoOrder } from "@/lib/payments";
import type { DemoOrder, Uuid } from "@/lib/types";

export interface DemoOrderStore {
  save: SaveDemoOrder;
  /** Уже оплаченный (демо) заказ семьи с тем же продуктом и допами — чтобы не плодить дубли. */
  findPaid(familyId: Uuid, product: DemoOrder["product"], extras: string[]): Promise<DemoOrder | null>;
  /** Последний оплаченный (демо) заказ семьи — для экрана допов. */
  latestPaid(familyId: Uuid): Promise<DemoOrder | null>;
}

/** Допы без повторов и в одном порядке: сравнение заказов не зависит от порядка галочек. */
export function normalizeExtras(extras: string[]): string[] {
  return [...new Set(extras)].sort();
}

export const sameExtras = (a: string[], b: string[]) => {
  const x = normalizeExtras(a);
  const y = normalizeExtras(b);
  return x.length === y.length && x.every((v, i) => v === y[i]);
};
