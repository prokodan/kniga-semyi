// Л2c (#1336, флаг book_any_lang; решение Данила 16.12): показ книги на любых 1–2 языках. Один источник правды для
// главы, хаба, раздела, /listen, QR, «Переплёта» и PDF: какой язык основной, есть ли второй, страница или разворот,
// как называется глава на языке книги и каким шрифтом её печатать.
//   • Основной язык — book_langs[0] (контракт Л2b-1); второй — book_langs[1]; третий и дальше — докупка, отдельной частью.
//   • Один язык — страницы без колонок («mono»); два — разворот «основной | второй» («spread»).
//   • Русский виден, только если выбран: служебная русская строка (сборка «через русский») не показывается.
//   • Подписи интерфейса семьи (кнопки, статусы) — по языку интерфейса (lib/i18n), а не по паре книги.
// Без флага — прежняя модель «RU первым» во всех потребителях: они зовут anyView() и при false идут прежним путём, поэтому
// книга ru,ko и ru,kk с флагом и без — одна и та же (байт в байт), новая модель включается только для новых пар.
// Чистый модуль без server-only: его читают сервер, клиентский лист /start и тесты.
import { BLOCKS } from "@/content/questions/blocks";
import { LANGUAGES } from "@/lib/i18n/languages";
import type { BookLang, LifeBlock } from "@/lib/types";

export type BookShowMode = "mono" | "spread";

export interface BookDisplay {
  /** Флаг book_any_lang включён для семьи */
  any: boolean;
  /** Языки книги для показа, основной первым (book_langs с докупкой) */
  langs: BookLang[];
  main: BookLang;
  /** Второй язык разворота; null — книга на одном языке */
  second: BookLang | null;
  mode: BookShowMode;
}

/** Модель показа из языков книги (effectiveBookLangs). Пусто — прежнее умолчание ru. */
export function bookDisplay(langs: readonly BookLang[], any: boolean): BookDisplay {
  const list: BookLang[] = langs.length ? [...langs] : ["ru"];
  const main = list[0]!;
  const second = list[1] ?? null;
  return { any, langs: list, main, second, mode: second ? "spread" : "mono" };
}

/**
 * Пара, которую прежний показ уже умеет: русский основным и корейский / казахский вторым (или русский один). Для неё
 * новая модель ничего не меняет — потребители идут прежним путём даже с флагом (#411: ru,ko и ru,kk — результат прежний).
 */
export function legacyShape(langs: readonly BookLang[]): boolean {
  if (!langs.length) return true;
  if (langs[0] !== "ru") return false;
  const second = langs[1];
  return second === undefined || second === "ko" || second === "kk";
}

/** Новая модель показа нужна: флаг включён и пару прежний показ не умеет (основной не русский или второй en / uk). */
export function anyView(d: Pick<BookDisplay, "any" | "langs">): boolean {
  return d.any && !legacyShape(d.langs);
}

/** Языки, на которых показываем главу: основной и второй (третий и дальше — отдельной частью книги). */
export function spreadLangs(d: Pick<BookDisplay, "main" | "second">): BookLang[] {
  return d.second ? [d.main, d.second] : [d.main];
}

// ---------- названия глав и разделов на языке книги ----------

/** «Другие рассказы» — раздел рассказов без блока карты жизни. kk / en / uk — Claude, на вычитку носителям. */
export const OTHER_TITLE: Readonly<Record<BookLang, string>> = {
  ru: "Другие рассказы",
  ko: "다른 이야기",
  kk: "Басқа әңгімелер",
  en: "Other Stories",
  uk: "Інші розповіді",
  tr: "Diğer hikâyeler",
};

/** «Рассказ» — подпись истории без раздела (PDF). */
export const STORY_TITLE: Readonly<Record<BookLang, string>> = {
  ru: "Рассказ",
  ko: "이야기",
  kk: "Әңгіме",
  en: "Story",
  uk: "Розповідь",
  tr: "Hikâye",
};

/** Название главы-раздела на языке книги; null-блок — «Другие рассказы». */
export function blockTitle(block: LifeBlock | null | undefined, lang: BookLang): string {
  const meta = block ? BLOCKS.find((b) => b.id === block) : undefined;
  return meta ? meta[lang] : OTHER_TITLE[lang];
}

/** Название раздела в показе: на основном языке и (у разворота) на втором. */
export function sectionTitles(block: LifeBlock | null | undefined, d: Pick<BookDisplay, "main" | "second">): { main: string; second: string | null } {
  return { main: blockTitle(block, d.main), second: d.second ? blockTitle(block, d.second) : null };
}

/** «Тамырлар | Корни» — превью листа «Книга для внуков» на /start и шапка разворота. */
export function spreadTitle(block: LifeBlock, langs: readonly BookLang[]): string {
  return langs
    .slice(0, 2)
    .map((l) => blockTitle(block, l))
    .join(" | ");
}

/** «Глава N» на языке книги. */
export function chapterLabel(n: number, lang: BookLang): string {
  switch (lang) {
    case "ko":
      return `${n}장`;
    case "kk":
      return `${n}-тарау`;
    case "en":
      return `Chapter ${n}`;
    case "uk":
      return `Розділ ${n}`;
    case "tr":
      return `${n}. Bölüm`; // ТР1
    default:
      return `Глава ${n}`;
  }
}

// ---------- шрифты PDF (слой pdfFonts реестра) ----------

/** Шрифт текста языка в PDF: хангыль — Noto Serif KR, кириллица (с ә…і, ґ є ї) и латиница — Noto Serif книги. */
export type PdfFontKind = "serif" | "kr";

export function pdfFontKind(lang: BookLang): PdfFontKind {
  return LANGUAGES[lang].script === "Kore" ? "kr" : "serif";
}

/** Название языка на нём самом — подписи переключателя и разворота («Қазақша | English»). */
export function langOwnName(lang: BookLang): string {
  return LANGUAGES[lang].native;
}
