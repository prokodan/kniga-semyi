// Флаг name_spelling: что из правки семьи стать заменой при показе и как применить замены к тому, что показываем
// (рассказ, глава сборщика, строка story_texts, сказка). Чистые функции без server-only — тестируются напрямую.
import type { BookChapter, FamilyEntityKind, Story } from "@/lib/types";
import { normName } from "@/lib/entities/replace";
import { spellNative, type Speller, type SpellingEdit } from "./match";

/**
 * Правка записи словаря / человека древа → замена при показе (или null — ничего не меняем в текстах).
 *  • русское — если написание поменялось; у человека — только если прежнее было именем (с заглавной): «отец» → «Ким Ён Хо»
 *    на древе — это «кто он», а не исправление написания, и каждое «отец» в главах трогать нельзя;
 *  • корейское — только у людей и мест (#138: у слов корё мар корейское — обычное слово, «아버지» не меняем по всем главам).
 */
export function spellingEditOf(
  kind: FamilyEntityKind,
  before: { name_ru: string; name_ko?: string | null },
  after: { name_ru: string; name_ko?: string | null },
): SpellingEdit | null {
  const fromRu = normName(before.name_ru ?? "");
  const toRu = normName(after.name_ru ?? "");
  const ru = fromRu && toRu && fromRu !== toRu && (kind !== "person" || /^\p{Lu}/u.test(fromRu));
  const fromKo = normName(before.name_ko ?? "");
  const toKo = normName(after.name_ko ?? "");
  const ko = (kind === "person" || kind === "place") && fromKo && toKo && fromKo !== toKo;
  if (!ru && !ko) return null;
  return { from_ru: ru ? fromRu : null, to_ru: ru ? toRu : null, from_ko: ko ? fromKo : null, to_ko: ko ? toKo : null };
}

type StoryTextFields = Pick<Story, "title" | "quote" | "text_ru" | "title_ko" | "quote_ko" | "text_ko">;

/** Рассказ (глава v1): русские поля — русскими заменами, *_ko — корейскими. Без правок — тот же объект. */
export function spellStory<T extends Partial<StoryTextFields>>(s: T, sp: Speller): T {
  if (!sp.active) return s;
  return {
    ...s,
    ...("title" in s ? { title: sp.text(s.title, "ru") } : {}),
    ...("quote" in s ? { quote: sp.text(s.quote, "ru") } : {}),
    ...("text_ru" in s ? { text_ru: sp.text(s.text_ru, "ru") } : {}),
    ...("title_ko" in s ? { title_ko: sp.text(s.title_ko, "ko") } : {}),
    ...("quote_ko" in s ? { quote_ko: sp.text(s.quote_ko, "ko") } : {}),
    ...("text_ko" in s ? { text_ko: sp.text(s.text_ko, "ko") } : {}),
  };
}

/**
 * Строка story_texts (#230): язык строки решает, какие замены. Л6a (#1382): оригинал на языке рассказа (is_original, не ru) —
 * формы имени по правилам его языка (spellNative); переводы и русские строки — как было.
 */
export function spellStoryText<T extends { lang: string; title?: string | null; text?: string | null; quote?: string | null; is_original?: boolean | null }>(r: T, sp: Speller): T {
  if (!sp.active) return r;
  if (r.is_original && r.lang !== "ru") return { ...r, title: spellNative(sp, r.title, r.lang), text: spellNative(sp, r.text, r.lang), quote: spellNative(sp, r.quote, r.lang) };
  return { ...r, title: sp.text(r.title, r.lang), text: sp.text(r.text, r.lang), quote: sp.text(r.quote, r.lang) };
}

/** Л6a (#1382): главная строка главы на языке рассказа (сборка на kk / ko / en / uk, scores.origin = язык строки). */
const nativeChapterRow = (r: { lang: string; scores?: unknown }) =>
  r.lang !== "ru" && Boolean(r.scores && typeof r.scores === "object" && (r.scores as { origin?: unknown }).origin === r.lang);

/** Глава сборщика (book_chapters) на своём языке: заголовок, текст, эпиграф, связка, подзаголовки. */
export function spellChapterRow<T extends Pick<BookChapter, "lang" | "title" | "text" | "epigraph" | "captions"> & { link?: string | null; scores?: unknown }>(r: T, sp: Speller): T {
  if (!sp.active) return r;
  // Л6a (#1382): глава, собранная на языке рассказа, — оригинал: формы имени по правилам языка
  const fix = <V extends string | null | undefined>(v: V): V => (nativeChapterRow(r) ? spellNative(sp, v, r.lang) : sp.text(v, r.lang));
  return {
    ...r,
    title: fix(r.title),
    text: fix(r.text),
    epigraph: fix(r.epigraph),
    ...(r.link !== undefined ? { link: fix(r.link) } : {}),
    captions: Array.isArray(r.captions) ? r.captions.map((c) => ({ ...c, text: fix(c.text) })) : r.captions,
  };
}

