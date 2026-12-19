// А3-9: чтение и запись базы для скрипта voice-promote (scripts/voice-promote.ts): перенос выбранного голоса и библиотеки фраз из staging
// в прод — прежние запросы на supabase-js, перенесены без изменений (раньше стояли в скрипте). Это две разные базы по секретам workflow
// (STG_SB_*, PROD_SB_*), поэтому клиенты передаются явно, а путь Kysely (DATABASE_URL приложения) здесь не применяется.
// Без server-only: запускает tsx. label — подпись базы в тексте ошибки (« (staging)», « (прод)», « (прод, проверка)»).
import type { SupabaseClient } from "@supabase/supabase-js";
import type { ClipRow, LibraryRow } from "@/lib/voice/store";

/** Страница чтения библиотеки: меньше предела PostgREST (1000), чтобы короткая страница всегда значила «дальше пусто». */
export const LIBRARY_PAGE = 500;

export class VoicePromoteDb {
  constructor(private db: SupabaseClient) {}

  /** voice_settings.value по ключу (нет строки — null). */
  async setting(key: string): Promise<unknown> {
    const { data, error } = await this.db.from("voice_settings").select("value").eq("key", key).maybeSingle();
    if (error) throw new Error(`voice_settings: ${error.message}`);
    return (data?.value as unknown) ?? null;
  }

  /** Дубли озвучки по хэшам (по 50 за запрос). */
  async clipsOf(hashes: readonly string[]): Promise<Map<string, ClipRow>> {
    const out = new Map<string, ClipRow>();
    const list = [...new Set(hashes)];
    for (let i = 0; i < list.length; i += 50) {
      const { data, error } = await this.db.from("voice_clips").select("*").in("hash", list.slice(i, i + 50));
      if (error) throw new Error(`voice_clips: ${error.message}`);
      for (const r of (data ?? []) as ClipRow[]) out.set(r.hash, r);
    }
    return out;
  }

  /**
   * Строки библиотеки фраз для голоса (spec_key) — все, страницами. П4: PostgREST отдаёт не больше 1000 строк на запрос
   * (max-rows Supabase), а в библиотеке staging их больше 1300 — без страниц voice-promote «не видел» последние 359 строк
   * (kk и tr — 252) и писал «нет строки в staging», хотя voice-library видел их готовыми.
   */
  async library(specKey: string, label = ""): Promise<LibraryRow[]> {
    const out: LibraryRow[] = [];
    for (let from = 0; ; from += LIBRARY_PAGE) {
      const lib = await this.db
        .from("voice_library")
        .select("*")
        .eq("spec_key", specKey)
        .order("text_key", { ascending: true })
        .range(from, from + LIBRARY_PAGE - 1);
      if (lib.error) throw new Error(`voice_library${label}: ${lib.error.message}`);
      const page = (lib.data ?? []) as LibraryRow[];
      out.push(...page);
      if (page.length < LIBRARY_PAGE) return out;
    }
  }

  /** Записать дубли озвучки пачками по 100 (upsert по hash). */
  async upsertClips(rows: readonly object[], label = ""): Promise<void> {
    for (let i = 0; i < rows.length; i += 100) {
      const r = await this.db.from("voice_clips").upsert(rows.slice(i, i + 100) as never, { onConflict: "hash" });
      if (r.error) throw new Error(`voice_clips${label}: ${r.error.message}`);
    }
  }

  /** Записать библиотеку фраз пачками по 100 (upsert по text_key + spec_key). */
  async upsertLibrary(rows: readonly object[], label = ""): Promise<void> {
    for (let i = 0; i < rows.length; i += 100) {
      const r = await this.db.from("voice_library").upsert(rows.slice(i, i + 100) as never, { onConflict: "text_key,spec_key" });
      if (r.error) throw new Error(`voice_library${label}: ${r.error.message}`);
    }
  }

  /** Выбранный голос (voice_settings, ключ voice). */
  async setVoice(value: unknown, now: string, label = ""): Promise<void> {
    const set = await this.db.from("voice_settings").upsert({ key: "voice", value, updated_at: now } as never, { onConflict: "key" });
    if (set.error) throw new Error(`voice_settings${label}: ${set.error.message}`);
  }
}
