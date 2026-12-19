import "server-only";
// #274 (флаг lang_kk): казахская страница главы для книги RU + KZ. Только сервер.
// Языки книги — families.book_langs с учётом флагов (familyBookLangs, #231, Л8a); текст — строка story_texts (lang kk),
// как в книге и конвейере (lib/book/texts.ts), не колонки *_ko. Флаг выключен / книга ru,ko / сбой — null:
// страница главы рисуется как до #274.
import { chapterText, loadStoryTexts } from "@/lib/book/texts";
import { getDbOrNullFor } from "@/lib/db";
import { familyRegion } from "@/lib/db/region-scope";
import { getFamilyByToken } from "@/lib/db/access";
import { familyShowLangs } from "@/lib/pipeline/book-langs";
import type { Story } from "@/lib/types";

export interface KkChapter {
  /** Казахский текст главы; null — перевода ещё нет (страница — только RU). */
  page: { title: string | null; text: string | null; quote: string | null } | null;
}

/** Книга семьи RU + KZ (флаг lang_kk) → казахская страница главы; иначе null — страница как раньше. */
export async function loadKkChapter(story: Story, token: string): Promise<KkChapter | null> {
  try {
    const view = await getFamilyByToken(token);
    if (!view || view.family.id !== story.family_id) return null;
    const { family } = view;
    if (!familyShowLangs(family).includes("kk")) return null; // Л8a (A-02): lang_kk; П3 (#1475): показ — без book_any_lang
    const db = getDbOrNullFor(familyRegion());
    const rows = db ? await loadStoryTexts(db, [story.id]) : [];
    const kk = chapterText(story, rows, "kk");
    return { page: kk.text ? kk : null };
  } catch (e) {
    console.warn("[chapter] kk:", e instanceof Error ? e.message : e);
    return null; // казахский не прочитали — страница как раньше, не падаем
  }
}
