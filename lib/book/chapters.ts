// #464 (docs/v2/BOOK_ASSEMBLER.md §3.7–3.8, флаг book_assembler): показ главы сборщика — чтение слоя book_chapters.
// Глава = раздел карты жизни одним связным текстом. Контракт чтения (комментарий Данила в #464, заметки PR #483):
//  - показывать только строки со status = "ready"; нет такой строки для языка — истории, как раньше;
//  - text — абзацы через пустую строку; абзац со строками через одиночный «\n» — «лесенка» предков;
//  - captions — [{ paragraph, text, item }]: подзаголовок перед абзацем № paragraph (с 0);
//  - title — подзаголовок главы, epigraph — эпиграф, story_order — истории главы по порядку.
// Эпиграф, который дословно повторяет подзаголовок или первую фразу главы, не показываем (shownEpigraph).
// Чистые функции без сервера и React: их читают страница семьи, страница голосов главы, PDF и тесты.
// Сборку (lib/book/assemble/*) этот файл не трогает и от её промптов не зависит — только от формы строки.
import { BLOCKS } from "@/content/questions/blocks";
import type { BookChapter as ChapterRow, BookLang, LifeBlock } from "@/lib/types";

/** Кусок текста главы по порядку чтения. */
export type ChapterPiece = { kind: "caption"; text: string } | { kind: "para"; text: string } | { kind: "ladder"; lines: string[] };

/** Глава на одном языке — то, что печатаем и показываем. */
export interface ChapterText {
  lang: BookLang;
  /** Подзаголовок главы из слов рассказчика (может не быть) */
  title: string | null;
  /** Эпиграф — одна цитата на главу, без кавычек */
  epigraph: string | null;
  pieces: ChapterPiece[];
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

function textOf(row: Pick<ChapterRow, "lang" | "title" | "epigraph" | "text" | "captions">): ChapterText | null {
  const pieces = chapterPieces(row);
  if (!pieces.some((p) => p.kind !== "caption")) return null;
  return { lang: row.lang, title: row.title?.trim() || null, epigraph: shownEpigraph(row, pieces), pieces };
}

/**
 * Готовые главы рассказчика по разделам. Раздел попадает сюда, только если русская строка готова (status ready, текст
 * есть). Перевод показываем, только если он готов и сделан с этой же сборки (тот же source_hash): перевод прежнего
 * текста главы рядом с новым русским хуже, чем переводы историй.
 */
export function readyChapters(rows: readonly ChapterRow[], storytellerId: string | null | undefined): Map<LifeBlock, ReadyChapter> {
  const out = new Map<LifeBlock, ReadyChapter>();
  if (!storytellerId) return out;
  const mine = rows.filter((r) => r.storyteller_id === storytellerId && r.status === "ready");
  for (const ru of mine) {
    if (ru.lang !== "ru") continue;
    const text = textOf(ru);
    if (!text) continue;
    const texts: ReadyChapter["texts"] = { ru: text };
    for (const tr of mine) {
      if (tr.lang === "ru" || tr.block !== ru.block || tr.source_hash !== ru.source_hash) continue;
      const t = textOf(tr);
      if (t) texts[tr.lang] = t;
    }
    out.set(ru.block, { block: ru.block, storytellerId, storyOrder: [...(ru.story_order ?? [])], texts });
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
export const LANG_OWN: Readonly<Record<BookLang, string>> = { ru: "Русский", kk: "Қазақша", ko: "한국어" };
