// #149: «семья правила главу» — отметка для интервью и конвейера: такую главу сами не пересобираем (правка не
// перетирается), ответ на позднее / отложенное уточнение только дописывается в followups.
// Отметка — story_texts.origin = 'family' у строки ru (колонка из #230, значение 'family' предусмотрено схемой).
// Пересборка с edit обнуляет text_ru → зеркало stories_mirror_texts удаляет строку ru, новая встаёт с origin 'ai' —
// отметка снимается сама. Без миграции. Нет таблицы / ошибка — «не правили» (как до #149).
// А3-4: доступ к базе (supabase-js) переехал в lib/db/interview/edited.ts; путь импорта прежний — реэкспорт.
export { familyEditedIn, markFamilyEditedIn } from "@/lib/db/interview/edited";

/** Глава старше этого — ответ на уточнение только дописываем, не пересобираем (= LATE_CHILD_REBUILD_MS конвейера, #98). */
export const SETTLED_CHAPTER_MS = 30 * 60_000;

/**
 * Глава уже собрана и «устоялась»: старше 30 мин или её правила семья. Ответ на уточнение к такой главе — только в
 * followups (войдёт при следующей пересборке), автоматически не пересобираем.
 */
export function settledChapter(story: { text_ru?: string | null; created_at: string }, edited: boolean, now: number): boolean {
  if (!story.text_ru) return false;
  return edited || now - new Date(story.created_at).getTime() > SETTLED_CHAPTER_MS;
}
