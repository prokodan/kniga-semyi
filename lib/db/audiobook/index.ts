import "server-only";
// А1 (#1519, флаг audiobook_v1): вход в хранилище аудиокниги. Новая область — только Kysely (SQL_AREAS.audiobook, prod: true),
// база — региона семьи запроса (familyRegion()). Без DATABASE_URL: вне Production — память процесса (локально, e2e), в
// Production — null (аудиокнига недоступна: порт отвечает «пока недоступно»).
import { MemoryAudiobookStore, type AudiobookStore } from "@/lib/audiobook/store";
import { sqlFor } from "@/lib/db/sql";
import { familyRegion } from "@/lib/db/region-scope";
import { appEnvRaw } from "@/lib/hosting";
import { SqlAudiobookStore } from "./sql";

export { SqlAudiobookStore };

const g = globalThis as { __audiobookMemory?: MemoryAudiobookStore };

export function audiobookStore(region?: string | null): AudiobookStore | null {
  const db = sqlFor("audiobook", region ?? familyRegion());
  if (db) return new SqlAudiobookStore(db);
  if (appEnvRaw() === "production") return null;
  return (g.__audiobookMemory ??= new MemoryAudiobookStore());
}
