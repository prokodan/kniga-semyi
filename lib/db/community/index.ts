import "server-only";
// Л3 (12.12, флаг accounts_v1): вход в хранилище приглашений центра и обратной связи. Новая область — только Kysely
// (SQL_AREAS.community, prod: true). Без DATABASE_URL: вне Production — память процесса (локально, e2e), в Production — null
// (обратная связь тогда уходит только в бот, счётчик центра не показывается).
import { MemoryCommunityStore, type CommunityStore } from "@/lib/community/store";
import { sqlFor } from "@/lib/db/sql";
import { appEnvRaw } from "@/lib/hosting";
import { SqlCommunityStore } from "./sql";

export { SqlCommunityStore };

const g = globalThis as { __communityMemory?: MemoryCommunityStore };

export function communityStore(): CommunityStore | null {
  const db = sqlFor("community");
  if (db) return new SqlCommunityStore(db);
  if (appEnvRaw() === "production") return null;
  return (g.__communityMemory ??= new MemoryCommunityStore());
}
