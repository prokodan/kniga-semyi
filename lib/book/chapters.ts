// #464 (docs/v2/BOOK_ASSEMBLER.md §3.7–3.8, флаг book_assembler): показ главы сборщика — чтение слоя book_chapters.
// Глава = раздел карты жизни одним связным текстом. Контракт чтения (комментарий Данила в #464, заметки PR #483):
//  - показывать только строки со status = "ready"; нет такой строки для языка — истории, как раньше;
//    волна 3a: человек в /admin/chapters может готовую главу вернуть к рассказам, а отклонённую по связности / голосу —
//    выпустить главой (book_chapters.review, lib/book/level/review.ts); по умолчанию ничего не меняется;
//  - link — связка с предыдущей главой (волна 3a, §3.7): первый абзац главы; у перевода — только перевод этой же связки;
//  - text — абзацы через пустую строку; абзац со строками через одиночный «\n» — «лесенка» предков;
//  - captions — [{ paragraph, text, item }]: подзаголовок перед абзацем № paragraph (с 0);
//  - title — подзаголовок главы, epigraph — эпиграф, story_order — истории главы по порядку.
// Эпиграф, который дословно повторяет подзаголовок или первую фразу главы, не показываем (shownEpigraph);
// подзаголовок, который повторяет первую фразу главы, — тоже (shownTitle).
// Чистые функции без сервера и React: их читают страница семьи, страница голосов главы, PDF и тесты.
// Сборку (lib/book/assemble/*) этот файл не трогает и от её промптов не зависит — только от формы строки.
import { BLOCKS } from "@/content/questions/blocks";
import type { BookChapter as ChapterRow, BookLang, LifeBlock } from "@/lib/types";
import { linkHash, linkable, previousChapter } from "./level/link-key";
import { isMainRow, isShownChapter, translationHeld } from "./level/review";

const ORDER = BLOCKS.map((b) => b.id);

/** Кусок текста главы по порядку чтения. */
export type ChapterPiece = { kind: "caption"; text: string } | { kind: "para"; text: string } | { kind: "ladder"; lines: string[] };

/** Глава на одном языке — то, что печатаем и показываем. */
export interface ChapterText {
  lang: BookLang;
  /** Подзаголовок главы из слов рассказчика (может не быть) */
  title: string | null;
  /** Эпиграф — одна цитата на главу, без кавычек */
  epigraph: string | null;
  /** Куски главы по порядку чтения; связка с предыдущей главой (если есть) — первым абзацем */
  pieces: ChapterPiece[];
  /** Волна 3a: связка с предыдущей главой — она же первый абзац pieces; null — связки нет */
  link?: string | null;
}

/** Готовая глава раздела: русский текст есть всегда, остальные языки — только готовые переводы этой же сборки. */
export interface ReadyChapter {
  block: LifeBlock;
  storytellerId: string;
  /** Истории главы по порядку (stories.id) — для одного QR → голоса главы */
  storyOrder: string[];
  texts: Partial<Record<BookLang, ChapterText>> & { ru: ChapterText };
}

type RowText = Pick<ChapterRow, "text" | "captions">;

const stripQuotes = (s: string) => s.replace(/^[\s«"“„]+|[\s»"”]+$/g, "").trim();

/**
 * Текст строки book_chapters → куски: подзаголовок (перед своим абзацем), абзац, «лесенка».
 * Подзаголовок с номером абзаца, которого нет, пропускаем — лишний заголовок в конце главы хуже, чем его отсутствие.
 */
