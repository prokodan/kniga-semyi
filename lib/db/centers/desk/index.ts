import "server-only";
// Ц2 (флаг centers_v1): выбор адаптера — те же правила, что у centerStore (../index.ts): Kysely, иначе память; рядом с настоящей базой
// без DATABASE_URL и в Production — null: никто не вошёл, а не «чужая память».
import { sqlFor } from "../../sql";
import { familyRegion } from "../../region-scope";
import { memoryCenterStore } from "../index";
import { MemoryDeskStore } from "./memory";
import { SqlDeskStore } from "./sql";
import type { DeskStore } from "./types";

export * from "./types";
export { MemoryDeskStore, SqlDeskStore };

const g = globalThis as { __deskMemory?: MemoryDeskStore };

export function deskStore(): DeskStore | null {
  const db = sqlFor("centers", familyRegion());
  return db ? new SqlDeskStore(db) : memoryDeskStore();
}

export function requireDeskStore(): DeskStore {
  const store = deskStore();
  if (!store) throw new Error("центры (centers_v1) работают только через DATABASE_URL");
  return store;
}

export function memoryDeskStore(): MemoryDeskStore | null {
  const center = memoryCenterStore();
  return center ? (g.__deskMemory ??= new MemoryDeskStore(center)) : null;
}
