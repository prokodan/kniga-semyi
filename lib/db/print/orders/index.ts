import "server-only";
// П0: вход в хранилище заказов печати. Новая область — только Kysely; без DATABASE_URL: вне Production — общая память печати
// (../memory.ts), в Production — null (печати через партнёров нет).
import { sqlFor } from "@/lib/db/sql";
import { memoryCareStore } from "@/lib/db/centers/care";
import { memoryPaymentsStore } from "@/lib/db/payments";
import { appEnvRaw } from "@/lib/hosting";
import { refundOnly } from "@/lib/payments/store";
import type { PrintOrderStore } from "@/lib/print/orders";
import { printMemory } from "../memory";
import { MemoryPrintOrders, type CenterHook, type StageHook } from "./memory";
import { SqlPrintOrders } from "./sql";

/** В памяти заказ оплаты — в своём хранилище: правила те же, что markPayment в sql.ts. */
const memoryStage: StageHook = async (orderId, to, at) => {
  const s = memoryPaymentsStore();
  const o = await s.getOrder(orderId);
  if (!o || refundOnly(o)) return false;
  if (to === "sent_to_print") {
    if ((await s.refundsOf(orderId)).some((r) => r.status === "requested")) return false;
    if (o.print_stage) return o.status === "paid" || o.status === "partially_refunded";
  }
  return (await s.setPrintStage(orderId, to === "sent_to_print" ? [null] : [null, "sent_to_print", "shipped"], to, at)) !== null;
};

/** П6: заявка центра в памяти — тоже в своём хранилище. */
const memoryCenter: CenterHook = async (id, to, actor) => (await memoryCareStore()?.followPrint(id, to, actor)) ?? to !== "printing";

export function printOrders(): PrintOrderStore | null {
  const db = sqlFor("print");
  if (db) return new SqlPrintOrders(db);
  if (appEnvRaw() === "production") return null;
  return new MemoryPrintOrders(printMemory(), memoryStage, memoryCenter);
}
