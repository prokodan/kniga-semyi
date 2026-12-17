import "server-only";
// Л4d (флаг review_v2): вход в хранилище «Языков» — награды носителям, агрегаты пилота и сигналов, демо-главы песочницы.
// Новая область — только Kysely (SQL_AREAS.langs, prod: true). Без DATABASE_URL: локально (development) — память процесса,
// на превью и в проде — null: экран «Языки» скажет, что сделать (DATABASE_URL в Vercel Env), а не покажет пустоту.
import { sqlFor } from "@/lib/db/sql";
import { appEnv } from "@/lib/hosting";
import { SqlLangsStore } from "./sql";
import { MemoryLangsStore, type LangsStore } from "./types";

export { SqlLangsStore, MemoryLangsStore };
export type { LangsStore } from "./types";
export type { DemoChapterKey, HolderRec, PilotChapter, RewardRec, RewardStatus, SignalRows } from "./types";

const g = globalThis as { __langsMemory?: MemoryLangsStore };

export function langsStore(): LangsStore | null {
  const db = sqlFor("langs");
  if (db) return new SqlLangsStore(db);
  return appEnv() === "development" ? (g.__langsMemory ??= new MemoryLangsStore()) : null;
}
