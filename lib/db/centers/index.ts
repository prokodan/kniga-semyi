import "server-only";
// Ц1 (флаг centers_v1, docs/v3/CENTERS.md §3.4): хранилище центров. Новая область — только Kysely (SQL_AREAS.centers, prod: true),
// в базе региона, где живёт центр. Без DATABASE_URL: локально и в e2e — память процесса; в Production или рядом с настоящей базой
// через supabase-js — null: центров нет, вызывающий останавливается (память показала бы «книг нет» вместо ошибки).
import type { MemoryAuthStore } from "@/lib/auth/store";
import { getConsentStore } from "@/lib/consent/store";
import { appEnvRaw } from "@/lib/hosting";
import { getFamilyStore, type MemoryFamilyStore } from "../access";
import { authStore } from "../auth";
import { communityStore } from "../community";
import { getDbOrNullFor } from "../index";
import { memoryPaymentsStore } from "../payments";
import { familyRegion } from "../region-scope";
import { sqlFor } from "../sql";
import { EXAMPLE_ORGS } from "./example";
import { MemoryCenterStore } from "./memory";
import { SqlCenterStore } from "./sql";
import type { CenterStore } from "./types";

export * from "./types";
export { MemoryCenterStore, SqlCenterStore };

const g = globalThis as { __centerMemory?: MemoryCenterStore; __authMemory?: MemoryAuthStore };

export function centerStore(): CenterStore | null {
  const db = sqlFor("centers", familyRegion());
  if (db) return new SqlCenterStore(db);
  return memoryCenterStore();
}

/** То же, но без базы — исключение: для ручек, которым без центра делать нечего. */
export function requireCenterStore(): CenterStore {
  const store = centerStore();
  if (!store) throw new Error("центры (centers_v1) работают только через DATABASE_URL");
  return store;
}

/** Память процесса (локально, e2e, тесты) или null — есть настоящая база. */
export function memoryCenterStore(): MemoryCenterStore | null {
  if (appEnvRaw() === "production" || sqlFor("centers", familyRegion()) || getDbOrNullFor(familyRegion())) return null;
  const store = () => getFamilyStore() as MemoryFamilyStore;
  if (g.__centerMemory) return g.__centerMemory;
  const made = new MemoryCenterStore({
    families: () => store().families,
    create: store,
    ownerOf: (f) => g.__authMemory?.members.find((m) => m.family_id === f && m.role === "owner")?.account_id ?? null,
    setOwner: (f, account) => void authStore()?.claimOwner(f, account, new Date().toISOString()),
    consents: getConsentStore,
    grant: (row) => memoryPaymentsStore().grant([row]),
    invitedBy: async (f) => (await communityStore()?.orgOf(f)) ?? null,
  });
  for (const o of EXAMPLE_ORGS) made.addOrg(o);
  return (g.__centerMemory = made);
}
