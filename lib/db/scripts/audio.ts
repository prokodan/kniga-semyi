// А3-9: чтение историй с записью для скрипта audio-transcode (scripts/audio-transcode.ts) — прежние запросы на supabase-js, перенесены
// без изменений (раньше стояли в скрипте): демо-семьи и страницы stories по 1000. Скрипт сам выбирает базу (по секретам workflow).
// Без server-only: запускает tsx.
import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Истории с аудио (кроме «не буду») и множество демо-семей. #722: части длинной записи (stories.audio_parts) — колонки может не быть
 * (база до миграции #677) — тогда читаем без неё. onlyStory — одна история (#347). Ошибка — исключение «таблица: текст базы».
 */
export async function loadAudioStories<T>(db: SupabaseClient, onlyStory: string): Promise<{ demo: Set<string>; stories: T[] }> {
  const fams = await db.from("families").select("id, is_demo").limit(5000);
  if (fams.error) throw new Error(`families: ${fams.error.message}`);
  const demo = new Set((fams.data ?? []).filter((f) => f.is_demo).map((f) => f.id as string));
  const stories: T[] = [];
  let withParts = true;
  for (let from = 0; ; from += 1000) {
    const page = (columns: string) => {
      let q = db.from("stories").select(columns);
      if (onlyStory) q = q.eq("id", onlyStory);
      return q
        .not("audio_url", "is", null)
        .neq("status", "skipped") // «не буду» в плеер не попадает
        .order("created_at", { ascending: true })
        .range(from, from + 999);
    };
    let r = await page(`id, family_id, audio_url, duration_sec, status${withParts ? ", audio_parts" : ""}`);
    if (r.error && withParts) {
      withParts = false;
      r = await page("id, family_id, audio_url, duration_sec, status");
    }
    if (r.error) throw new Error(`stories: ${r.error.message}`);
    const data = (r.data ?? []) as unknown as T[];
    stories.push(...data);
    if (data.length < 1000) break;
  }
  return { demo, stories };
}
