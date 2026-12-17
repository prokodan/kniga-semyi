// #230: тексты главы по языкам (story_texts) поверх старых колонок stories. Чистые функции + загрузка с сервера.
// Правило чтения (LANGUAGES.md §2.4): строка story_texts для языка есть → берём её, иначе — старые колонки
// (text_ru / title / quote и text_ko / title_ko / quote_ko). Пока колонки — зеркало story_texts (триггер
// stories_mirror_texts в миграции 20261127180000), результат для ru и ko совпадает с сегодняшним.
import { listedLanguages } from "@/lib/i18n/languages";
import { DEFAULT_BOOK_LANGS, type BookLang, type Story, type StoryText } from "@/lib/types";

/**
 * Строка story_texts для чтения. Л4e: `is_original` (оригинал на языке рассказа), `origin` и `source_hash` (#1322) —
 * необязательны: до миграции 20261217180000 и в старых хранилищах их нет — тогда история читается как до Л4e.
 */
export type StoryTextRow = Pick<StoryText, "story_id" | "lang" | "title" | "text" | "quote"> & Partial<Pick<StoryText, "is_original" | "origin" | "source_hash">>;
type TextColumns = Pick<Story, "text_ru" | "title" | "quote" | "text_ko" | "title_ko" | "quote_ko">;

/** Текст главы на языке `lang`: строка story_texts, иначе старые колонки (только ru / ko). */
export function chapterText(
  story: TextColumns & { id: string },
  rows: readonly StoryTextRow[],
  lang: BookLang,
): { title: string | null; text: string | null; quote: string | null } {
  const row = rows.find((r) => r.story_id === story.id && r.lang === lang);
  if (row) return { title: row.title, text: row.text, quote: row.quote };
  if (lang === "ru") return { title: story.title, text: story.text_ru, quote: story.quote };
  if (lang === "ko") return { title: story.title_ko, text: story.text_ko, quote: story.quote_ko };
  return { title: null, text: null, quote: null };
}

/** Story с колонками ru / ko, прочитанными по правилу story_texts → колонки (для кода, который читает колонки). */
export function withStoryTexts<T extends TextColumns & { id: string }>(story: T, rows: readonly StoryTextRow[]): T {
  const ru = chapterText(story, rows, "ru");
  const ko = chapterText(story, rows, "ko");
  return { ...story, text_ru: ru.text, title: ru.title, quote: ru.quote, text_ko: ko.text, title_ko: ko.title, quote_ko: ko.quote };
}

/** Строки story_texts в том виде, в каком их пишет зеркало stories → story_texts (для хранилищ в памяти). */
export function mirrorRows(story: TextColumns & { id: string }): StoryTextRow[] {
  const rows: StoryTextRow[] = [];
  if (story.text_ru != null || story.title != null || story.quote != null)
    rows.push({ story_id: story.id, lang: "ru", title: story.title, text: story.text_ru, quote: story.quote });
  if (story.text_ko != null || story.title_ko != null || story.quote_ko != null)
    rows.push({ story_id: story.id, lang: "ko", title: story.title_ko, text: story.text_ko, quote: story.quote_ko });
  return rows;
}

/**
 * Языки книги семьи: families.book_langs, без мусора и повторов; пусто / нет колонки — как сейчас (ru, ko).
 * Л2b-1: знакомые языки — слой book реестра (lib/i18n/languages.ts), а не список ru / ko / kk; что из них семье можно при
 * выключенном book_any_lang — решает effectiveBookLangs (lib/pipeline/langs.ts).
 */
export function bookLangs(family: { book_langs?: readonly string[] | null } | null | undefined): BookLang[] {
  const known: readonly string[] = listedLanguages("book");
  const langs = [...new Set((family?.book_langs ?? []).filter((l) => known.includes(l)))] as BookLang[];
  return langs.length ? langs.slice(0, 2) : [...DEFAULT_BOOK_LANGS];
}

// ── Л4e (#1323, флаг book_any_lang): «текст истории на языке X» — одно место для всех, кто читает текст истории ──────────
// История на языке рассказа (kk / ko / en / uk) редактируется на своём языке: её оригинал — строка story_texts с
// is_original, переводы — строки других языков, колонки stories.text_ru / text_ko пусты. Старая история — как была:
// оригинал — русские колонки (строка ru их зеркалит). Читать текст истории — только через эти функции: они сами берут
// строку языка, а у старых семей — колонки (chapterText).

/** Язык оригинала истории: строка-оригинал (Л4e) или ru — как у всех историй до Л4e. */
export function storyLang(story: { id: string }, rows: readonly StoryTextRow[]): BookLang {
  return rows.find((r) => r.story_id === story.id && r.is_original)?.lang ?? "ru";
}