/** Глава, как её показывают (заголовок, эпиграф, подзаголовки) — тексты по языкам. */
type ShownTexts = { texts: Partial<Record<string, { title: string | null; epigraph: string | null; text?: string | null } | null>> };
function spellShown<C extends ShownTexts>(c: C, sp: Speller): C {
  const texts = Object.fromEntries(
    Object.entries(c.texts).map(([lang, t]) => [lang, t ? { ...t, title: sp.text(t.title, lang), epigraph: sp.text(t.epigraph, lang) } : t]),
  );
  return { ...c, texts };
}

/**
 * #883: страница голосов главы (/listen/chapter/…) — названия рассказов, подзаголовок и эпиграф с новым написанием имён,
 * как страница голоса рассказа (/listen/<рассказ>). Название рассказа бывает русским и у
 * книги на другом языке: корейское (хангыль) — корейскими заменами, остальные — русским написанием, как у переводов.
 */
export function spellChapterVoices<
  T extends { voices: readonly { title: string | null; source?: string }[]; chapter: ShownTexts | null; anyChapter?: ShownTexts | null },
>(v: T, sp: Speller): T {
  if (!sp.active) return v;
  const langOf = (t: string | null | undefined) => (/\p{Script=Hangul}/u.test(t ?? "") ? "ko" : "ru");
  return {
    ...v,
    voices: v.voices.map((x) => ({ ...x, title: sp.text(x.title, langOf(x.title)), ...(x.source ? { source: sp.text(x.source, langOf(x.source)) } : {}) })),
    chapter: v.chapter ? spellShown(v.chapter, sp) : null,
    ...(v.anyChapter ? { anyChapter: spellShown(v.anyChapter, sp) } : {}),
  };
}

/**
 * Состав внуков сказки поменялся после написания: те, к кому обратилась сказка (с новым написанием), и те, кому она была бы
 * адресована сейчас (внуки древа с галочкой). Переименование — не перемена: старое имя проходит через замены.
 */
export function grandchildrenChanged(written: readonly string[] | null | undefined, now: readonly string[], sp: Speller): boolean {
  if (!Array.isArray(written)) return false;
  const norm = (s: string) => normName(s).toLowerCase().replace(/ё/g, "е");
  const a = new Set(written.map((n) => norm(sp.text(n, "ru"))));
  const b = new Set(now.map(norm));
  return a.size !== b.size || [...a].some((n) => !b.has(n));
}

/** Плитка «Книга PDF» и экран книги: PDF собран до правки имён (флаг name_spelling). */
export const NAMES_CHANGED_NOTE = "Есть правки имён — соберите книгу заново";

/** Текст сказки на языке lang (заголовок, страницы, мораль) — с новым написанием имён. */
export function spellTaleText<T extends { title: string; pages: string[]; moral?: string }>(t: T, lang: string, sp: Speller): T {
  if (!sp.active) return t;
  return { ...t, title: sp.text(t.title, lang), pages: t.pages.map((p) => sp.text(p, lang)), ...(t.moral !== undefined ? { moral: sp.text(t.moral, lang) } : {}) };
}

/** Вид сказки на экране: русский текст страниц и заголовок, тексты на других языках — каждый своими заменами. */
export function spellTaleView<
  T extends {
    title: string | null;
    childName: string | null;
    storytellerName: string | null;
    moral?: string | null;
    pages: { text: string }[];
    base?: { texts: Partial<Record<string, { title: string; pages: string[]; moral?: string }>> };
  },
>(v: T, sp: Speller): T {
  if (!sp.active) return v;
  const texts = v.base ? Object.fromEntries(Object.entries(v.base.texts).map(([lang, t]) => [lang, t ? spellTaleText(t, lang, sp) : t])) : null;
  return {
    ...v,
    title: sp.text(v.title, "ru"),
    childName: sp.text(v.childName, "ru"),
    storytellerName: sp.text(v.storytellerName, "ru"),
    ...(v.moral !== undefined ? { moral: sp.text(v.moral, "ru") } : {}),
    pages: v.pages.map((p) => ({ ...p, text: sp.text(p.text, "ru") })),
    ...(v.base && texts ? { base: { ...v.base, texts } } : {}),
  };
}