export function chapterPieces(row: RowText): ChapterPiece[] {
  const paragraphs = (row.text ?? "")
    .replace(/\r\n?/g, "\n")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  const captions = new Map<number, string>();
  for (const c of row.captions ?? []) {
    const text = typeof c?.text === "string" ? c.text.trim() : "";
    if (text && Number.isInteger(c.paragraph) && c.paragraph >= 0 && !captions.has(c.paragraph)) captions.set(c.paragraph, text);
  }
  const out: ChapterPiece[] = [];
  paragraphs.forEach((p, i) => {
    const caption = captions.get(i);
    if (caption) out.push({ kind: "caption", text: caption });
    if (p.includes("\n")) {
      const lines = p.split("\n").map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean);
      // #531: строка-заголовок лесенки («Жеті ата я пятерых помню:») — слова рассказчика о цепочке, а не предок: абзацем
      // перед лесенкой, а не первой ступенькой (страховка показа; сборщик сам выносит её из лесенки — checks.ts)
      const head: string[] = [];
      while (lines.length > 1 && /[:：]$/.test(lines[0]!)) head.push(lines.shift()!);
      if (head.length) out.push({ kind: "para", text: head.join(" ") });
      out.push(lines.length > 1 ? { kind: "ladder", lines } : { kind: "para", text: lines[0] ?? "" });
    } else out.push({ kind: "para", text: p.replace(/\s+/g, " ") });
  });
  return out;
}

const plain = (s: string) => s.toLowerCase().replace(/ё/g, "е").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/**
 * Эпиграф для показа. Сборщик часто берёт эпиграфом первую фразу главы или её подзаголовок (staging 01.12: «Саман үй,
 * две комнаты, кухня.» — и эпиграф, и начало текста): одна и та же фраза дважды подряд читается как опечатка. Такой
 * эпиграф не показываем — фраза остаётся первой строкой главы / подзаголовком. Текст главы не трогаем.
 */
export function shownEpigraph(row: Pick<ChapterRow, "title" | "epigraph">, pieces: readonly ChapterPiece[]): string | null {
  const epigraph = row.epigraph?.trim() ? stripQuotes(row.epigraph) : "";
  const key = plain(epigraph);
  if (!key) return null;
  if (row.title && plain(row.title) === key) return null;
  const first = pieces.find((p) => p.kind !== "caption");
  if (first?.kind === "para" && plain(first.text).startsWith(key)) return null;
  return epigraph;
}

/**
 * Подзаголовок главы для показа (находка Данила 04.12, staging: «Уштобе, сорок первый» — и подзаголовок, и первая фраза
 * текста). Подзаголовок, который дословно повторяет первую фразу главы (или её начало), не показываем: глава называется
 * разделом («Глава 4 · Трудные времена»), фраза остаётся первой строкой. Новые сборки такой подзаголовок не пишут
 * (lib/book/assemble/checks.ts → compose) — это страховка показа для уже собранных глав. Текст главы не трогаем.
 */
export function shownTitle(row: Pick<ChapterRow, "title">, pieces: readonly ChapterPiece[]): string | null {
  const title = row.title?.trim() || null;
  const key = plain(title ?? "");
  if (!title || !key) return title;
  const first = pieces.find((p) => p.kind !== "caption");
  if (first?.kind !== "para") return title;
  const sentence = plain(first.text.split(/(?<=[.!?…])\s+/)[0] ?? "");
  // начало фразы — повтор, только если подзаголовок из двух и больше слов («Мама» перед «Мама у нас была мастерица…» — не повтор)
  return sentence === key || (key.includes(" ") && sentence.startsWith(`${key} `)) || (sentence.length >= 8 && key.startsWith(sentence)) ? null : title;
}

function textOf(row: Pick<ChapterRow, "lang" | "title" | "epigraph" | "text" | "captions">, link: string | null = null): ChapterText | null {
  const pieces = chapterPieces(row);
  if (!pieces.some((p) => p.kind !== "caption")) return null;
  const epigraph = shownEpigraph(row, pieces);
  const first = link?.replace(/\s+/g, " ").trim() || null;
  return { lang: row.lang, title: shownTitle(row, pieces), epigraph, pieces: first ? [{ kind: "para", text: first }, ...pieces] : pieces, link: first };
}

