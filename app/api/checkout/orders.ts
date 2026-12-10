// Демо-заказы семьи (I7): запись в demo_orders, без дублей при повторном нажатии.
// Без базы — память процесса (локально и в тестах), как MemoryFamilyStore в lib/db/access.
// А3б: запросы — lib/db/api/checkout/{supabase,sql}.ts (выбор — lib/db/api); здесь память и точка входа.
import "server-only";
import { randomUUID } from "node:crypto";
import { demoOrderDbStore } from "@/lib/db/api";
import { normalizeExtras, sameExtras, type DemoOrderStore } from "@/lib/db/api/checkout/core";
import type { SaveDemoOrder } from "@/lib/payments";
import type { DemoOrder, Uuid } from "@/lib/types";

export { normalizeExtras, type DemoOrderStore };

export class MemoryDemoOrderStore implements DemoOrderStore {
  orders: DemoOrder[] = [];

  save: SaveDemoOrder = async (row) => {
    const order: DemoOrder = { ...row, extras: normalizeExtras(row.extras), id: randomUUID(), created_at: new Date().toISOString() };
    this.orders.push(order);
    return order.id;
  };

  async findPaid(familyId: Uuid, product: DemoOrder["product"], extras: string[]) {
    const o = this.orders.find((x) => x.family_id === familyId && x.status === "paid_demo" && x.product === product && sameExtras(x.extras, extras));
    return o ? structuredClone(o) : null;
  }

  async latestPaid(familyId: Uuid) {
    const o = this.orders.filter((x) => x.family_id === familyId && x.status === "paid_demo").at(-1);
    return o ? structuredClone(o) : null;
  }
}

const g = globalThis as { __demoOrderStore?: MemoryDemoOrderStore };

export function getDemoOrderStore(): DemoOrderStore {
  const store = demoOrderDbStore(); // А3б: Kysely или supabase-js; null — базы нет
  if (store) return store;
  g.__demoOrderStore ??= new MemoryDemoOrderStore(); // переживает hot-reload в dev
  return g.__demoOrderStore;
}
