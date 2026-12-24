import "server-only";
// Ц8 (флаг centers_v1): выбор адаптера — те же правила, что у centerStore (../index.ts).
import { getFamilyStore, type MemoryFamilyStore } from "../../access";
import { familyRegion } from "../../region-scope";
import { sqlFor } from "../../sql";
import { memoryCenterStore } from "../index";
import { MemoryCareStore } from "./memory";
import { SqlCareStore } from "./sql";
import type { CareStore } from "./types";

export * from "./types";
export { MemoryCareStore, SqlCareStore };

const g = globalThis as { __centerCareMemory?: MemoryCareStore };

export function careStore(): CareStore | null {
  const db = sqlFor("centers", familyRegion());
  return db ? new SqlCareStore(db) : memoryCareStore();
}

export function requireCareStore(): CareStore {
  const store = careStore();
  if (!store) throw new Error("центры (centers_v1) работают только через DATABASE_URL");
  return store;
}

export function memoryCareStore(): MemoryCareStore | null {
  const center = memoryCenterStore();
  if (!center) return null;
  const families = () => getFamilyStore() as MemoryFamilyStore;
  return (g.__centerCareMemory ??= new MemoryCareStore(center, {
    family: (id) => families().families.get(id) ?? null,
    tellers: () => families().storytellers.values(),
    stories: () => families().stories.values(),
  }));
}