/**
 * Готовые главы рассказчика по разделам. Раздел попадает сюда, только если русская строка показывается главой
 * (isShownChapter: status ready и текст есть; решение человека из /admin/chapters может это изменить). Перевод показываем, только если он готов и сделан с этой же сборки (тот же source_hash): перевод прежнего
 * текста главы рядом с новым русским хуже, чем переводы историй. Перевод, который обратный перевод не принял (major или
 * смысл ≤ 3 после одного повтора, translationHeld), тоже не показываем — на этом языке остаются переводы историй.
 */
export function readyChapters(rows: readonly ChapterRow[], storytellerId: string | null | undefined): Map<LifeBlock, ReadyChapter> {
  const out = new Map<LifeBlock, ReadyChapter>();
  if (!storytellerId) return out;
  const mine = rows.filter((r) => r.storyteller_id === storytellerId);
  // #495: главная строка — сборка главы (русская или, у главы из казахского оригинала, казахская)
  const mains = mine.filter((r) => isMainRow(r));
  for (const ru of mains) {
    // волна 3a: готова (и человек не вернул её к рассказам) или отклонена по связности / голосу, но человек её выпустил
    if (!isShownChapter(ru)) continue;
    // связка действительна, пока обе главы те же: перед этой главой — показываемая глава той самой сборки (только у русских сборок)
    const prev = ru.lang === "ru" && linkable(ru.block) ? previousChapter(ru.block, mains, ORDER) : null;
    const link = ru.link?.trim() && prev && isShownChapter(prev) && ru.link_hash === linkHash(prev.source_hash, ru.source_hash, prev.block) ? ru.link : null;
    const text = textOf(ru, link);
    if (!text) continue;
    const texts: Partial<Record<BookLang, ChapterText>> = { [ru.lang]: text };
    for (const tr of mine) {
      if (tr === ru || isMainRow(tr) || tr.status !== "ready" || tr.block !== ru.block || tr.source_hash !== ru.source_hash) continue;
      // #494 (вариант «г», 02.12): перевод с major / смыслом ≤ 3 после повтора — на этом языке переводы историй
      if (translationHeld(tr)) continue;
      // связка в переводе — только перевод этой же русской связки (иначе перевод главы без связки)
      const t = textOf(tr, link && tr.link?.trim() && tr.link_hash === ru.link_hash ? tr.link : null);
      if (t) texts[tr.lang] = t;
    }
    // книга читается по-русски: глава из казахского оригинала — главой, только когда готов её русский перевод
    if (!texts.ru) continue;
    out.set(ru.block, { block: ru.block, storytellerId, storyOrder: [...(ru.story_order ?? [])], texts: texts as ReadyChapter["texts"] });
  }
  return out;
}

/** Л2c: готовая глава книги на любом языке — текст основного языка книги есть всегда, остальные — готовые переводы. */
export interface AnyReadyChapter {
  block: LifeBlock;
  storytellerId: string;
  storyOrder: string[];
  /** Основной язык книги (book_langs[0]) — его текст есть всегда */
  main: BookLang;
  texts: Partial<Record<BookLang, ChapterText>>;
  /** Строки главы по языку (для ручных правок показа) */
  rows: Partial<Record<BookLang, ChapterRow>>;
}

/**
 * Л2c (флаг book_any_lang, контракт Л2b-1): готовые главы для книги на любых языках. Главная строка — isMainRow (язык
 * оригинала: русская сборка или сборка на языке рассказа); тексты — только языков книги `langs`: строка русского языка
 * у книги без русского — служебная (сборка «через русский»), её не показываем. Раздел — главой, только когда готов текст
 * основного языка книги (оригинал или перевод той же сборки), — как прежде «книга читается по-русски» для русского.
 * Те же правила, что у readyChapters: связка — только у русских сборок, перевод — той же сборки и не задержанный.
 * `edit` — наложить ручные правки семьи на строку (показ; Л2b-1 manual) до разбора на куски.
 */
