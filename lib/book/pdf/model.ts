// Модель книги (I5): из глав семьи — порядок, оглавление, раздел «Слова внукам» (до #415 — «Слова деда»).
// Чистые функции без сервера и React — тестируются напрямую.
import { orderByLife } from "../order";
import { chapterText, type StoryTextRow } from "../texts";
import { BLOCKS } from "@/content/questions/blocks";
import { genderFromAnswers, genderFromName, type NarratorGender } from "../narrator";
import { DEFAULT_BOOK_LANGS, type BookLang, type LifeBlock, type Story, type Storyteller } from "@/lib/types";

export type ChapterStory = Pick<
  Story,
  "id" | "block" | "title" | "title_ko" | "quote" | "quote_ko" | "text_ru" | "text_ko" | "sort_order" | "created_at" | "status" | "parent_story_id"
>;

export interface BookInput {
  /** Название на обложке и в колонтитуле, например «Книга семьи Ким» */
  title: string;
  storyteller: Pick<Storyteller, "name" | "name_ko" | "birth_year" | "death_year" | "birth_place">;
  /** Фото рассказчика (jpg/png) или null */
  photo: Buffer | null;
  stories: ChapterStory[];
  /** Абсолютная ссылка на голос главы для QR (подписанная /listen/<id>?s=) */
  voiceUrl: (storyId: string) => string;
  /** Дед или бабушка (books.cover.elder, задаётся в базе — демо). Не задано — по полу рассказчика. */
  elder?: Elder;
  /**
   * #415: пол рассказчика — storytellers.gender, иначе пол человека древа (lib/book/build.ts). Не задано — по cover.elder,
   * потом по формам глаголов в русских текстах глав и по имени (lib/book/narrator.ts); не ясно — нейтральные подписи.
   */
  gender?: NarratorGender;
  builtAt?: Date;
  /**
   * #230: языки книги (families.book_langs), первый — основной. Не задано — ru, ko (как сейчас).
   * 1 язык — сплошной текст без второго языка; 2 — глава на основном, следом на втором (RU | KR как сейчас).
   * #231: второй язык — ko (как сейчас) или kk (флаг lang_kk); тексты kk — из story_texts (`texts`).
   */
  langs?: readonly BookLang[];
  /** #231: строки story_texts глав — для языков без колонок в stories (kk). */
  texts?: readonly StoryTextRow[];
  /** #235 / #415: древо после оглавления («Наша семья», ветви, лесенка); нет — книга как раньше */
  tree?: BookTree | null;
  /**
   * #340 (флаг lang_change): докупленные языки сверх базовой пары («Добавить язык», book_langs[2…]) — отдельной частью
   * в конце книги: те же главы целиком на этом языке. Пусто / не задано — книга как раньше (байт в байт).
   */
  extraLangs?: readonly BookLang[];
}

export type Elder = "grandfather" | "grandmother";

/**
 * #415 вариант 4 «ядро + ветви + лесенка»: печатная карточка человека (без фото) ≈ 74 × 44 pt — имя до 2 строк 8 pt,
 * имя по-корейски (книга с KO), годы, кем приходится рассказчику.
 */
export interface BookTreePerson {
  name: string;
  /** Имя по-корейски (книга с KO) */
  nameKo: string | null;
  years: string | null;
  /** Кем приходится рассказчику книги («мама», «жена»); у рассказчика — null */
  label: string | null;
  viewer: boolean;
}

/** Ряд поколения: подпись (RU + второй язык книги) и капсулы — пара / один человек */
export interface BookTreeRow {
  title: string | null;
  second: string | null;
  units: BookTreePerson[][];
}

/** Ребёнок рассказчика на «ядре»: он с супругом, его дети списком имён; большая семья — своя страница «Ветвь <имя>» */
export interface BookTreeChild {
  unit: BookTreePerson[];
  /** Внуки рассказчика — именами под родителем */
  grandchildren: string[];
  /** Ключ страницы «Ветвь <имя>» (карта страниц оглавления) — на ядре «семья — стр. N»; нет — без ветви */
  branch: string | null;
}

/** «Наша семья» — всегда одна страница A5 */
export interface BookTreeCore {
  /** Бабушки и дедушки, родители (по ≤ 4 карточки) */
  rows: BookTreeRow[];
  /** Рассказчик с супругом */
  narrator: { title: string; second: string | null; unit: BookTreePerson[]; siblings: string[] };
  /** Дети с супругами (подряды по 4 карточки), внуки — списком под своим родителем */
  children: { title: string | null; second: string | null; list: BookTreeChild[] } | null;
  /** Внуки без известного родителя — строкой внизу */
  looseGrandchildren: string[];
}

