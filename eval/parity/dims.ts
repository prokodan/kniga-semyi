// [Л7-аудит] Матрица паритета языков — измерения и общие помощники тестов eval/parity/*.test.ts.
// Только тесты и документы: кода продукта этот файл не меняет. Отчёт — docs/audit/2026-12-18-languages.md.
//
// Измерения (задание Данила 18.12; ТР2 #1540 — + tr): язык рассказа {ru, kk, ko, en, uk, tr} × языки книги {моно на каждом, ru+X, X+ru,
// пары без русского kk|en, uk|ko, kk|tr, tr|en} × пакет традиций {general, koryo, kz, ua} × флаги (book_any_lang,
// interview_lang_full, start_v3, lang_live — вкл / выкл; у книги и рассказа с tr — ещё lang_tr / spoken_tr, ТР4 #1547).
// Полное произведение — 6 × 20 × 4 × 16 = 7 680 сценариев;
// каждый шаг пути гоняет только те измерения, от которых он зависит (иначе один и тот же код проверялся бы сотни раз).
import type { BookLang } from "@/lib/types";

/** Языки рассказа матрицы. «ko» — рассказ целиком на корё мар (spoken_langs = ["koryo"]): так его знает движок. */
export const STORY_LANGS = ["ru", "kk", "ko", "en", "uk", "tr"] as const;
export type StoryLang = (typeof STORY_LANGS)[number];

/** Языки книги: шесть моно, ru+X, X+ru и четыре пары без русского. Первый — основной. ТР4 (#1547): + наборы с tr. */
export const BOOK_SETS: readonly (readonly BookLang[])[] = [
  ["ru"],
  ["kk"],
  ["ko"],
  ["en"],
  ["uk"],
  ["tr"],
  ["ru", "kk"],
  ["ru", "ko"],
  ["ru", "en"],
  ["ru", "uk"],
  ["ru", "tr"],
  ["kk", "ru"],
  ["ko", "ru"],
  ["en", "ru"],
  ["uk", "ru"],
  ["tr", "ru"],
  ["kk", "en"],
  ["uk", "ko"],
  ["kk", "tr"],
  ["tr", "en"],
];

/**
 * ТР3 (#1551) → ТР4 (#1547): ещё две пары с турецким без русского (tr | ko, uk | tr) — для шагов книги и истории, где путь зависит
 * от пары языков (модель PDF, переводы). /start и цена от пары не зависят — там их покрывают наборы BOOK_SETS.
 */
export const TR_EXTRA_SETS: readonly (readonly BookLang[])[] = [
  ["tr", "ko"],
  ["uk", "tr"],
];

/** ТР4: турецкие буквы — по ним видно, что текст или подпись написаны по-турецки, а не латиницей «как по-английски». */
export const TR_LETTERS = /[çğıöşüİ]/u;

export const PACKS = ["general", "koryo", "kz", "ua", "tr"] as const;
export type Pack = (typeof PACKS)[number];

export const FLAGS = ["book_any_lang", "interview_lang_full", "start_v3", "lang_live"] as const;
export type MatrixFlag = (typeof FLAGS)[number];
export type FlagSet = Readonly<Record<MatrixFlag, boolean>>;

/** Все 16 наборов четырёх флагов матрицы. */
export const FLAG_SETS: readonly FlagSet[] = Array.from({ length: 1 << FLAGS.length }, (_, mask) =>
  Object.fromEntries(FLAGS.map((f, i) => [f, Boolean(mask & (1 << i))])) as FlagSet,
);

export const flagsLabel = (f: Partial<FlagSet>): string =>
  FLAGS.filter((k) => k in f)
    .map((k) => `${f[k] ? "+" : "−"}${k}`)
    .join(" ") || "без флагов";

export const bookLabel = (langs: readonly string[]): string => langs.join("|");

/** spoken_langs рассказчика, который рассказывает целиком на языке матрицы (как их пишет /start и лист «Вопросы»). */
export const spokenOf = (lang: StoryLang): string[] => (lang === "ko" ? ["koryo"] : [lang]);

/** Пакеты семьи в том виде, в каком их хранит families.culture_packs (general — всегда первым). */
export const packsOf = (pack: Pack): string[] => (pack === "general" ? ["general"] : ["general", pack]);

// ── Образцы речи: один и тот же рассказ на шести языках. Факты (год, имена, место) — одни и те же: по ним меряем потери. ──

export interface Sample {
  /** Ответ рассказчика (расшифровка) */
  text: string;
  /** Год, который должен дойти до книги четырьмя цифрами */
  year: string;
  /** Место — как пишется на этом языке */
  place: string;
  /** Имя отца — как пишется на этом языке */
  father: string;
}

