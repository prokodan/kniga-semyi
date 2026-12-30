import "server-only";
// Ц7 (флаг centers_v1): выбор адаптера денег центра — те же правила, что у centerStore (../index.ts): Kysely, иначе память; рядом с
// настоящей базой без DATABASE_URL и в Production — null: цен и баланса нет, вызывающий останавливается.
import { getFamilyStore, type MemoryFamilyStore } from "../../access";
import { bookRepoOrNull } from "../../book";
import { communityStore } from "../../community";
import { memoryPaymentsStore } from "../../payments";
import { familyRegion } from "../../region-scope";
import { sqlFor } from "../../sql";
import { CENTER } from "@/lib/centers/settings";
import { memoryCenterStore } from "../index";
import { MemoryMoneyStore } from "./memory";
import { SqlMoneyStore } from "./sql";
import type { MoneyStore } from "./types";

export * from "./types";
export { MemoryMoneyStore, SqlMoneyStore };

const g = globalThis as { __centerMoneyMemory?: MemoryMoneyStore };

export function moneyStore(): MoneyStore | null {
  const db = sqlFor("centers", familyRegion());
  return db ? new SqlMoneyStore(db) : memoryMoneyStore();
}

export function requireMoneyStore(): MoneyStore {
  const store = moneyStore();
  if (!store) throw new Error("центры (centers_v1) работают только через DATABASE_URL");
  return store;
}

export function memoryMoneyStore(): MemoryMoneyStore | null {
  const center = memoryCenterStore();
  if (!center) return null;
  return (g.__centerMoneyMemory ??= new MemoryMoneyStore(center, {
    async firstChapter(familyId) {
      const rows = (await bookRepoOrNull()?.chapterRows(familyId)) ?? [];
      return rows.filter((r) => r.status === "ready").map((r) => r.created_at).sort()[0] ?? null;
    },
    grant: (familyId, sku = CENTER.bookSku) => memoryPaymentsStore().grant([{ family_id: familyId, sku, source: "org", order_id: null }]),
    has: async (familyId, sku) => memoryPaymentsStore().entitlements.some((e) => e.family_id === familyId && e.sku === sku && !e.revoked_at),
    async revoke(familyId) {
      for (const e of memoryPaymentsStore().entitlements)
        if (e.family_id === familyId && e.sku === CENTER.bookSku && e.source === "org" && !e.revoked_at) Object.assign(e, { revoked_at: new Date().toISOString(), revoke_reason: "center_release" });
    },
    linkOrg: async (familyId, ref) => communityStore()?.linkOrg(familyId, ref),
    families: () => getFamilyStore() as MemoryFamilyStore,
  }));
}
