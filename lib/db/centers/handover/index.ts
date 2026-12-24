import "server-only";
// Ц6 (флаг centers_v1): выбор адаптера — те же правила, что у centerStore (../index.ts).
import type { MemoryAuthStore } from "@/lib/auth/store";
import { getFamilyStore, type MemoryFamilyStore } from "../../access";
import { authStore } from "../../auth";
import { memoryPaymentsStore } from "../../payments";
import { familyRegion } from "../../region-scope";
import { sqlFor } from "../../sql";
import { memoryDeskStore } from "../desk";
import { memoryCenterStore } from "../index";
import { MemoryHandoverStore } from "./memory";
import { SqlHandoverStore } from "./sql";
import type { HandoverStore } from "./types";

export * from "./types";
export { MemoryHandoverStore, SqlHandoverStore };

const g = globalThis as { __handoverMemory?: MemoryHandoverStore; __authMemory?: MemoryAuthStore };

export function handoverStore(): HandoverStore | null {
  const db = sqlFor("centers", familyRegion());
  return db ? new SqlHandoverStore(db) : memoryHandoverStore();
}

export function requireHandoverStore(): HandoverStore {
  const store = handoverStore();
  if (!store) throw new Error("центры (centers_v1) работают только через DATABASE_URL");
  return store;
}

export function memoryHandoverStore(): MemoryHandoverStore | null {
  const center = memoryCenterStore();
  const desk = memoryDeskStore();
  if (!center || !desk) return null;
  const families = () => getFamilyStore() as MemoryFamilyStore;
  return (g.__handoverMemory ??= new MemoryHandoverStore(center, {
    families: () => families().families,
    tellers: () => families().storytellers.values(),
    ownerOf: (id) => g.__authMemory?.members.find((m) => m.family_id === id && m.role === "owner")?.account_id ?? null,
    setOwner: async (id, account, at) => (await authStore()?.claimOwner(id, account, at)) === "ok",
    hasAccount: (id) => Boolean(g.__authMemory?.accounts.some((a) => a.id === id)),
    hasBookRight: async (id) => (await memoryPaymentsStore().entitlementsOf(id)).some((e) => !e.revoked_at && e.sku.startsWith("book.")),
    grant: (row) => memoryPaymentsStore().grant([row]),
    tablets: () => desk.tablets,
  }));
}