/** История на языке рассказа (Л4e): у неё есть строка-оригинал. */
export function isNativeStory(story: { id: string }, rows: readonly StoryTextRow[]): boolean {
  return rows.some((r) => r.story_id === story.id && r.is_original);
}

export interface StoryTextIn {
  lang: BookLang;
  title: string | null;
  text: string | null;
  quote: string | null;
}

/** Текст истории на языке `lang` — строка story_texts, у старых историй — колонки ru / ko; нет — null. */
export function storyTextIn(story: TextColumns & { id: string }, rows: readonly StoryTextRow[], lang: BookLang): StoryTextIn | null {
  const t = chapterText(story, rows, lang);
  return t.text?.trim() ? { lang, ...t } : null;
}

/** Оригинал истории: на языке рассказа (Л4e) или русский текст (как до Л4e). Текста ещё нет — null. */
export function storyOriginal(story: TextColumns & { id: string }, rows: readonly StoryTextRow[]): StoryTextIn | null {
  return storyTextIn(story, rows, storyLang(story, rows));
}

/**
 * Текст истории для показа: первый язык из `prefer` (обычно — языки книги по порядку), у которого есть текст; иначе
 * оригинал. Старая семья ru,ko — русский текст, как всегда.
 */
export function storyTextFor(story: TextColumns & { id: string }, rows: readonly StoryTextRow[], prefer: readonly BookLang[]): StoryTextIn | null {
  for (const l of prefer) {
    const t = storyTextIn(story, rows, l);
    if (t) return t;
  }
  return storyOriginal(story, rows);
}

/**
 * Л5b (#1375): оригинал истории на языке рассказа (kk / ko / en / uk) — для тех, кто правит его текст (словарь имён,
 * «Проверьте слово»). У старой истории (оригинал — русские колонки) — null: её правят по-русски, как раньше.
 */
export function nativeOriginal(story: TextColumns & { id: string }, rows: readonly StoryTextRow[]): StoryTextIn | null {
  if (!isNativeStory(story, rows)) return null;
  const o = storyOriginal(story, rows);
  return o && o.lang !== "ru" ? o : null;
}

/** Л4e (#1322): хэш текста оригинала — у переводов и правок (story_texts.source_hash). */
export function textHash(text: string | null | undefined): string {
  // без node:crypto: модуль читают и страницы; два 32-битных FNV-1a — 16 hex-знаков, коллизия правки не страшна (флажок)
  const s = (text ?? "").replace(/\s+/g, " ").trim();
  let a = 0x811c9dc5;
  let b = 0x01000193 ^ s.length;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    a = Math.imul(a ^ c, 0x01000193) >>> 0;
    b = Math.imul(b ^ c, 0x5bd1e995) >>> 0;
  }
  return a.toString(16).padStart(8, "0") + b.toString(16).padStart(8, "0");
}

/**
 * Л4e (#1322): правка семьи на этом языке сохранена, а оригинал истории с тех пор изменился — флажок «ваша правка
 * сохранена — проверьте». Правки без хэша (до Л4e) и переводы ИИ — без флажка.
 */
export function storyNeedsCheck(story: TextColumns & { id: string }, rows: readonly StoryTextRow[], lang: BookLang): boolean {
  const row = rows.find((r) => r.story_id === story.id && r.lang === lang);
  if (!row || row.is_original || row.origin !== "family" || !row.source_hash) return false;
  const orig = storyOriginal(story, rows);
  return Boolean(orig && orig.lang !== lang && row.source_hash !== textHash(orig.text));
}

// А3-5: загрузка story_texts на supabase-js — в lib/db/book/texts.ts (правило долга: .from только в lib/db); путь импорта прежний.
export { loadStoryTexts } from "@/lib/db/book/texts";

/**
 * Л6a (#1382, флаг book_any_lang): текст для тех, кто читает историю одним полем text_ru (сказка, древо). У истории на
 * языке рассказа колонки пусты (Л4e) — и прежде она молча пропускалась. Пустой text_ru → русский перевод, если он есть
 * (сказка пишется по-русски, её проверки имён и годов сравнивают с русским текстом), иначе оригинал на языке рассказа;
 * заголовок — оттуда же, если своего нет. История с text_ru — тот же объект.
 */
export function withNativeTexts<T extends { id: string; title?: string | null; text_ru?: string | null }>(stories: readonly T[], rows: readonly StoryTextRow[]): T[] {
  if (!rows.length) return [...stories];
  return stories.map((s) => {
    if (s.text_ru?.trim()) return s;
    const t = storyTextFor({ id: s.id, title: null, quote: null, text_ru: null, title_ko: null, quote_ko: null, text_ko: null }, rows, ["ru"]);
    if (!t?.text?.trim()) return s;
    return "title" in s && !s.title?.trim() ? { ...s, text_ru: t.text, title: t.title } : { ...s, text_ru: t.text };
  });
}