export function readyChaptersAny(
  rows: readonly ChapterRow[],
  storytellerId: string | null | undefined,
  langs: readonly BookLang[],
  edit?: (row: ChapterRow, mains: readonly ChapterRow[]) => ChapterRow,
): Map<LifeBlock, AnyReadyChapter> {
  const out = new Map<LifeBlock, AnyReadyChapter>();
  const main = langs[0];
  if (!storytellerId || !main) return out;
  const mine = rows.filter((r) => r.storyteller_id === storytellerId);
  const mains = mine.filter((r) => isMainRow(r));
  for (const origin of mains) {
    if (!isShownChapter(origin)) continue;
    const prev = origin.lang === "ru" && linkable(origin.block) ? previousChapter(origin.block, mains, ORDER) : null;
    const link = origin.link?.trim() && prev && isShownChapter(prev) && origin.link_hash === linkHash(prev.source_hash, origin.source_hash, prev.block) ? origin.link : null;
    const texts: Partial<Record<BookLang, ChapterText>> = {};
    const byLang: Partial<Record<BookLang, ChapterRow>> = {};
    const shown = (r: ChapterRow) => (edit ? edit(r, mains) : r);
    if (langs.includes(origin.lang)) {
      const t = textOf(shown(origin), link);
      if (!t) continue;
      texts[origin.lang] = t;
      byLang[origin.lang] = origin;
    }
    for (const tr of mine) {
      if (tr === origin || isMainRow(tr) || !langs.includes(tr.lang) || tr.status !== "ready" || tr.block !== origin.block || tr.source_hash !== origin.source_hash) continue;
      if (translationHeld(tr)) continue;
      const t = textOf(shown(tr), link && tr.link?.trim() && tr.link_hash === origin.link_hash ? tr.link : null);
      if (t) {
        texts[tr.lang] = t;
        byLang[tr.lang] = tr;
      }
    }
    if (!texts[main]) continue;
    out.set(origin.block, { block: origin.block, storytellerId, storyOrder: [...(origin.story_order ?? [])], main, texts, rows: byLang });
  }
  return out;
}

/** Номер главы-раздела: по порядку карты жизни среди разделов, которые есть в книге («Глава 1. Корни»). */
export function chapterNumber(block: LifeBlock, present: readonly (LifeBlock | null)[]): number {
  const order = BLOCKS.map((b) => b.id).filter((b) => present.includes(b));
  const i = order.indexOf(block);
  return i < 0 ? order.length + 1 : i + 1;
}

/** Истории главы по порядку сборки; готовые истории раздела, которых в главе ещё нет (записаны позже), — в конце, как были. */
export function storiesInChapterOrder<T extends { id: string }>(storyOrder: readonly string[], stories: readonly T[]): { inChapter: T[]; later: T[] } {
  const byId = new Map(stories.map((s) => [s.id, s]));
  const inChapter = storyOrder.map((id) => byId.get(id)).filter((s): s is T => Boolean(s));
  const seen = new Set(inChapter.map((s) => s.id));
  return { inChapter, later: stories.filter((s) => !seen.has(s.id)) };
}

/** Слов в главе (для подписи «читать 6 минут» и проверок вёрстки). */
export function chapterWords(t: Pick<ChapterText, "pieces">): number {
  return t.pieces
    .map((p) => (p.kind === "ladder" ? p.lines.join(" ") : p.text))
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
}

// ---------------- один QR на главу → страница голосов главы ----------------

/** Ключ главы для подписи публичной ссылки /listen/chapter/<рассказчик>/<раздел> (как id истории у /listen/<id>). */
export function chapterListenKey(storytellerId: string, block: LifeBlock): string {
  return `chapter:${storytellerId}:${block}`;
}

/** Самоназвание языка — вкладки «Русский / Қазақша / 한국어». */
export const LANG_OWN: Readonly<Record<BookLang, string>> = { ru: "Русский", kk: "Қазақша", ko: "한국어", en: "English", uk: "Українська", tr: "Türkçe" };
