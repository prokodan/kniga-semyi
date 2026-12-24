import "server-only";
// Ц5 (флаг centers_v1): выбор адаптера — те же правила, что у centerStore (../index.ts).
import type { MemoryAuthStore } from "@/lib/auth/store";
import { getFamilyStore, type MemoryFamilyStore } from "../../access";
import { familyRegion } from "../../region-scope";
import { sqlFor } from "../../sql";
import { memoryCenterStore } from "../index";
import { MemoryCenterBooksStore } from "./memory";
import { SqlCenterBooksStore } from "./sql";
import type { CenterBooksStore } from "./types";

export * from "./types";
export { MemoryCenterBooksStore, SqlCenterBooksStore };

const g = globalThis as { __centerBooksMemory?: MemoryCenterBooksStore; __authMemory?: MemoryAuthStore };

export function centerBooksStore(): CenterBooksStore | null {
  const db = sqlFor("centers", familyRegion());
  return db ? new SqlCenterBooksStore(db) : memoryCenterBooksStore();
}

export function requireCenterBooksStore(): CenterBooksStore {
  const store = centerBooksStore();
  if (!store) throw new Error("центры (centers_v1) работают только через DATABASE_URL");
  return store;
}

export function memoryCenterBooksStore(): MemoryCenterBooksStore | null {
  const center = memoryCenterStore();
  if (!center) return null;
  const families = () => getFamilyStore() as MemoryFamilyStore;
  return (g.__centerBooksMemory ??= new MemoryCenterBooksStore(center, {
    family: (id) => families().families.get(id) ?? null,
    tellers: () => families().storytellers.values(),
    stories: () => families().stories.values(),
    ownerOf: (id) => g.__authMemory?.members.find((m) => m.family_id === id && m.role === "owner")?.account_id ?? null,
  }));
}
