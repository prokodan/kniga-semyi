// Волна 3a (docs/v2/BOOK_ASSEMBLER.md §3.8, флаг book_assembler): вставка «Наказ внукам» — в конце книги.
// 1–5 фраз рассказчика из раздела «Слова внукам», ДОСЛОВНО: каждая фраза — подстрока текста своей истории (после
// редактора). Выбор — кодом, без ИИ: только фразы-обращения к детям и внукам («берегите друг друга», «родной язык не
// забывайте», «балаларым…»). Яркая фраза истории (quote) идёт первой, только если она сама — обращение: eval 3a показал,
// что quote раздела — чаще ответ о внуках («Максим весной на рыбалку со мной ездил»), а не наказ. Нет раздела или нет
// годных фраз — вставки нет. Голос вставки — QR на свои же истории (страница голосов главы «Слова внукам» или голос одной
// истории). Чистые функции.
import type { BookLang } from "@/lib/types";
import { listedLanguages } from "@/lib/i18n/languages";
import { lowerIn } from "@/lib/i18n/case";
import { OTK_THRESHOLDS } from "@/lib/otk/spec";
import { rulesOf, type ChapterLang } from "../assemble/lang-rules";
import { englishWords, ruWords } from "../words";
import { splitParagraphs, splitSentences, tokens } from "../assemble/metrics";

export interface BehestStory {
  id: string;
  /** Текст истории после редактора (text_ru) */
  text: string;
  quote: string | null;
}

export interface BehestPhrase {
  text: string;
  storyId: string;
}

export const BEHEST_TITLE = "Наказ внукам";
/**
 * Л2b-2 (#1305, флаг book_any_lang): заголовок вставки на языке рассказа. ko / en / uk / kk / tr — черновик до вычитки
 * носителем (#1286); показ книги на этих языках — Л2c, до него страница и PDF берут BEHEST_TITLE.
 */
export const BEHEST_TITLES: Readonly<Record<BookLang, string>> = { ru: BEHEST_TITLE, kk: "Немерелерге өсиет", ko: "손주들에게 남기는 말", en: "Words for my grandchildren", uk: "Наказ онукам", tr: "Torunlarıma sözlerim" };
export const BEHEST_MAX: number = OTK_THRESHOLDS.behestMax;
/** Фраз из одной истории — не больше: наказ собирается из разных рассказов. */
const PER_STORY = 2;
const MIN_WORDS = 3;
const MAX_WORDS = 28;

const squeeze = (s: string) => s.replace(/\s+/g, " ").trim();
const unquote = (s: string) => squeeze(s).replace(/^[«"„“]+|[»"”]+$/g, "").trim();

/** Обращение к детям и внукам: повелительное «берегите», «не забывайте», «живите», «будьте», «учитесь» — или прямое «внуки», «дети мои». */
const DIRECT = /(?<![\p{L}])(внук[иа]?м?|внучк[иа]м?|правнук[иа]м?|дети мои|детки|балаларым|немерелерім|қарақтарым|қарағым)(?![\p{L}])/iu;
const IMPERATIVE = /(?<![\p{L}])[\p{L}]{2,}(?:йте|йтесь|ите|итесь|ьте|ьтесь)(?![\p{L}])/giu;
/** «…ите» бывает не только в обращении: «родители», «учителя», «жители» — такие слова обращением не считаем. */
const NOT_IMPERATIVE = /^(родител|учител|жител|строител|водител|зрител|любител|посетител|воспитател|председател|руководител)/i;

/**
 * Казахское обращение (#548, рассказ по-казахски): повелительное множественного числа («сақтаңдар», «ұмытпаңдар»,
 * «біліңіздер») и отрицательное единственного от шести букв («ұмытпа», «тастама» — короче бывают обычные слова: «алма»).
 */
const IMPERATIVE_KK = /(?<![\p{L}])(?:[\p{L}]{2,}(?:ңдар|ңдер|ңыздар|ңіздер)|[\p{L}]{4,}(?:па|пе|ба|бе|ма|ме))(?![\p{L}])/iu;
const KK_LETTER = /[әғқңөұүһі]/i;

/** После предлога «…ите» — существительное («в защите», «на орбите»), а не обращение. */
const AFTER_PREPOSITION = /(?<![\p{L}])(в|во|на|о|об|при|по|к|у|от|из|для|без|с|со)\s+$/iu;

