// #495 (docs/v2/BOOK_ASSEMBLER.md §3.6, флаг book_assembler): язык оригинала главы.
// Рассказ по-казахски: редактор пишет text_ru — русскую версию (перевод). Сборщик складывал главу из неё и переводил
// обратно на казахский: «перевод → сборка → перевод обратно», слова рассказчика терялись дважды, а «Голос» мерить было
// нечем. Теперь язык главы решает сам рассказ: если ответы раздела в основном казахские, глава собирается из оригинала —
// слов рассказчика на языке рассказа, — «Голос» считается по этим же ответам, а русская глава получается переводом
// kk → ru. Рассказ по-русски с казахскими словами (книга ru,kk) — как раньше: оригинал — text_ru после редактора.
// Чистые функции: их читают сервер (job.ts) и eval (eval/assembler-after.ts).
//
// Л2b-1 (#1307, флаг book_any_lang): язык оригинала — любой язык рассказа. Кандидаты — storytellers.spoken_langs (языки
// книги кроме ru) и всегда kk (как #495); по каждому — доля его слов в ответах раздела, смешанная речь — по большинству
// (самая большая доля не меньше порога ORIGIN_SHARE). kk меряется теми же эвристиками #495 (kazakhShare), их тесты не
// менялись. Узнать язык — ещё не собирать на нём: можно ли семье главу на этом языке, решает лестница (native-stage.ts).
//
// Л8d (A-09, #1402): короткий ответ и ответ не на выбранном языке. Кандидаты — все языки книги (`known`), языки рассказа —
// первыми (при равной доле побеждают они). Порог длины — по языку вопросов сессии (questionLangOf) через коэффициент языка
// Л8c (wordsFor, lib/interview/lang-words.ts: тот же рассказ — 29 слов ru, 23 kk, 19 ko, 37 en, A-12): ORIGIN_MIN_WORDS «русских»
// слов — это 12 слов ru / uk, 10 kk, 8 ko, 15 en. Короче порога язык не меряем большинством, а берём
// язык вопросов сессии (кириллица kk / uk неоднозначна — только он) или однозначную письменность (хангыль, латиница) языка
// рассказа; иначе — ru, как раньше. Путь без book_any_lang (chapterOrigin, #495) не меняется.
import { KK_WORDS, wordsFor } from "@/lib/interview/lang-words";
import { questionLangOf } from "@/lib/interview/phrases/lang";
import type { BookLang } from "@/lib/types";

const KK_LETTER = /[әғқңөұүһі]/i;

// Частые казахские слова без казахских букв — общий список с textLang (lib/interview/lang-words.ts, Л11a #1463).

const words = (s: string) => s.toLowerCase().match(/[\p{L}]+/gu) ?? [];

/** Доля казахских слов текста: слово с казахской буквой или частое казахское слово. Цифры и знаки не считаем. */
export function kazakhShare(text: string): number {
  const w = words(text);
  if (!w.length) return 0;
  return w.filter((x) => KK_LETTER.test(x) || KK_WORDS.has(x)).length / w.length;
}

/** Меньше слов — язык по тексту не судим (одно «Иә, балам» ничего не значит). */
export const ORIGIN_MIN_WORDS = 12;
/**
 * Порог казахского оригинала. Казахская речь даёт 0,45–0,7 (остальное — имена, советские слова, общие слова); русская
 * со вставками (Сәуле: «Көке мой шофёром работал, апа в колхозе») — 0,05–0,25.
 */
export const ORIGIN_KK_SHARE = 0.4;

export function isKazakhText(text: string | null | undefined): boolean {
  const t = text ?? "";
  return words(t).length >= ORIGIN_MIN_WORDS && kazakhShare(t) >= ORIGIN_KK_SHARE;
}

/** #495: язык «главной» строки главы. Л2b-1: любой язык книги (BookLang) — см. detectOrigin ниже; kk — частный случай. */
export type ChapterOrigin = BookLang;

export interface OriginStory {
  /** Слова рассказчика: основной ответ и ответы на уточнения (расшифровка) */
  answers: readonly string[];
  /** Текст истории после редактора (stories.text_ru) */
  textRu: string;
  /** Оригинал на языке рассказа, если он уже есть отдельным текстом (eval: text_kk рассказа по-казахски) */
  textKk?: string | null;
}

