// #149: «семья правила главу» — отметка для интервью и конвейера: такую главу сами не пересобираем (правка не
// перетирается), ответ на позднее / отложенное уточнение только дописывается в followups.
// Отметка — story_texts.origin = 'family' у строки ru (колонка из #230, значение 'family' предусмотрено схемой).
// Пересборка с edit обнуляет text_ru → зеркало stories_mirror_texts удаляет строку ru, новая встаёт с origin 'ai' —
// отметка снимается сама. Без миграции. Нет таблицы / ошибка — «не правили» (как до #149).
// А3-4: доступ к базе (supabase-js) переехал в lib/db/interview/edited.ts; путь импорта прежний — реэкспорт.
export { familyEditedIn, markFamilyEditedIn } from "@/lib/db/interview/edited";
import { nativeOriginal, type StoryTextRow } from "@/lib/book/texts";
import type { BookLang, Story } from "@/lib/types";

/** Глава старше этого — ответ на уточнение только дописываем, не пересобираем (= LATE_CHILD_REBUILD_MS конвейера, #98). */
export const SETTLED_CHAPTER_MS = 30 * 60_000;

/**
 * Глава уже собрана и «устоялась»: старше 30 мин или её правила семья. Ответ на уточнение к такой главе — только в
 * followups (войдёт при следующей пересборке), автоматически не пересобираем.
 */
export function settledChapter(
  story: { text_ru?: string | null; created_at: string },
  edited: boolean,
  now: number,
  /** Л6b (#1382): оригинал истории на языке рассказа (Л4e: text_ru пуст) — глава собрана, если он есть */
  own?: { text: string | null } | null,
): boolean {
  if (!story.text_ru && !own?.text?.trim()) return false;
  return edited || now - new Date(story.created_at).getTime() > SETTLED_CHAPTER_MS;
}

/**
 * Л6b (#1382): оригинал истории на языке рассказа (kk / ko / en / uk — Л4e) и правила ли его семья. У старой истории
 * (оригинал — русские колонки) — null: как до Л6b решают text_ru и отметка у строки ru.
 */
export function nativeOwn(story: Pick<Story, "id" | "text_ru" | "title" | "quote" | "text_ko" | "title_ko" | "quote_ko">, rows: readonly StoryTextRow[]): { lang: BookLang; text: string; edited: boolean } | null {
  const own = nativeOriginal(story, rows);
  if (!own?.text) return null;
  const row = rows.find((r) => r.story_id === story.id && r.lang === own.lang);
  return { lang: own.lang, text: own.text, edited: row?.origin === "family" };
}