export const SAMPLES: Readonly<Record<StoryLang, Sample>> = {
  ru: {
    text: "Я родилась в 1941 году в Уштобе. Отца звали Сан Ир, он был бригадиром в колхозе, а мама учила детей в школе. Мы жили в большом доме все вместе.",
    year: "1941",
    place: "Уштобе",
    father: "Сан Ир",
  },
  kk: {
    text: "Мен 1941 жылы Үштөбеде тудым. Әкемнің аты Сан Ир, ол колхозда бригадир болды, анам мектепте бала оқытты. Біз үлкен үйде бәріміз бірге тұрдық.",
    year: "1941",
    place: "Үштөбе",
    father: "Сан Ир",
  },
  ko: {
    text: "나는 1941년에 우슈토베에서 태어났다. 아버지 이름은 산일이고 콜호스 작업반장이었다. 어머니는 학교에서 아이들을 가르쳤다. 우리는 큰 집에서 다 같이 살았다.",
    year: "1941",
    place: "우슈토베",
    father: "산일",
  },
  en: {
    text: "I was born in 1941 in Ushtobe. My father's name was San Ir, he was a team leader on the collective farm, and my mother taught children at school. We all lived together in a big house.",
    year: "1941",
    place: "Ushtobe",
    father: "San Ir",
  },
  uk: {
    text: "Я народилася 1941 року в Уштобе. Батька звали Сан Ір, він був бригадиром у колгоспі, а мама вчила дітей у школі. Ми жили у великій хаті всі разом.",
    year: "1941",
    place: "Уштобе",
    father: "Сан Ір",
  },
  // ТР2 (#1540): турецкий — те же факты; суффиксы после имён и мест через апостроф (Uştobe'de, San İr'di)
  tr: {
    text: "1941 yılında Uştobe'de doğdum. Babamın adı San İr'di, kolhozda ekip başıydı, annem de okulda çocuklara ders verirdi. Büyük bir evde hep birlikte yaşardık.",
    year: "1941",
    place: "Uştobe",
    father: "San İr",
  },
};

// ── Сторож «русский текст там, где русского быть не должно» ─────────────────────────────────────────────────────────
// Независим от сторожа продукта (lib/interview/phrases/guard.ts): свой список служебных слов и свои правила по буквам.
// Грубый, но без ложных тревог на именах и заимствованиях: одно русское слово в чужой фразе — не находка.

const HANGUL = /[ᄀ-ᇿ㄰-㆏가-힣]/u;
const CYR = /[Ѐ-ӿ]/u;
const KK_ONLY = /[әғқңөұүһ]/iu;
const UK_ONLY = /[їєґ]/iu;
const RU_NOT_UK = /[ыэёъ]/iu;

/** Служебные слова, которые пишутся так только по-русски (ни в казахском, ни в украинском таких написаний нет). */
const RU_ONLY_WORDS = new Set([
  "что", "это", "этот", "эта", "эти", "вы", "вас", "вам", "очень", "когда", "где", "как", "было", "была", "были", "был",
  "тоже", "ещё", "еще", "мне", "меня", "он", "она", "они", "мы", "или", "уже", "если", "можно", "пожалуйста", "спасибо",
  "расскажите", "помните", "сколько", "лет", "какой", "какая", "какие", "кто", "чем", "для", "без", "при", "после",
  "глава", "главы", "книга", "книги", "книгу", "семьи", "семья", "рассказ", "рассказы", "русский", "русском", "язык",
  "языке", "нашей", "наши", "наша", "слова", "внукам", "наказ", "рецепт", "рецепты", "голос", "послушайте", "содержание",
  "собрано", "здесь", "ещё", "только", "будет", "нет", "да", "и", "не", "с", "из", "от",
]);
/** Слова из списка выше, которые в украинском пишутся так же — в украинской фразе они не примета русского. */
const SHARED_WITH_UK = new Set(["мене", "до", "за", "на", "по", "про", "так", "але", "вона", "він", "ми", "вам", "вас", "книга", "книги", "книгу", "голос", "слова", "рецепт", "рецепти", "да", "не", "з", "от", "ви", "і"]);
/** …и в казахском: заимствования и совпадения («мен» — «я», «да» — частица). */
const SHARED_WITH_KK = new Set(["да", "не", "рецепт", "мен", "от", "ал", "он", "ол", "мы"]);

