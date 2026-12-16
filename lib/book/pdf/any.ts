// Л2c (#1336, флаг book_any_lang): модель PDF книги на любых 1–2 языках. Прежняя модель (./model.ts) устроена «русский
// основным, второй — ko / kk колонкой»; книгу kk, en, kk | en, uk | ru она не умеет. Здесь — отдельная простая модель:
// глава-раздел на основном языке, у разворота — следом та же глава на втором (как сейчас «RU, следом KR»); один QR на голоса
// главы. Раздел без собранной главы — рассказами на языках книги (story_texts / колонки), если на основном языке они есть.
// Названия глав — на языке книги (lib/book/display.ts), шрифт — по письменности языка (слой pdfFonts реестра).
// Прежние пары (ru,ko / ru,kk / ru) сюда не попадают: composeInput ставит `any` только при anyView — их PDF байт в байт.
// Вставки уровня книги («Слова нашей семьи», «Наказ», рецепты) и древо в книге на любом языке пока не печатаются (заметки PR).
import type { BookLang, LifeBlock } from "@/lib/types";
import { BLOCKS } from "@/content/questions/blocks";
import { chapterNumber, chapterPieces, type ChapterPiece, type ChapterText } from "../chapters";
import { blockTitle, chapterLabel, type BookShowMode } from "../display";
import { chapterText } from "../texts";
import { bookYears, isBookChapter, orderChapters, type BookInput, type BookStory } from "./model";

export interface AnySectionInput {
  block: LifeBlock;
  texts: Partial<Record<BookLang, ChapterText>>;
  storyOrder: readonly string[];
  voiceUrl: string;
}

/** Вход книги на любом языке: языки показа (основной первым) и готовые главы на них. */
export interface AnyBookInput {
  langs: BookLang[];
  sections: AnySectionInput[];
}

/** Глава на одном языке: заголовок раздела, подзаголовок, эпиграф, куски текста. */
export interface AnyBody {
  lang: BookLang;
  label: string;
  heading: string;
  title: string | null;
  epigraph: string | null;
  pieces: ChapterPiece[];
}

export interface AnyChapter {
  key: string;
  block: LifeBlock | null;
  number: number;
  /** Основной язык и (у разворота) второй — по порядку печати */
  bodies: AnyBody[];
  voiceUrl: string | null;
}

export interface AnyBookModel {
  title: string;
  storyteller: BookInput["storyteller"];
  years: string | null;
  photo: Buffer | null;
  langs: BookLang[];
  main: BookLang;
  second: BookLang | null;
  mode: BookShowMode;
  chapters: AnyChapter[];
  builtAt: Date;
}

const body = (lang: BookLang, block: LifeBlock | null, number: number, t: Pick<ChapterText, "title" | "epigraph" | "pieces">): AnyBody => ({
  lang,
  label: chapterLabel(number, lang),
  heading: blockTitle(block, lang),
  title: t.title,
  epigraph: t.epigraph,
  pieces: t.pieces,
});

/** Рассказы раздела на одном языке — одной главой: название рассказа подзаголовком, абзацы текста. Нет текста — null. */
function storiesBody(stories: readonly BookStory[], input: BookInput, lang: BookLang): Pick<ChapterText, "title" | "epigraph" | "pieces"> | null {
  const pieces: ChapterPiece[] = [];
  for (const s of stories) {
    const t = chapterText(s, input.texts ?? [], lang);
    if (!t.text?.trim()) continue;
    if (t.title?.trim()) pieces.push({ kind: "caption", text: t.title.trim() });
    pieces.push(...chapterPieces({ text: t.text, captions: [] }));
  }
  return pieces.some((p) => p.kind !== "caption") ? { title: null, epigraph: null, pieces } : null;
}

export function composeAnyBook(input: BookInput & { any: AnyBookInput }): AnyBookModel {
  const langs = input.any.langs.length ? [...input.any.langs] : (["ru"] as BookLang[]);
  const main = langs[0]!;
  const second = langs[1] ?? null;
  const shown = second ? [main, second] : [main];
  const stories = orderChapters(input.stories.filter(isBookChapter));
  const sections = new Map(input.any.sections.filter((x) => x.texts[main]).map((x) => [x.block, x]));
  const inChapters = new Set([...sections.values()].flatMap((x) => x.storyOrder));
  const blocks: (LifeBlock | null)[] = [...BLOCKS.map((b) => b.id), null];
  const groups = blocks.flatMap((block) => {
    const sec = block ? sections.get(block) : undefined;
    const rest = stories.filter((s) => (s.block ?? null) === block && !inChapters.has(s.id));
    return sec || rest.length ? [{ block, sec, rest }] : [];
  });
  const present = groups.map((g) => g.block);
  const chapters: AnyChapter[] = [];
  for (const g of groups) {
    const number = g.block ? chapterNumber(g.block, present) : present.filter(Boolean).length + 1;
    const key = g.block ? `section:${g.block}` : "stories:other";
    if (g.sec) {
      const bodies = shown.flatMap((l) => (g.sec!.texts[l] ? [body(l, g.block, number, g.sec!.texts[l]!)] : []));
      chapters.push({ key, block: g.block, number, bodies, voiceUrl: g.sec.voiceUrl });
      continue;
    }
    const bodies = shown.flatMap((l) => {
      const t = storiesBody(g.rest, input, l);
      return t ? [body(l, g.block, number, t)] : [];
    });
    // раздел печатаем, только если на основном языке книги есть текст (русский посредник книгу без русского не заменяет)
    if (bodies[0]?.lang !== main) continue;
    chapters.push({ key, block: g.block, number, bodies, voiceUrl: g.rest[0] ? input.voiceUrl(g.rest[0].id) : null });
  }
  return {
    title: input.title,
    storyteller: input.storyteller,
    years: bookYears(input.storyteller),
    photo: input.photo ?? null,
    langs,
    main,
    second,
    mode: second ? "spread" : "mono",
    chapters,
    builtAt: input.builtAt ?? new Date(),
  };
}

// ---------- подписи PDF на языке книги (основном) ----------
// kk / ko / en / uk — Claude, на вычитку носителям (как названия глав).

export const ANY_PDF_TEXT: Readonly<Record<BookLang, { contents: string; voice: string; colophon: string }>> = {
  ru: { contents: "Содержание", voice: "Голос главы — наведите камеру телефона", colophon: "Эту книгу рассказали своим голосом — для своей семьи." },
  kk: { contents: "Мазмұны", voice: "Тараудың дауысы — телефон камерасын бағыттаңыз", colophon: "Бұл кітапты өз дауысымен — өз отбасы үшін айтып берді." },
  ko: { contents: "차례", voice: "이 장의 목소리 — 휴대폰 카메라를 대 보세요", colophon: "가족을 위해, 자신의 목소리로 들려준 이야기입니다." },
  en: { contents: "Contents", voice: "Hear this chapter — point your phone camera here", colophon: "This book was told in a living voice — for the family." },
  uk: { contents: "Зміст", voice: "Голос розділу — наведіть камеру телефона", colophon: "Цю книгу розповіли власним голосом — для своєї родини." },
};
