import "server-only";
// В2b (#1485, флаг book_editions): вход в хранилище «Голосов семьи». Новая область — только Kysely (SQL_AREAS.voices, prod: true),
// база — региона семьи запроса (familyRegion()). Без DATABASE_URL: вне Production — память процесса (локально, e2e), в
// Production — null (голоса выключены: ручки отвечают «пока недоступно»).
import { MemoryVoiceStore, type VoiceStore } from "@/lib/voices/store";
import { sqlFor } from "@/lib/db/sql";
import { familyRegion } from "@/lib/db/region-scope";
import { appEnvRaw } from "@/lib/hosting";
import { SqlVoiceStore } from "./sql";

export { SqlVoiceStore };

const g = globalThis as { __voicesMemory?: MemoryVoiceStore };

export function voiceStore(): VoiceStore | null {
  const db = sqlFor("voices", familyRegion());
  if (db) return new SqlVoiceStore(db);
  if (appEnvRaw() === "production") return null;
  return (g.__voicesMemory ??= new MemoryVoiceStore());
}
