import "server-only";
// Ц4 (флаг centers_v1): выбор адаптера — те же правила, что у centerStore (../index.ts) и deskStore.
import { getKioskStore, type MemoryKioskStore } from "@/app/api/kiosk/_lib/store";
import { familyRegion } from "../../region-scope";
import { sqlFor } from "../../sql";
import { memoryDeskStore } from "../desk";
import { memoryCenterStore } from "../index";
import { MemoryTabletStore } from "./memory";
import { SqlTabletStore } from "./sql";
import type { TabletStore } from "./types";

export * from "./types";
export { MemoryTabletStore, SqlTabletStore };

const g = globalThis as { __tabletMemory?: MemoryTabletStore };

export function tabletStore(): TabletStore | null {
  const db = sqlFor("centers", familyRegion());
  return db ? new SqlTabletStore(db) : memoryTabletStore();
}

export function requireTabletStore(): TabletStore {
  const store = tabletStore();
  if (!store) throw new Error("центры (centers_v1) работают только через DATABASE_URL");
  return store;
}

export function memoryTabletStore(): MemoryTabletStore | null {
  const center = memoryCenterStore();
  const desk = memoryDeskStore();
  return center && desk ? (g.__tabletMemory ??= new MemoryTabletStore(center, desk, () => getKioskStore() as MemoryKioskStore)) : null;
}
