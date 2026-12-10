import "server-only";
// А3-6: выбор адаптера озвучки (voice_settings, voice_clips, voice_library, family_word_voice, voice_events, файлы voice /
// voice-public; мелкие чтения — расшифровка, сессия, имя семьи, расход tts). Kysely — если область voice идёт путём SQL (флаг
// repo_sql или prod: true в lib/db/sql/areas.ts, и задан DATABASE_URL); иначе прежний supabase-js; без базы — null.
import type { VoiceStore } from "@/lib/voice/store-types";
import { getDbOrNull } from "../index";
import { sqlFor } from "../sql";
import { SqlVoiceReads, SqlVoiceStore } from "./sql";
import { SupabaseVoiceReads, SupabaseVoiceStore } from "./supabase";
import type { VoiceReads } from "./types";

/** Хранилище озвучки на базе или null (без базы — память процесса). */
export function voiceStoreDb(): VoiceStore | null {
  const sql = sqlFor("voice");
  if (sql) return new SqlVoiceStore(sql);
  const db = getDbOrNull();
  return db ? new SupabaseVoiceStore(db) : null;
}

/** Мелкие чтения озвучки на базе или null (без базы вызывающий отвечает как раньше). */
export function voiceReads(): VoiceReads | null {
  const sql = sqlFor("voice");
  if (sql) return new SqlVoiceReads(sql);
  const db = getDbOrNull();
  return db ? new SupabaseVoiceReads(db) : null;
}

export { SqlVoiceReads, SqlVoiceStore, SupabaseVoiceReads, SupabaseVoiceStore };
export type { SessionBrief, VoiceReads } from "./types";
