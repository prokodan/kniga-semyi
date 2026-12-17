// Чат C (флаг asr_review): «Проверьте слово» на странице «Решения» — чистые функции (без server-only).
//
// Книжная расшифровка (чат A, asr_v2) отмечает места, где модель не уверена: stories.asr_unsure —
// [{heard, suggestion, reason, sentence}]. Здесь — какие из них показать семье карточками и как заменить слово в тексте
// рассказа. Карточек не больше 5 на рассказ, имена и места — первыми; решённая карточка уходит (family_decisions,
// kind = asr). Сам текст и перевод меняет штатная правка рассказа (components/draft/save.ts), словарь — lib/decisions/words-db.ts.
import { sha256, stableStringify } from "@/lib/ai/util";
import { nameSpans, replaceName } from "@/lib/book/names";
import { storyOriginal, type StoryTextRow } from "@/lib/book/texts";
import type { AsrUnsure, BookLang, FamilyEntityKind } from "@/lib/types";

/** Сколько карточек «Проверьте слово» на один рассказ — не больше. */
export const MAX_WORD_CHECKS = 5;
/** Свой вариант семьи — не длиннее (слово или короткое имя из нескольких слов). */
export const MAX_WORD_LEN = 60;

/** Рассказ — то, что читают карточки: только основные рассказы (не уточнения), с текстом. */
export interface WordStory {
  id: string;
  title: string | null;
  text_ru: string | null;
  parent_story_id?: string | null;
  asr_unsure?: unknown;
  /**
   * Л5b (#1375, флаг book_any_lang): строки story_texts рассказа. У рассказа на языке рассказа (kk / ko / en / uk) текст —
   * строка-оригинал, а text_ru пуст; нет строк — рассказ читается по-русски, как раньше.
   */
  texts?: readonly StoryTextRow[];
}

/** Текст рассказа, по которому идут карточки: оригинал на его языке (Л4e), у старых рассказов — русский, как было. */
export interface WordSource {
  lang: BookLang;
  title: string | null;
  text: string | null;
  quote: string | null;
}

export function wordSource(st: WordStory & { quote?: string | null }): WordSource {
  const cols = { id: st.id, title: st.title, text_ru: st.text_ru, quote: st.quote ?? null, title_ko: null, text_ko: null, quote_ko: null };
  const orig = st.texts?.length ? storyOriginal(cols, st.texts) : null;
  if (orig && orig.lang !== "ru") return { lang: orig.lang, title: orig.title, text: orig.text, quote: orig.quote };
  return { lang: "ru", title: st.title, text: st.text_ru, quote: st.quote ?? null };
}

export interface WordCheck {
  /** Подпись вопроса (family_decisions.key) */
  key: string;
  storyId: string;
  storyTitle: string | null;
  heard: string;
  /** Пусто — догадки нет: только «как услышали» и «свой вариант» */
  suggestion: string;
  reason: string;
  /** Предложение из текста рассказа (если нашли), иначе — из расшифровки */
  sentence: string;
  /** Где в sentence выделить слово; null — слова в предложении нет */
  mark: { start: number; end: number } | null;
  /** Имя или место — карточка выше, слово в словарь — с этим видом */
  kind: FamilyEntityKind;
}

const LETTER = "\\p{L}\\p{M}\\p{N}";
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const norm = (s: string) => s.normalize("NFC").replace(/\s+/g, " ").trim();
const low = (s: string) => norm(s).toLowerCase().replace(/ё/g, "е");

/** Подпись вопроса: рассказ + что услышали + в каком предложении (перезаписали рассказ — вопрос новый). */
export const wordKey = (storyId: string, u: Pick<AsrUnsure, "heard" | "sentence">) => sha256(stableStringify(["asr", storyId, low(u.heard), low(u.sentence)])).slice(0, 16);