/** «Ветвь <имя>»: ребёнок рассказчика и его потомки рядами */
export interface BookTreeBranch {
  key: string;
  name: string;
  rows: BookTreeRow[];
}

/** «Лесенка»: родословная по одной линии, только имена — от самого старшего к рассказчику */
export interface BookTreeLadder {
  title: string;
  second: string | null;
  names: string[];
}

/** #235 → #415: древо в книге (только при флаге family_tree у семьи) */
export interface BookTree {
  core: BookTreeCore;
  branches: BookTreeBranch[];
  ladder: BookTreeLadder | null;
}

/** Второй язык, который книга умеет печатать (шрифт и подписи — document.tsx). */
export type SecondLang = "ko" | "kk";

/**
 * Глава книги. Поля *Ko — текст на **втором** языке книги (BookModel.second): корейский (как с I5) или казахский
 * (#231) — имена остались с тех пор, когда второй язык был только корейский.
 */
export interface BookChapter {
  id: string;
  block: LifeBlock | null;
  blockRu: string;
  blockKo: string;
  title: string;
  titleKo: string | null;
  quote: string | null;
  quoteKo: string | null;
  textRu: string;
  textKo: string | null;
  voiceUrl: string;
}

/** #340: глава в части «Ещё один язык книги» — только текст на этом языке (голос — по QR в главе выше). */
export interface ExtraChapter {
  id: string;
  /** Подпись раздела над заголовком: блок карты жизни (ko — по-корейски, kk — по-русски, как в RU + KZ) */
  block: string;
  title: string;
  quote: string | null;
  text: string;
}

/** #340: часть книги на докупленном языке */
export interface ExtraPart {
  lang: SecondLang;
  chapters: ExtraChapter[];
}

export interface TocGroup {
  ru: string;
  ko: string;
  chapters: BookChapter[];
}

export interface BookModel {
  title: string;
  storyteller: BookInput["storyteller"];
  years: string | null;
  photo: Buffer | null;
  chapters: BookChapter[];
  /** Главы в порядке книги без legacy, по блокам карты жизни */
  groups: TocGroup[];
  /** #415: пол рассказчика для подписей («её / его голосом»); null — нейтрально («голосом рассказчика») */
  gender: NarratorGender;
  /** Раздел «Слова внукам» в конце (пусто — раздела нет) */
  legacy: { ru: string; ko: string; chapters: BookChapter[] };
  builtAt: Date;
  /** Языки книги, первый — основной (#230) */
  langs: BookLang[];
  /** Второй язык книги, который печатаем: ko (как сейчас) или kk (#231); null — книга на одном языке */
  second: SecondLang | null;
  /** #235: страница древа (null / нет — нет) */
  tree?: BookTree | null;
  /** #340: части на докупленных языках (пусто — книга как раньше) */
  extras: ExtraPart[];
}

/**
 * #415: раздел наказов — «Слова внукам» везде (как на странице книги), а не «Слова деда / бабушки».
 * Корейская строка — как в content/questions/ko-review.md (legacy-05).
 */
export const LEGACY_TITLE = { ru: "Слова внукам", ko: "손주에게 남기는 말" } as const;

/**
 * Дед или бабушка по имени: отчество/фамилия на -овна/-евна/-ична/-ова/-ева/-ина/-ая/-ская
 * или слово «бабушка» → бабушка; иначе дед. Корейские имена (Ким Чер Су) не различаются — тогда
 * решает books.cover.elder (задаётся в базе), а по умолчанию — дед, как в сценарии питча.
 */
export function guessElder(name: string): Elder {
  const n = name.toLowerCase().replace(/ё/g, "е");
  if (/(бабушк|баба|омани|хальмони|할머니)/.test(n)) return "grandmother";
  if (/(дедушк|дед\b|аппади|харабоджи|할아버지)/.test(n)) return "grandfather";
  const words = n.split(/\s+/).filter(Boolean);
  if (words.some((w) => /(овна|евна|ична|инична)$/.test(w))) return "grandmother";
  if (words.some((w) => w.length > 3 && /(ова|ева|ина|ская|цкая)$/.test(w))) return "grandmother";
  return "grandfather";
}

/** «1941–2020» или «род. 1941» */
export function bookYears(st: Pick<Storyteller, "birth_year" | "death_year">): string | null {
  if (!st.birth_year) return null;
  return st.death_year ? `${st.birth_year}–${st.death_year}` : `род. ${st.birth_year}`;
}

/** Глава годится в книгу: готова, не ответ на уточнение, есть русский текст. */
export function isBookChapter(s: ChapterStory): boolean {
  return s.status === "ready" && !s.parent_story_id && Boolean(s.text_ru?.trim());
}

