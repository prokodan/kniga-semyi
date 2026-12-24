import "server-only";
// Ц3 (флаг centers_v1): выбор адаптера — те же правила, что у centerStore (../index.ts): Kysely, иначе память; рядом с настоящей базой
// без DATABASE_URL и в Production — ошибка, а не «чужая память».
import { sqlFor } from "../../sql";
import { familyRegion } from "../../region-scope";
import { memoryDeskStore } from "../desk";
import { memoryCenterStore } from "../index";
import { MemoryApplyStore } from "./memory";
import { SqlApplyStore } from "./sql";
import type { ApplyStore } from "./types";

export * from "./types";
export { MemoryApplyStore, SqlApplyStore };

export function applyStore(): ApplyStore {
  const db = sqlFor("centers", familyRegion());
  if (db) return new SqlApplyStore(db);
  const [center, desk] = [memoryCenterStore(), memoryDeskStore()];
  if (!center || !desk) throw new Error("центры (centers_v1) работают только через DATABASE_URL");
  return new MemoryApplyStore(center, desk);
}