/** Язык оригинала главы: казахский — если слова рассказчика в разделе в основном казахские; иначе русский. */
export function chapterOrigin(stories: readonly Pick<OriginStory, "answers">[]): "ru" | "kk" {
  return isKazakhText(stories.flatMap((s) => s.answers).join("\n")) ? "kk" : "ru";
}

// ── Л2b-1: любой язык рассказа ──────────────────────────────────────────────────────────────────────────────────

const KK_ONLY = /[әғқңөұүһ]/i;
const UK_LETTER = /[їєґ]/i;
/** Частые украинские слова без «ї є ґ» (и не русские): по ним узнаём украинскую фразу. */
const UK_WORDS = new Set(
  (
    "що як це але або бо коли де вже ще дуже після між батько батька бабуся дідусь син донька " +
    "ми ви вони вона воно мене мій мої наші був було були працював працювала народився народилася році рік селі " +
    "місто місті школі війна війни казав казала сказав нас їх його її діти дитина хаті завжди ніколи тоді"
  ).split(/\s+/),
)
/** Русские частые слова, которые украинская эвристика с «і» могла бы спутать: здесь они не украинские. */
const RU_COMMON = new Set("и в на не что как это был была было были мы мне мой моя отец мать мама дом село школа война".split(" "));

/** Доля украинских слов: «ї є ґ», частые украинские слова; «і» без казахских букв — только если казахского в тексте нет. */
export function ukrainianShare(text: string): number {
  const w = words(text);
  if (!w.length) return 0;
  const kkText = w.filter((x) => KK_ONLY.test(x)).length / w.length >= 0.02;
  return w.filter((x) => UK_LETTER.test(x) || UK_WORDS.has(x) || (!kkText && /і/i.test(x) && !RU_COMMON.has(x))).length / w.length;
}

/** Доля английских слов (латиница). */
export function englishShare(text: string): number {
  const w = words(text);
  if (!w.length) return 0;
  return w.filter((x) => /^[a-z]+$/i.test(x)).length / w.length;
}

// ТР3: частые турецкие слова без турецких букв («ve», «bir», «babam») и английские служебные слова — чтобы латиница
// с турецкими буквами в именах («My father Ahmet lived in İstanbul») не стала турецкой, а турецкий без ç ğ ı ö ş ü
// в коротком ответе («Evet, babam orada.») — узнавался.
const TR_WORDS = new Set(
  ("ve bir bu ben biz sen siz da de ki ne ama ile gibi kadar sonra var yok evet idi diye daha her hep beni bana bize bizi bizim benim " +
    "onun onlar onlara bunu bunlar sonra beri bile yani tabii efendim hem iyi yeni eski kendi ondan orada burada oraya buraya zaman sene " +
    "anne annem anam baba babam dede dedem nine ninem nene nenem abla ablam abi abim amca amcam teyze teyzem hala halam " +
    "okul okula okulda ev evde eve evimiz evimizde geldi gitti oldu dedi derdi gelince olarak bize sizin").split(" "),
);
const EN_WORDS = new Set(
  "the and my was were of we to he she it is our with for his her they that at from had but not when me us there this would have after before mother father i a an".split(" "),
);
/** Буквы казахской латиницы (2021), которых нет в турецком: такой текст — kk-латиница, не tr. */
const KK_LATIN = /[äñqū]/u;

/**
 * ТР1 / ТР3: доля турецких слов. Слово турецкое, если в нём только буквы турецкого алфавита (без q w x и букв казахской
 * латиницы ä ñ q ū). Текст турецкий, если в нём есть турецкие буквы (ç ğ ı İ ö ş ü) или частые турецкие слова — и их не
 * меньше, чем английских служебных слов; казахская латиница (≥ 2 слов или ≥ 10 % слов с ä ñ q ū) — не турецкий.
 */
export function turkishShare(text: string): number {
  // регистр — по правилам tr: «İ» → «i», «I» → «ı» (toLowerCase дал бы «i̇» с отдельной точкой)
  const w = text.replace(/İ/g, "i").toLocaleLowerCase("tr").match(/[\p{L}]+/gu) ?? [];
  if (!w.length) return 0;
  const kkLatin = w.filter((x) => KK_LATIN.test(x)).length;
  if (kkLatin >= 2 || kkLatin / w.length >= 0.1) return 0;
  const latin = w.filter((x) => /^[a-pr-vyzçğıöşüâîû]+$/u.test(x));
  const lettered = latin.filter((x) => /[çğıöşü]/u.test(x)).length;
  const signal = lettered + latin.filter((x) => TR_WORDS.has(x)).length;
  // английские слова — обычным toLowerCase: с локалью tr «I», «In» стали бы «ı», «ın»
  const en = words(text.replace(/İ/g, "i")).filter((x) => EN_WORDS.has(x)).length; // Х2: «İ» → «i», иначе «İstanbul» дал бы en-слово «i»
  if (!signal || en >= signal) return 0;
  // без турецких букв — только по частым словам, и они должны быть заметной частью ответа
  if (!lettered && signal / w.length < 0.3) return 0;
  return latin.length / w.length;
}

