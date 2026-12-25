// Д2a (#1196, флаг design_v3): данные главной v3 — чистые функции без сервера (их проверяет home-v3.test.ts).
//
// «Языки и культуры» (#1197): строки и статусы — только из реестра языков lib/i18n/languages.ts, руками не пишем.
//   статус слоя → чип: открыт людям → «есть», beta за выключенным флагом → «скоро», off → «готовим» (#1197). #1969: beta значит
//   «ещё шлифуем», а не «закрыто»: такой язык уже предлагают /start и «Добавить язык», и главная говорит о нём то же самое;
//   слой → часть чипа: spoken → «Рассказ», book → «Книга», ui → «Интерфейс».
//   Чип есть, если слой открыт (canTell / canBook / язык в переключателе uiLocales) или по нему заведена работа (issues в реестре —
//   тогда «готовим»). Слой off без issues — чипа нет: корё мар не язык книги, и «готовим» там было бы неправдой.
// Цена «книга от …» — самая низкая цена книги из каталога lib/payments/catalog.ts (прайс — PriceBook: из базы при
//   payments_v2, иначе зеркало каталога DEFAULT_PRICES).
// Образцы текста на первом экране и в «Как это работает» — вымышленный пример; kk и ko — вычитать носителем (заметки PR Д2a).
import type { LangPart, LangStatus } from "@/components/ui/v3";
import { BLOCKS } from "@/content/questions/blocks";
import { GENERAL_QUESTIONS } from "@/content/packs/general/questions";
import type { FlagName } from "@/lib/flags/registry";
import { canBook, canTell, language, LANG_CODES, languagesFor, layerOf, uiLocales, type LangCode, type Layer } from "@/lib/i18n/languages";
import { SKUS, sellable, type PriceBook } from "@/lib/payments/catalog";

/** Слой реестра → часть чипа (LangStatusChip). */
export const PART_LAYER: Readonly<Record<LangPart, Layer>> = { story: "spoken", book: "book", ui: "ui" };

export interface LangChip {
  part: LangPart;
  status: LangStatus;
}

export interface LangRow {
  code: LangCode;
  /** Название на самом языке (реестр) */
  name: string;
  /** BCP 47 для атрибута lang; у корё мар своего кода нет — кириллица, читается как ru */
  lang: string;
  chips: LangChip[];
}

export type FlagOn = (name: FlagName) => boolean;

/** Флаг, без которого не открыт сам слой: турецкому мало своего lang_tr (bookLangAllowed, переключатель языка сайта). */
const LAYER_FLAG: Partial<Record<Layer, FlagName>> = { book: "book_any_lang", ui: "i18n_v1" };

/** Статус слоя для чипа: ступень реестра и флаг, за которым слой открыт. */
export function chipStatus(code: LangCode, layer: Layer, on: FlagOn): LangStatus {
  if (languagesFor(layer, "on").includes(code)) return "ready";
  if (!languagesFor(layer, "beta").includes(code)) return "preparing";
  const flag = layerOf(code, layer).flag;
  const base = flag === "lang_tr" ? LAYER_FLAG[layer] : undefined;
  return (!flag || on(flag)) && (!base || on(base)) ? "ready" : "soon";
}

const planned = (code: LangCode, layer: Layer): boolean => (layerOf(code, layer).issues?.length ?? 0) > 0;

/** Слой открыт людям: рассказ — canTell, книга — canBook, интерфейс — язык в переключателе или не off. */
function open(code: LangCode, part: LangPart): boolean {
  if (part === "story") return canTell(code);
  if (part === "book") return canBook(code);
  return (uiLocales() as readonly string[]).includes(code) || languagesFor("ui").includes(code);
}

/** Таблица «язык × рассказ / книга / интерфейс» для главной, в порядке реестра. */
export function langRows(on: FlagOn): LangRow[] {
  const parts: readonly LangPart[] = ["story", "book", "ui"];
  return LANG_CODES.map((code) => {
    // закрытый слой — всегда off, значит chipStatus сам даёт «готовим»
    const chips = parts
      .filter((part) => open(code, part) || planned(code, PART_LAYER[part]))
      .map((part) => ({ part, status: chipStatus(code, PART_LAYER[part], on) }));
    return { code, name: language(code).native, lang: code === "koryo" ? "ru" : code, chips };
  }).filter((r) => r.chips.length > 0);
}

/** Языки, на которых уже можно рассказывать («Рассказ — есть» в таблице), — строка под кнопками первого экрана: «Рассказ: Русский · Қазақша · Корё мар». */
export function spokenNames(on: FlagOn): { code: LangCode; name: string; lang: string }[] {
  return languagesFor("spoken").filter((code) => chipStatus(code, "spoken", on) === "ready").map((code) => ({ code, name: language(code).native, lang: code === "koryo" ? "ru" : code }));
}

/** Самая низкая цена книги (SKU вида book, который продаётся по прайсу), ₸; нет — null. */
export function minBookKzt(book: PriceBook, at: Date = new Date()): number | null {
  const prices = SKUS.filter((s) => s.kind === "book" && sellable(book, s.id, at))
    .map((s) => book.amounts[s.id])
    .filter((n): n is number => typeof n === "number" && n > 0);
  return prices.length ? Math.min(...prices) : null;
}

// ── Образец: одна история на трёх языках (первый экран) и путь «голос → глава → книга» ───────────────────────────

/** Цитата первого экрана по кругу: рассказ по-русски, рассказ по-казахски, книга по-корейски. kk и ko — вычитать носителем. */
const QUOTES: readonly { lang: "ru" | "kk" | "ko"; kind: "story" | "book"; text: string }[] = [
  { lang: "ru", kind: "story", text: "«Мама первым делом посадила во дворе перец — сказала: где растёт наш перец, там и дом»." }, // i18n-ok: образец
  { lang: "kk", kind: "story", text: "«Әжем бізге үнемі айтатын: бауырыңды ешқашан ұмытпа»." }, // i18n-ok: образец
  { lang: "ko", kind: "book", text: "어머니는 제일 먼저 마당에 고추를 심으셨다." },
];

/** Цитаты с подписью языка из реестра («Русский», «Қазақша», «한국어»). */
export const HERO_QUOTES = QUOTES.map((q) => ({ ...q, name: language(q.lang).native }));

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