/** Разобрать asr_unsure из базы: неправильные элементы пропускаем, null / не массив — пусто. */
export function parseUnsure(raw: unknown): AsrUnsure[] {
  if (!Array.isArray(raw)) return [];
  const out: AsrUnsure[] = [];
  for (const x of raw) {
    if (!x || typeof x !== "object") continue;
    const o = x as Record<string, unknown>;
    const s = (k: string) => (typeof o[k] === "string" ? norm(o[k] as string) : "");
    const heard = s("heard");
    if (!heard || heard.length > MAX_WORD_LEN) continue;
    const suggestion = s("suggestion");
    out.push({ heard, suggestion: low(suggestion) === low(heard) ? "" : suggestion.slice(0, MAX_WORD_LEN), reason: s("reason").slice(0, 200), sentence: s("sentence").slice(0, 600) });
  }
  return out;
}

const PERSON = /имя|имени|фамили|отчеств|прозвищ|человек/i;
const PLACE = /мест|город|сел[оа]|посёл|посел|деревн|аул|район|област|топоним|улиц|рек[аи]|станци|колхоз|совхоз/i;
const capital = (s: string) => /^\p{Lu}/u.test(s);

/** Имя / место / слово: по причине сомнения, иначе — заглавная буква варианта (имя), иначе слово. */
export function wordKind(u: Pick<AsrUnsure, "heard" | "suggestion" | "reason">): FamilyEntityKind {
  if (PLACE.test(u.reason)) return "place";
  if (PERSON.test(u.reason)) return "person";
  return capital(u.suggestion || u.heard) ? "person" : "word";
}

