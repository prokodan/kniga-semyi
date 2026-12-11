import "server-only";
// S1а: выбор адаптера хранилища заказов и прав (как lib/db/bot): Kysely — если область payments идёт путём SQL (флаг
// repo_sql или prod: true в lib/db/sql/areas.ts, и задан DATABASE_URL); иначе supabase-js; без базы — память процесса
// (локально без Supabase и в тестах; переживает горячую перезагрузку в dev).
import { MemoryPaymentsStore, type PaymentsStore } from "@/lib/payments/store";
import { getDbOrNullFor, regionsRouting } from "@/lib/db";
import { familyRegion } from "@/lib/db/region-scope";
import { sqlFor } from "@/lib/db/sql";
import { SqlPaymentsStore } from "./sql";
import { SupabasePaymentsStore } from "./supabase";

const g = globalThis as { __paymentsMemory?: MemoryPaymentsStore };

/** Память процесса (без базы): одна на процесс. */
export function memoryPaymentsStore(): MemoryPaymentsStore {
  return (g.__paymentsMemory ??= new MemoryPaymentsStore());
}

export function paymentsStore(): PaymentsStore {
  const sql = sqlFor("payments", familyRegion());
  // А6-2 (#1114 п. 3, флаг regions_v1): номер заказа — с префиксом региона базы, куда пишется заказ
  if (sql) return new SqlPaymentsStore(sql, regionsRouting() ? { numberRegion: familyRegion() } : {});
  const db = getDbOrNullFor(familyRegion());
  return db ? new SupabasePaymentsStore(db) : memoryPaymentsStore();
}

export { SqlPaymentsStore, SupabasePaymentsStore };
