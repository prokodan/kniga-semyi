import "server-only";
// Л1f (16.12, флаг promo_v1): вход в хранилище промокодов. Новая область — только Kysely (SQL_AREAS.promo, prod: true).
// Без DATABASE_URL: вне Production — память процесса (локально, e2e), в Production — null (промокоды выключены: поле на
// оплате не показывается, админка пишет «База не настроена»).
import { MemoryPromoStore, type PromoStore } from "@/lib/payments/promo/store";
import { sqlFor } from "@/lib/db/sql";
import { appEnvRaw } from "@/lib/hosting";
import { SqlPromoStore } from "./sql";

export { SqlPromoStore };

const g = globalThis as { __promoMemory?: MemoryPromoStore };

export function promoStore(): PromoStore | null {
  const db = sqlFor("promo");
  if (db) return new SqlPromoStore(db);
  if (appEnvRaw() === "production") return null;
  return (g.__promoMemory ??= new MemoryPromoStore());
}
