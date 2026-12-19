import "server-only";
// А1 (#1519, флаг audiobook_v1): вход в хранилище аудиокниги. Новая область — только Kysely (SQL_AREAS.audiobook, prod: true),
// база — региона семьи запроса (familyRegion()). Без DATABASE_URL: вне Production — память процесса (локально, e2e), в
// Production — null (аудиокнига недоступна: порт отвечает «пока недоступно»).
import { MemoryAudiobookStore, type AudiobookStore } from "@/lib/audiobook/store";
import { sqlFor } from "@/lib/db/sql";
import { familyRegion } from "@/lib/db/region-scope";
import { appEnvRaw } from "@/lib/hosting";
import { SqlAudiobookStore } from "./sql";
import { MemoryTtsBudgetStore, type TtsBudgetStore } from "@/lib/audiobook/budget";
import { DEFAULT_DATA_REGION } from "@/lib/regions/registry";
import { SqlTtsBudgetStore } from "./budget";
import { MemoryAudiobookLocks, MemoryAudiobookShares, type AudiobookLocks, type AudiobookShares } from "@/lib/audiobook/aux";
import { SqlAudiobookLocks, SqlAudiobookShares } from "./aux";

export { SqlAudiobookStore, SqlTtsBudgetStore };

const g = globalThis as {
  __audiobookMemory?: MemoryAudiobookStore;
  __ttsBudgetMemory?: MemoryTtsBudgetStore;
  __abLocksMemory?: MemoryAudiobookLocks;
  __abSharesMemory?: MemoryAudiobookShares;
};

/** Х1 (#1570): замки аудиокниги — в базе региона по умолчанию (как бюджет: синтез общий). */
export function audiobookLocks(): AudiobookLocks | null {
  const db = sqlFor("audiobook", DEFAULT_DATA_REGION);
  if (db) return new SqlAudiobookLocks(db);
  if (appEnvRaw() === "production") return null;
  return (g.__abLocksMemory ??= new MemoryAudiobookLocks());
}

/**
 * Х1 (#1570): номер ссылки родных — в базе региона по умолчанию: страница родных открывается без токена и без области семьи,
 * а в строке только id семьи и число (без содержимого).
 */
export function audiobookShares(): AudiobookShares | null {
  const db = sqlFor("audiobook", DEFAULT_DATA_REGION);
  if (db) return new SqlAudiobookShares(db);
  if (appEnvRaw() === "production") return null;
  return (g.__abSharesMemory ??= new MemoryAudiobookShares());
}

/**
 * А2 (#1553): сутки бюджета синтеза аудиокниг — одна таблица на сервис (Vertex один), в базе региона по умолчанию (eu),
 * какой бы ни был регион семьи. Без DATABASE_URL: вне Production — память процесса, в Production — null (синтез A не идёт).
 */
export function ttsBudgetStore(): TtsBudgetStore | null {
  const db = sqlFor("audiobook", DEFAULT_DATA_REGION);
  if (db) return new SqlTtsBudgetStore(db);
  if (appEnvRaw() === "production") return null;
  return (g.__ttsBudgetMemory ??= new MemoryTtsBudgetStore());
}

export function audiobookStore(region?: string | null): AudiobookStore | null {
  const db = sqlFor("audiobook", region ?? familyRegion());
  if (db) return new SqlAudiobookStore(db);
  if (appEnvRaw() === "production") return null;
  return (g.__audiobookMemory ??= new MemoryAudiobookStore());
}