/** Порядок книги: разделы карты жизни (content/questions) → время записи. */
export function orderChapters<T extends ChapterStory>(stories: T[]): T[] {
  return orderByLife(stories);
}

/** Текст главы → абзацы (пустые строки и одиночные переводы строки — границы абзацев). */
export function paragraphs(text: string | null | undefined): string[] {
  return (text ?? "")
    .split(/\n+/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

export function composeBook(input: BookInput): BookModel {
  const langs = input.langs?.length ? [...input.langs] : [...DEFAULT_BOOK_LANGS];
  const second: SecondLang | null = langs.length > 1 && (langs[1] === "ko" || langs[1] === "kk") ? langs[1] : null;
  const ko = second === "ko";
  const chapters: BookChapter[] = orderChapters(input.stories.filter(isBookChapter)).map((s, i) => {
    const block = BLOCKS.find((b) => b.id === s.block);
    // второй язык: ko — колонки (как сейчас), kk — строка story_texts (#231); нет перевода — глава только по-русски
    const tr = second === "kk" ? chapterText(s, input.texts ?? [], "kk") : { title: s.title_ko, text: s.text_ko, quote: s.quote_ko };
    return {
      id: s.id,
      block: s.block,
      blockRu: block?.ru ?? "Рассказ",
      blockKo: ko ? (block?.ko ?? "이야기") : "",
      title: s.title?.trim() || `Рассказ ${i + 1}`,
      titleKo: (second && tr.title?.trim()) || null,
      quote: s.quote?.trim() || null,
      quoteKo: (second && tr.quote?.trim()) || null,
      textRu: s.text_ru!.trim(),
      textKo: (second && tr.text?.trim()) || null,
      voiceUrl: input.voiceUrl(s.id),
    };
  });

  const groups: TocGroup[] = [];
  for (const ch of chapters) {
    if (ch.block === "legacy") continue;
    const last = groups.at(-1);
    if (last && last.ru === ch.blockRu) last.chapters.push(ch);
    else groups.push({ ru: ch.blockRu, ko: ch.blockKo, chapters: [ch] });
  }
  const legacyChapters = chapters.filter((c) => c.block === "legacy");
  const ordered = [...chapters.filter((c) => c.block !== "legacy"), ...legacyChapters];
  const extras = extraParts(input, langs, second, ordered);
  // #415: пол — явный (рассказчик / древо), иначе cover.elder, иначе по русским ответам и имени; не ясно — null
  const gender: NarratorGender =
    input.gender ??
    (input.elder === "grandmother" ? "f" : input.elder === "grandfather" ? "m" : null) ??
    genderFromAnswers(chapters.map((c) => c.textRu)) ??
    genderFromName(input.storyteller.name);

  return {
    title: input.title,
    storyteller: input.storyteller,
    years: bookYears(input.storyteller),
    photo: input.photo,
    // порядок страниц: обычные главы, затем «Слова внукам»
    chapters: ordered,
    groups,
    gender,
    legacy: { ru: LEGACY_TITLE.ru, ko: ko ? LEGACY_TITLE.ko : "", chapters: legacyChapters },
    builtAt: input.builtAt ?? new Date(),
    langs,
    second,
    tree: input.tree ?? null,
    extras,
  };
}

/**
 * #340: части на докупленных языках — в порядке глав книги («Слова внукам» в конце), только главы с переводом на этот
 * язык. Язык, который уже основной или второй в книге, повторно не печатаем. ko — колонки / строка story_texts,
 * kk — строка story_texts (тот же chapterText, что у второго языка).
 */
function extraParts(input: BookInput, langs: readonly BookLang[], second: SecondLang | null, ordered: readonly BookChapter[]): ExtraPart[] {
  const stories = new Map(input.stories.map((s) => [s.id, s]));
  const parts: ExtraPart[] = [];
  for (const lang of input.extraLangs ?? []) {
    if ((lang !== "ko" && lang !== "kk") || lang === langs[0] || lang === second || parts.some((p) => p.lang === lang)) continue;
    const chapters: ExtraChapter[] = [];
    for (const ch of ordered) {
      const s = stories.get(ch.id)!;
      const tr = chapterText(s, input.texts ?? [], lang);
      const text = tr.text?.trim();
      if (!text) continue;
      const block = BLOCKS.find((b) => b.id === s.block);
      const legacy = s.block === "legacy";
      chapters.push({
        id: ch.id,
        block: lang === "ko" ? (legacy ? "당부" : (block?.ko ?? "이야기")) : legacy ? "Наказ" : ch.blockRu,
        title: tr.title?.trim() || ch.title,
        quote: tr.quote?.trim() || null,
        text,
      });
    }
    if (chapters.length) parts.push({ lang, chapters });
  }
  return parts;
}
