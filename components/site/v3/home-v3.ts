// Д2a (#1196, флаг design_v3): данные главной v3 — чистые функции без сервера (их проверяет home-v3.test.ts).
//
// «Языки» (Ф4): список — storyAndBookLangs, то есть языки, где по реестру и флагам включены и рассказ, и книга; руками не пишем.
// Цена «книга от …» — самая низкая цена книги из каталога lib/payments/catalog.ts (прайс — PriceBook: из базы при
//   payments_v2, иначе зеркало каталога DEFAULT_PRICES).
// Образцы текста на первом экране и в «Как это работает» — вымышленный пример; kk и ko — вычитать носителем (заметки PR Д2a).
import { BLOCKS } from "@/content/questions/blocks";
import { GENERAL_QUESTIONS } from "@/content/packs/general/questions";
import { language } from "@/lib/i18n/languages";
import { storyAndBookLangs, type FlagOn } from "@/lib/i18n/story-and-book";
import { SKUS, sellable, type PriceBook } from "@/lib/payments/catalog";
import type { BookLang } from "@/lib/types";

export interface HomeLang {
  /** Он же — атрибут lang (BCP 47) */
  code: BookLang;
  /** Название на самом языке (реестр) */
  name: string;
}

/** Блок «Языки» и строка под кнопками первого экрана: где включены и рассказ, и книга, — в порядке реестра. */
export function homeLangs(on: FlagOn): HomeLang[] {
  return storyAndBookLangs(on).map((code) => ({ code, name: language(code).native }));
}

/**
 * Четыре карточки под списком языков (просьба Данила 26.12): номер и ключ текста. Своих вопросов о праздниках у английского
 * нет, а украинский и турецкий называем, только когда оба языка в списке. Обратный перевод — только ru → kk и ru → ko (backWanted).
 */
export function homeLangCards(langs: readonly HomeLang[]) {
  const wide = (["uk", "tr"] as const).every((c) => langs.some((l) => l.code === c));
  return [
    { n: 1, text: "v3home.langs.1.text" },
    { n: 2, text: wide ? "v3home.langs.2.all" : "v3home.langs.2.text" },
    { n: 3, text: "v3home.langs.3.text" },
    { n: 4, text: "v3home.langs.4.text" },
  ] as const;
}

/** Самая низкая цена книги (SKU вида book, который продаётся по прайсу), ₸; нет — null. */
export function minBookKzt(book: PriceBook, at: Date = new Date()): number | null {
  const prices = SKUS.filter((s) => s.kind === "book" && sellable(book, s.id, at))
    .map((s) => book.amounts[s.id])
    .filter((n): n is number => typeof n === "number" && n > 0);
  return prices.length ? Math.min(...prices) : null;
}

// ── Образцы: цитаты на трёх языках (первый экран) и путь «голос → глава → книга» ───────────────────────────

/** Цитата первого экрана по кругу: рассказ по-русски, рассказ по-казахски, книга по-корейски. kk и ko — вычитать носителем. */
const QUOTES: readonly { lang: "ru" | "kk" | "ko"; kind: "story" | "book"; text: string }[] = [
  { lang: "ru", kind: "story", text: "«Мама первым делом посадила во дворе перец — сказала: где растёт наш перец, там и дом»." }, // i18n-ok: образец
  { lang: "kk", kind: "story", text: "«Әжем бізге үнемі айтатын: бауырыңды ешқашан ұмытпа»." }, // i18n-ok: образец
  { lang: "ko", kind: "book", text: "어머니는 제일 먼저 마당에 고추를 심으셨다." },
];

/** Цитаты с подписью языка из реестра («Русский», «Қазақша», «한국어»). */
export const HERO_QUOTES = QUOTES.map((q) => ({ ...q, name: language(q.lang).native }));

/** Все три по кругу — только когда все их языки включены; иначе одна русская: язык, которого ещё нет, не показываем. */
export function heroQuotes(langs: readonly HomeLang[]): typeof HERO_QUOTES {
  return HERO_QUOTES.every((q) => langs.some((l) => l.code === q.lang)) ? HERO_QUOTES : HERO_QUOTES.slice(0, 1);
}

const CHILDHOOD = BLOCKS.findIndex((b) => b.id === "childhood");

/** Сцены «Как это работает»: настоящий вопрос банка о детстве, ответ-образец, разворот RU | 한국어 с номером и названием раздела. */
export const HOW_SAMPLE = {
  question: GENERAL_QUESTIONS.find((q) => q.id === "childhood-01")?.text ?? { ru: "" },
  words: "Осенью мы приехали в Уштобе. Мама первым делом посадила во дворе перец.".split(" "), // i18n-ok: образец
  chapterNo: CHILDHOOD + 1,
  blockRu: BLOCKS[CHILDHOOD]?.ru ?? "",
  blockKo: BLOCKS[CHILDHOOD]?.ko ?? "",
  titleRu: "Перец во дворе", // i18n-ok: образец
  textRu: "Осенью мы приехали в Уштобе. Мама первым делом посадила во дворе перец…", // i18n-ok: образец
  titleKo: "마당의 고추",
  textKo: "가을에 우슈토베로 이사 왔다. 어머니는 제일 먼저 마당에 고추를 심으셨다…",
} as const;