/** Доля корейских слов (хангыль). */
export function koreanShare(text: string): number {
  const w = words(text);
  if (!w.length) return 0;
  return w.filter((x) => /[\uac00-\ud7af\u1100-\u11ff\u3130-\u318f]/u.test(x)).length / w.length;
}

/** Доля слов языка `lang` в тексте (ru — кириллица, которая не казахская и не украинская). */
export function langShare(text: string, lang: BookLang): number {
  switch (lang) {
    case "kk":
      return kazakhShare(text);
    case "uk":
      return ukrainianShare(text);
    case "en":
      return englishShare(text);
    case "ko":
      return koreanShare(text);
    case "tr":
      return turkishShare(text);
    case "ru": {
      const w = words(text);
      if (!w.length) return 0;
      return Math.max(0, w.filter((x) => /^[а-яё-]+$/i.test(x)).length / w.length - kazakhShare(text) - ukrainianShare(text));
    }
  }
}

/** Порог языка оригинала для любого языка — тот же, что у казахского (#495). */
export const ORIGIN_SHARE = ORIGIN_KK_SHARE;

/** Языки с однозначной письменностью среди языков книги: хангыль — только ko, латиница — en, латиница с ç ğ ı ö ş ü — tr (ТР3). */
const SCRIPT_LANGS: readonly BookLang[] = ["ko", "en", "tr"];

/** Языки рассказа как языки книги: корё мар → ko (письменность и вопросы — корейские), ru и незнакомые — нет. */
function spokenAsBook(spokenLangs: readonly string[] | null | undefined, known: readonly BookLang[]): BookLang[] {
  return [...new Set((spokenLangs ?? []).map((l) => (l === "koryo" ? "ko" : l)))].filter(
    (l): l is BookLang => l !== "ru" && (known as readonly string[]).includes(l),
  );
}

/**
 * Какой язык мерить. Л2b-1: kk всегда (#495) и языки рассказа. Л8d (A-09): все языки книги (`known`, кроме ru) — ответ не на
 * выбранном языке тоже узнаём; порядок — kk, языки рассказа (корё мар → ko), остальные: при равной доле побеждает выбранный.
 */
export function originCandidates(spokenLangs: readonly string[] | null | undefined, known: readonly BookLang[]): BookLang[] {
  const measurable: readonly BookLang[] = known.filter((l) => l !== "ru");
  return [...new Set<BookLang>(["kk" as BookLang, ...spokenAsBook(spokenLangs, known), ...measurable])].filter((l) => known.includes(l));
}

/** Короткий ответ латиницей, который может быть только турецким в сессии tr (см. shortOrigin). */
function shortTurkish(text: string): boolean {
  if (/\p{Script=Cyrillic}/u.test(text)) return false;
  const w = text.replace(/İ/g, "i").toLocaleLowerCase("tr").match(/[\p{L}]+/gu) ?? [];
  if (!w.length || !w.every((x) => /^\p{Script=Latin}+$/u.test(x))) return false;
  if (w.some((x) => KK_LATIN.test(x))) return false;
  // английские слова — обычным toLowerCase («I» → «i»), но «İ» сначала в «i»: иначе «İstanbul» дал бы «i» + «stanbul»
  return !words(text.replace(/İ/g, "i")).some((x) => EN_WORDS.has(x));
}

/**
 * Л8d (A-09): язык короткого ответа. Язык вопросов сессии (не ru), если его доля в ответе ≥ ORIGIN_SHARE; иначе язык рассказа
 * с однозначной письменностью (ko — хангыль, en — латиница) при той же доле; иначе ru (не судим — «Иә, балам» у русского
 * рассказчика с казахскими словами остаётся русским).
 */
