import "server-only";
// С1 (22.12, флаг country_gate_v1): счётчик показов экрана «пока не открылись» — страна и день, без ПД. Новая область —
// только Kysely (SQL_AREAS.countryGate, prod: true), глобальная часть. Без DATABASE_URL: вне Production — память процесса
// (локально, e2e), в Production — null (не считаем).
import { sqlFor } from "@/lib/db/sql";
import { appEnvRaw } from "@/lib/hosting";
import { SqlCountryGateStore } from "./sql";
import { MemoryCountryGateStore, type CountryGateStore } from "./store";

export { MemoryCountryGateStore, SqlCountryGateStore, type CountryGateStore };

const g = globalThis as { __countryGateMemory?: MemoryCountryGateStore };

export function countryGateStore(): CountryGateStore | null {
  const db = sqlFor("countryGate");
  if (db) return new SqlCountryGateStore(db);
  if (appEnvRaw() === "production") return null;
  return (g.__countryGateMemory ??= new MemoryCountryGateStore());
}