const wordsOf = (s: string): string[] => s.toLowerCase().match(/[\p{L}']+/gu) ?? [];
const lettersOf = (s: string): string[] => [...s].filter((c) => /\p{L}/u.test(c));

/**
 * Похоже ли, что строка написана по-русски, хотя должна быть на языке `lang`. ru — всегда false.
 * ko / en / tr: больше трети букв — кириллица (имена и слова семьи в своей графике допустимы).
 * kk: нет ни одной казахской буквы и есть два и больше чисто русских служебных слова.
 * uk: есть ы / э / ё / ъ или два и больше чисто русских служебных слова при отсутствии ї / є / ґ.
 */
export function looksRussian(text: string | null | undefined, lang: string): boolean {
  const s = (text ?? "").trim();
  if (!s || lang === "ru") return false;
  const letters = lettersOf(s);
  if (!letters.length) return false;
  if (lang === "ko" || lang === "en" || lang === "tr") {
    const cyr = letters.filter((c) => CYR.test(c)).length;
    return cyr / letters.length > 1 / 3;
  }
  const ws = wordsOf(s);
  if (lang === "kk") {
    if (KK_ONLY.test(s)) return false;
    return ws.filter((w) => RU_ONLY_WORDS.has(w) && !SHARED_WITH_KK.has(w)).length >= 2;
  }
  if (lang === "uk") {
    if (RU_NOT_UK.test(s)) return true;
    if (UK_ONLY.test(s)) return false;
    return ws.filter((w) => RU_ONLY_WORDS.has(w) && !SHARED_WITH_UK.has(w)).length >= 2;
  }
  return false;
}

/** Письменность строки подходит языку: ko — есть хангыль, en / tr — есть латиница и нет кириллицы, kk / uk / ru — кириллица. */
export function scriptFits(text: string, lang: string): boolean {
  if (lang === "ko") return HANGUL.test(text);
  if (lang === "en" || lang === "tr") return /[a-zçğıöşüİ]/i.test(text) && !CYR.test(text);
  return CYR.test(text);
}

/** Все строки объекта (рекурсивно) — чтобы проверить «нет русского» у ответа движка целиком, не перечисляя поля. */
export function stringsIn(value: unknown, path = "", out: { path: string; text: string }[] = []): { path: string; text: string }[] {
  if (typeof value === "string") out.push({ path, text: value });
  else if (Array.isArray(value)) value.forEach((v, i) => stringsIn(v, `${path}[${i}]`, out));
  else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) stringsIn(v, path ? `${path}.${k}` : k, out);
  return out;
}


/**
 * Issues находок аудита (метка audit-l7). Известный провал в матрице — `it.fails(«… · #N»)`: тест остаётся зелёным, пока
 * дефект есть, и краснеет, когда его починили, — тогда `it.fails` меняют на `it` и строку находки закрывают.
 */
export const ISSUES = {
  A01: "#1394",
  A02: "#1395",
  A03: "#1396",
  A04: "#1397",
  A05: "#1398",
  A06: "#1399",
  A07: "#1400",
  A08: "#1401",
  A09: "#1402",
  A10: "#1403",
  A12: "#1404",
  A13: "#1405",
  A14: "#1406",
  A15: "#1407",
  A18: "#1408",
  A19: "#1409",
  A20: "#1410",
  A21: "#1411",
} as const;

/** Книга, в которой есть английский, украинский или турецкий (языки за флагом book_any_lang; tr — ещё и за lang_tr). */
export const hasNewLang = (langs: readonly string[]): boolean => langs.includes("en") || langs.includes("uk") || hasTr(langs);

/** ТР4 (#1547): в книге (или у рассказа) есть турецкий — нужен флаг lang_tr (у рассказа — spoken_tr) сверх book_any_lang. */
export const hasTr = (langs: readonly string[]): boolean => langs.includes("tr");

/**
 * ТР4 (#1547): флаги языков книги семьи матрицы — как у семьи, которая выбрала эти языки: lang_kk, book_any_lang (any) и
 * lang_tr, если в наборе есть турецкий (у семьи с tr флаг включён, иначе книгу с tr ей не создать).
 */
export const bookFlagsFor = (langs: readonly string[], any = true): { kk: true; any: boolean; tr: boolean } => ({ kk: true, any, tr: hasTr(langs) });

/** ТР4 (#1547): флаги языков рассказа матрицы (spoken_kk / en / uk / ko включены, как раньше; spoken_tr — у рассказа по-турецки и у турецких традиций, А5). */
export const spokenFlagsFor = (lang: StoryLang, pack?: Pack): { kk: true; en: true; uk: true; ko: true; tr: boolean } => ({ kk: true, en: true, uk: true, ko: true, tr: lang === "tr" || pack === "tr" });

/** ТР4 (#1547): labs семьи матрицы — book_any_lang и, если в книге есть турецкий, lang_tr (как у семьи, выбравшей tr). */
export const labsFor = (langs: readonly string[]): string[] => (hasTr(langs) ? ["book_any_lang", "lang_tr"] : ["book_any_lang"]);