/** Предложения текста с позициями. */
export function sentences(text: string): { start: number; end: number; text: string }[] {
  const out: { start: number; end: number; text: string }[] = [];
  const re = /[^.!?…\n]+(?:[.!?…]+["»”)]*)?/gu;
  for (const m of text.matchAll(re)) {
    const lead = m[0].length - m[0].trimStart().length;
    const body = m[0].trim();
    if (!body) continue;
    const start = m.index! + lead;
    out.push({ start, end: start + body.length, text: body });
  }
  return out;
}

/**
 * Все вхождения слова (целиком, без учёта регистра и ё / е; фраза — через любые пробелы). Л5b: текст не по-русски — по
 * правилам его языка (имя с аффиксом kk, 조사 ko, 's en, падежи uk — lib/book/names.ts).
 */
export function wordSpans(text: string, word: string, lang: BookLang = "ru"): { start: number; end: number }[] {
  if (lang !== "ru") return nameSpans(text, word, lang);
  const w = norm(word);
  if (!text || !w) return [];
  const body = w.split(" ").map((p) => esc(p).replace(/[её]/giu, "[её]")).join("\\s+");
  const re = new RegExp(`(?<![${LETTER}])${body}(?![${LETTER}])`, "giu");
  return [...text.matchAll(re)].map((m) => ({ start: m.index!, end: m.index! + m[0].length }));
}

const tokens = (s: string) => new Set(low(s).split(/[^\p{L}\p{N}]+/u).filter((t) => t.length > 1));

/**
 * Предложение текста рассказа, где стоит услышанное слово: среди предложений с этим словом — самое похожее на предложение
 * расшифровки (текст после редактуры отличается). Нет слова в тексте — null.
 */
export function findSentence(text: string, heard: string, sentence: string, lang: BookLang = "ru"): { start: number; end: number; text: string } | null {
  const want = tokens(sentence);
  let best: { s: { start: number; end: number; text: string }; score: number } | null = null;
  for (const s of sentences(text)) {
    if (!wordSpans(s.text, heard, lang).length) continue;
    let score = 0;
    for (const t of tokens(s.text)) if (want.has(t)) score++;
    if (!best || score > best.score) best = { s, score };
  }
  return best?.s ?? null;
}

/** Слово семьи на месте услышанного: в начале предложения — с заглавной, остальное как вписали. */
function fit(word: string, at: number, text: string): string {
  const before = text.slice(0, at).trimEnd();
  const starts = !before || /[.!?…\n]["»”)]*$/u.test(before);
  return starts && /^\p{Ll}/u.test(word) ? word[0]!.toUpperCase() + word.slice(1) : word;
}

export interface Replaced {
  text: string;
  /** Сколько раз заменили (0 — услышанного слова в тексте нет) */
  count: number;
}

/**
 * Заменить услышанное слово выбранным в тексте рассказа: в предложении, похожем на предложение расшифровки, — все
 * вхождения; такого предложения не нашли — первое вхождение. Другие места текста не трогаем: то же слово рядом могло
 * быть сказано верно.
 */
export function replaceWord(text: string | null, heard: string, word: string, sentence: string, lang: BookLang = "ru"): Replaced {
  const to = norm(word);
  if (!text || !to || !norm(heard)) return { text: text ?? "", count: 0 };
  if (lang !== "ru") {
    // Л5b: форма слова по правилам языка (Асанға → Әлібекке, 영숙이 → 영수가) — та же замена, что у словаря имён
    const at = findSentence(text, heard, sentence, lang);
    if (!at) return replaceName(text, heard, to, lang, { limit: 1 });
    const r = replaceName(at.text, heard, to, lang);
    return { text: text.slice(0, at.start) + r.text + text.slice(at.end), count: r.count };
  }
  const s = findSentence(text, heard, sentence);
  const spans = s ? wordSpans(s.text, heard).map((x) => ({ start: s.start + x.start, end: s.start + x.end })) : wordSpans(text, heard).slice(0, 1);
  if (!spans.length) return { text, count: 0 };
  let out = text;
  for (const sp of [...spans].reverse()) out = out.slice(0, sp.start) + fit(to, sp.start, out) + out.slice(sp.end);
  return { text: out, count: out === text ? 0 : spans.length };
}

/** Свой вариант семьи: буквы есть, без цифр-мусора и не длиннее MAX_WORD_LEN; null — не годится. */
export function cleanWord(raw: string): string | null {
  const w = norm(raw).replace(/^["«“]+|["»”]+$/gu, "").trim();
  if (!w || w.length > MAX_WORD_LEN || !/\p{L}/u.test(w) || /[<>{}[\]\\/|@#$%^&*=+_~`]/u.test(w)) return null;
  return w;
}

/** Решённые вопросы — не показываем. */
export interface WordStored {
  kind: string;
  key: string;
}

/**
 * Карточки «Проверьте слово»: по каждому рассказу с сомнительными местами — не больше 5 (имена и места — первыми; потом
 * в порядке расшифровки), без решённых. Пятёрка выбирается до отсева решённых: решили одну — новой шестой не появляется.
 */
export function wordChecks(stories: readonly WordStory[], stored: readonly WordStored[]): WordCheck[] {
  const decided = new Set(stored.filter((d) => d.kind === "asr").map((d) => d.key));
  const out: WordCheck[] = [];
  for (const st of stories) {
    const src = wordSource(st);
    if (st.parent_story_id || !src.text?.trim()) continue;
    const seen = new Set<string>();
    const items = parseUnsure(st.asr_unsure)
      .filter((u) => (seen.has(low(u.heard)) ? false : (seen.add(low(u.heard)), true)))
      .map((u, i) => ({ u, i, kind: wordKind(u) }))
      .sort((a, b) => Number(b.kind !== "word") - Number(a.kind !== "word") || a.i - b.i)
      .slice(0, MAX_WORD_CHECKS);
    for (const { u, kind } of items) {
      const key = wordKey(st.id, u);
      if (decided.has(key)) continue;
      const inText = findSentence(src.text, u.heard, u.sentence, src.lang);
      const sentence = inText?.text ?? u.sentence;
      const at = wordSpans(sentence, u.heard, src.lang)[0] ?? null;
      out.push({ key, storyId: st.id, storyTitle: src.title ?? st.title, heard: u.heard, suggestion: u.suggestion, reason: u.reason, sentence, mark: at, kind });
    }
  }
  return out;
}

/** «Проверьте слово · 2 слова» — подпись счётчика. */
export function wordsCountText(n: number): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return `${n} слово`;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return `${n} слова`;
  return `${n} слов`;
}