function shortOrigin(text: string, session: string, spokenLangs: readonly string[] | null | undefined, known: readonly BookLang[]): BookLang {
  // Х2 (#1573): в сессии tr короткий ответ латиницей без турецких букв («Bilmiyorum.», «Ahmet.», «İstanbul.») — турецкий,
  // если в нём нет кириллицы, букв казахской латиницы и английских служебных слов (как «Ahmet.» у en → en)
  if (session === "tr" && (known as readonly string[]).includes("tr") && shortTurkish(text)) return "tr";
  if (session !== "ru" && (known as readonly string[]).includes(session) && langShare(text, session as BookLang) >= ORIGIN_SHARE) return session as BookLang;
  for (const lang of spokenAsBook(spokenLangs, known)) if (SCRIPT_LANGS.includes(lang) && langShare(text, lang) >= ORIGIN_SHARE) return lang;
  return "ru";
}

/**
 * Л2b-1: язык слов рассказчика в разделе — любой язык книги: язык с самой большой долей слов среди кандидатов, если доля ≥
 * ORIGIN_SHARE (смешанная речь — по большинству); иначе ru. Л8d (A-09): короче порога в словах языка вопросов сессии
 * (ORIGIN_MIN_WORDS через wordsFor Л8c) — shortOrigin. Только kk среди кандидатов — ответ тот же, что у chapterOrigin (#495).
 */
export function detectOrigin(
  stories: readonly Pick<OriginStory, "answers">[],
  opts: { spokenLangs?: readonly string[] | null; known: readonly BookLang[] },
): BookLang {
  const text = stories.flatMap((s) => s.answers).join("\n");
  const session = questionLangOf(opts.spokenLangs);
  if (wordsFor(words(text).length, session) < ORIGIN_MIN_WORDS) return shortOrigin(text, session, opts.spokenLangs, opts.known);
  let best: { lang: BookLang; share: number } | null = null;
  for (const lang of originCandidates(opts.spokenLangs, opts.known)) {
    const share = langShare(text, lang);
    if (share >= ORIGIN_SHARE && (!best || share > best.share)) best = { lang, share };
  }
  return best?.lang ?? "ru";
}

const clean = (s: string) => s.replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, "\n").trim();

/**
 * Текст истории для сборки главы на языке оригинала `origin`.
 * ru — text_ru, как всегда. kk — по порядку: готовый казахский текст истории; text_ru, если редактор оставил рассказ
 * по-казахски (тогда это и есть очищенный оригинал); иначе — сами слова рассказчика (ответ и ответы на уточнения,
 * каждый — своим абзацем). История раздела, рассказанная по-русски, остаётся русской: как сказано.
 */
export function originalText(story: OriginStory, origin: ChapterOrigin): { text: string; lang: ChapterOrigin } {
  if (origin === "ru") return { text: story.textRu, lang: "ru" };
  if (origin !== "kk") return originalTextIn(story, origin);
  if (story.textKk?.trim()) return { text: clean(story.textKk), lang: "kk" };
  if (isKazakhText(story.textRu) || kazakhShare(story.textRu) >= ORIGIN_KK_SHARE) return { text: story.textRu, lang: "kk" };
  const said = story.answers.map(clean).filter(Boolean).join("\n\n");
  if (said && kazakhShare(said) >= ORIGIN_KK_SHARE) return { text: said, lang: "kk" };
  return { text: story.textRu, lang: "ru" };
}

/**
 * Л2b-1: текст истории для главы на языке `origin` (не ru и не kk — у kk свои правила выше): готовый текст на этом языке
 * (textOwn — строка story_texts / eval); text_ru, если редактор оставил рассказ на этом языке; иначе — слова рассказчика
 * (ответ и ответы на уточнения, каждый — своим абзацем). История, рассказанная по-русски, остаётся русской: как сказано.
 */
export function originalTextIn(story: OriginStory & { textOwn?: string | null }, origin: Exclude<BookLang, "ru" | "kk">): { text: string; lang: BookLang } {
  if (story.textOwn?.trim()) return { text: clean(story.textOwn), lang: origin };
  if (langShare(story.textRu, origin) >= ORIGIN_SHARE) return { text: story.textRu, lang: origin };
  const said = story.answers.map(clean).filter(Boolean).join("\n\n");
  if (said && langShare(said, origin) >= ORIGIN_SHARE) return { text: said, lang: origin };
  return { text: story.textRu, lang: "ru" };
}
