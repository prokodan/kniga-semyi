import "server-only";
// П7: вход в хранилище расчётов. Новая область — только Kysely; без DATABASE_URL: вне Production — общая память печати, в Production — null
// (расчётов, предупреждений и писем о печати нет). Демо-заказы в Production в расчёт не входят; на staging и локально других нет — там считаем их.
import { sqlFor } from "@/lib/db/sql";
import { memoryPaymentsStore } from "@/lib/db/payments";
import { appEnvRaw } from "@/lib/hosting";
import type { SettleStore } from "@/lib/print/settle/store";
import { printMemory } from "../memory";
import { MemorySettleStore } from "./memory";
import { SqlSettleStore } from "./sql";

export function settleStore(): SettleStore | null {
  const prod = appEnvRaw() === "production";
  const db = sqlFor("print");
  if (db) return new SqlSettleStore(db, !prod);
  if (prod) return null;
  const hooks = {
    async refunded(orderId: string) {
      const o = await memoryPaymentsStore().getOrder(orderId);
      return o ? { status: o.status, kzt: o.refunded_kzt ?? 0 } : null;
    },
    // семьи из памяти не удаляются: заказ без семьи здесь — выдуманный заказ проверки, отменять его нельзя
    familyExists: async () => true,
  };
  return new MemorySettleStore(printMemory(), hooks, true);
}