function isAddress(sentence: string, lang: ChapterLang = "ru"): boolean {
  // Л2b-2: у рассказа на kk / ko / en / uk обращение узнаём по правилам его языка (lang-rules.ts: слова «внуки», «дети
  // мои» и повелительная форма); русские окончания «…ите / …йте» на таком тексте не работают. Без языка — как раньше.
  const rules = rulesOf(lang);
  if (rules) return rules.address.test(sentence);
  if (DIRECT.test(sentence)) return true;
  // казахская фраза (есть казахские буквы) с повелительной формой
  if (KK_LETTER.test(sentence) && IMPERATIVE_KK.test(sentence)) return true;
  return [...sentence.matchAll(IMPERATIVE)].some((m) => !NOT_IMPERATIVE.test(m[0]) && !AFTER_PREPOSITION.test(sentence.slice(0, m.index)));
}

/** ТР3: языки, где апостроф внутри слова не делит его (en «father's», tr «Ahmet'in»). Строка, а не ChapterLang: tr туда добавят в lang-rules. */
const apostropheWords = (lang: string) => lang === "en" || lang === "tr";
const isTr = (lang: string) => lang === "tr";

/** Годная фраза: целая, не вопрос, без «[неразборчиво]», 3–28 слов. */
function fits(phrase: string, lang: ChapterLang = "ru"): boolean {
  // Л11b (#1465): 3–28 «русских слов» по языку рассказа (ru — как раньше)
  // ТР3: у tr, как у en, слово с апострофом («Ahmet'in», «Kızılorda'da») — одно слово; строчные — по правилам tr, иначе
  // fold делит «İyi» на два слова («i̇» — буква и отдельная точка)
  const said = isTr(lang) ? lowerIn(phrase, "tr") : phrase;
  const n = lang === "ru" ? tokens(phrase).length : ruWords(tokens(apostropheWords(lang) ? englishWords(said) : said).length, lang);
  // Л2b-2: «целая фраза» — с заглавной буквы; у письма без заглавных (ko) — с любой буквы
  const whole = rulesOf(lang)?.cased === false ? /^[\p{L}\d«"“—–-]/u : /^[\p{Lu}\d«"—–-]/u;
  return n >= MIN_WORDS && n <= MAX_WORDS && !/[?]/.test(phrase) && !/\[\s*неразборчиво/i.test(phrase) && whole.test(phrase);
}

/** Дословность: фраза — подстрока текста истории (пробелы и переводы строк не различаем, остальное — знак в знак). */
export function isVerbatim(phrase: string, storyText: string): boolean {
  const p = squeeze(phrase);
  return p.length > 0 && squeeze(storyText).includes(p);
}

/**
 * Фразы наказа: истории раздела «Слова внукам» по порядку книги; из каждой — фразы-обращения по порядку текста (яркая
 * фраза истории — первой, если она сама обращение и дословно стоит в тексте), не больше двух из истории и пяти всего.
 * Одна фраза — один раз. `lang` (Л2b-2, флаг book_any_lang) — язык рассказа: обращение узнаётся по его правилам.
 */
export function legacyBehest(stories: readonly BehestStory[], max = BEHEST_MAX, lang: ChapterLang = "ru"): BehestPhrase[] {
  const out: BehestPhrase[] = [];
  const has = (text: string) => out.some((x) => x.text.includes(text) || text.includes(x.text));
  for (const s of stories) {
    if (out.length >= max) break;
    const text = s.text ?? "";
    if (!text.trim()) continue;
    const mine: string[] = [];
    const quote = unquote(s.quote ?? "");
    if (quote && isAddress(quote, lang) && fits(quote, lang) && isVerbatim(quote, text)) mine.push(quote);
    for (const sentence of splitParagraphs(text).flatMap(splitSentences)) {
      const phrase = squeeze(sentence);
      if (mine.length >= PER_STORY) break;
      if (!isAddress(phrase, lang) || !fits(phrase, lang) || !isVerbatim(phrase, text)) continue;
      if (mine.some((x) => x.includes(phrase) || phrase.includes(x))) continue;
      mine.push(phrase);
    }
    for (const phrase of mine.slice(0, PER_STORY)) {
      if (out.length >= max) break;
      if (!has(phrase)) out.push({ text: phrase, storyId: s.id });
    }
  }
  return out;
}

// ---------------- «Наказ» на языках книги (#548) ----------------

/**
 * Перевод фраз «Наказа» (флаг book_assembler). Фразы — дословно на языке рассказа (origin): по-русски или, если рассказ
 * по-казахски, по-казахски. Перевод на другой язык книги делает перевод главы (те же правила и проверки: имена по
 * словарю семьи, обратный перевод другой моделью — lib/book/level/behest-run.ts). Фраза, у которой годного перевода нет,
 * остаётся только на языке рассказа: вставка из-за этого не пропадает. Хранится в scores.behest ГЛАВНОЙ строки главы
 * «Слова внукам» (book_chapters, язык оригинала) — пересборка главы сбрасывает и перевод.
 */
export interface StoredBehest {
  /** Из чего сделано: фразы, язык оригинала, языки перевода, версия правил */
  hash: string;
  /** Язык фраз (Л2b-1: любой язык книги) */
  origin: BookLang;
  /** Языки, на которые перевод уже сделан (у фразы без годного перевода в tr этого языка нет) */
  langs: string[];
  phrases: { text: string; storyId: string; tr: Record<string, string> }[];
}

export const BEHEST_TR_VERSION = 1;

/** Прочитать scores.behest (осторожно: форма из базы). */
export function readBehest(scores: Record<string, unknown> | null | undefined): StoredBehest | null {
  const b = (scores ?? {})["behest"];
  if (!b || typeof b !== "object") return null;
  const o = b as Partial<StoredBehest>;
  if (typeof o.hash !== "string" || !Array.isArray(o.phrases)) return null;
  return {
    hash: o.hash,
    origin: typeof o.origin === "string" && (listedLanguages("book") as readonly string[]).includes(o.origin) ? o.origin : "ru",
    langs: Array.isArray(o.langs) ? o.langs.filter((l): l is string => typeof l === "string") : [],
    phrases: o.phrases
      .filter((p): p is StoredBehest["phrases"][number] => Boolean(p && typeof p === "object" && typeof (p as { text?: unknown }).text === "string"))
      .map((p) => ({ text: p.text, storyId: typeof p.storyId === "string" ? p.storyId : "", tr: p.tr && typeof p.tr === "object" ? Object.fromEntries(Object.entries(p.tr).filter(([, v]) => typeof v === "string" && v.trim())) : {} })),
  };
}

/** «Наказ» для показа: фразы на языке рассказа и их переводы на языки книги. */
export interface BehestView {
  /** Язык фраз (язык рассказа) */
  /** Язык фраз основной части (Л2b-1: любой язык рассказа) */
  lang: BookLang;
  phrases: { text: string; storyId: string; tr: Record<string, string> }[];
}

/**
 * Что показать во вставке. Рассказ по-русски — фразы считаются на лету (live, как раньше), перевод берём из сохранённого
 * по точному совпадению фразы: фраза изменилась — перевода нет, она идёт только по-русски. Рассказ по-казахски —
 * сохранённые фразы целиком (дословный казахский оригинал) с русским переводом; сохранённого нет — как раньше (live).
 */
export function behestView(live: readonly BehestPhrase[], stored: StoredBehest | null, liveLang: BookLang = "ru"): BehestView {
  if (stored && stored.origin !== "ru" && stored.phrases.length) return { lang: stored.origin, phrases: stored.phrases.map((p) => ({ ...p, tr: { ...p.tr } })) };
  // Л6a (#1382, флаг book_any_lang): фразы на лету — на языке рассказа (liveLang); перевод — сохранённый на том же языке
  const byText = new Map((stored?.origin === liveLang ? stored.phrases : []).map((p) => [squeeze(p.text), p.tr]));
  return { lang: liveLang, phrases: live.map((p) => ({ text: p.text, storyId: p.storyId, tr: { ...(byText.get(squeeze(p.text)) ?? {}) } })) };
}

/** Строка «Наказа» для показа: в основной (русской) части и переводы на остальные языки книги. */
export interface BehestLine {
  /** Как фраза стоит в основной части книги */
  text: string;
  /** Та же фраза на других языках книги; языка нет — у фразы нет годного перевода, она идёт только в основной части */
  tr: Partial<Record<"ko" | "kk", string>>;
  storyId: string;
}

/**
 * Строки «Наказа» для книги. Рассказ по-русски: фраза дословно, ниже — переводы, какие годны. Рассказ по-казахски:
 * в основной части — русский перевод, ниже — казахский оригинал дословно; годного русского перевода нет — фраза стоит
 * казахским оригиналом один раз (не пропадает).
 */
export function behestLines(view: BehestView): BehestLine[] {
  return view.phrases.map((p) => {
    if (view.lang === "kk") {
      const ru = p.tr.ru?.trim();
      return ru ? { text: ru, tr: { kk: p.text }, storyId: p.storyId } : { text: p.text, tr: {}, storyId: p.storyId };
    }
    const tr: BehestLine["tr"] = {};
    for (const l of ["ko", "kk"] as const) if (p.tr[l]?.trim()) tr[l] = p.tr[l]!.trim();
    return { text: p.text, tr, storyId: p.storyId };
  });
}

/** Сохранённый перевод «Наказа» рассказчика: scores.behest строки главы «Слова внукам» (любой язык строки). */
export function storedBehestOf(rows: readonly { block: string; storyteller_id: string | null; scores?: Record<string, unknown> | null }[], storytellerId: string | null | undefined): StoredBehest | null {
  if (!storytellerId) return null;
  for (const r of rows) {
    if (r.block !== "legacy" || r.storyteller_id !== storytellerId) continue;
    const b = readBehest(r.scores);
    if (b) return b;
  }
  return null;
}
