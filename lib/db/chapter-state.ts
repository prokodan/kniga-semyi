// А2б: «отпечаток» главы раздела для идемпотентности таймера сборки (lib/book/assemble/refresh-jobs.ts): строки
// book_chapters раздела — язык, статус, время изменения. Только служебные колонки: тексты не читаем.
// Без `import "server-only"`: клиент передаётся параметром; тесты гоняют модуль без Next.
import type { SupabaseClient } from "@supabase/supabase-js";

export interface ChapterRef {
  familyId: string;
  storytellerId: string;
  block: string;
}

export interface ChapterState {
  /** «ru:ready:2026-12-09T…|ko:ready:…» — меняется, когда меняется любая строка главы; пусто — главы нет */
  print: string;
  /** Глава в работе (assembling / checking / translating) */
  busy: boolean;
}

const BUSY = new Set(["assembling", "checking", "translating"]);

export async function chapterState(db: SupabaseClient, k: ChapterRef): Promise<ChapterState> {
  const { data, error } = await db
    .from("book_chapters")
    .select("lang, status, updated_at")
    .eq("family_id", k.familyId)
    .eq("storyteller_id", k.storytellerId)
    .eq("block", k.block);
  if (error) throw new Error(`book_chapters: ${error.message}`);
  const rows = ((data ?? []) as { lang: string; status: string; updated_at: string }[]).sort((a, b) => a.lang.localeCompare(b.lang));
  return { print: rows.map((r) => `${r.lang}:${r.status}:${r.updated_at}`).join("|"), busy: rows.some((r) => BUSY.has(r.status)) };
}
