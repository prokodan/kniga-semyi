// #684, #685 (флаг multi_topic вместе с book_assembler): показ кусков, перенесённых между главами (#677 C).
// Сборщик пишет в scores.fragments главной строки главы: in — чужие куски, пришедшие в главу; out — куски её рассказов,
// унесённые в другие главы (storyId, раздел откуда / куда, номера предложений текста рассказа). Здесь — только чтение
// для показа, чистые функции без базы и ИИ (страница семьи, PDF, тесты):
//   • #684 — у главы, показанной главой: «Из рассказа «…» (глава «…»)» — ссылка на исходный рассказ чужого куска;
//   • #685 — кусок унесён из главы, показанной главой, а глава-получатель главой ещё не показана (собирается, отклонена
//     проверками, возвращена к рассказам): в тексте глав куска нет нигде. Тогда раздел-получатель, показанный рассказами,
//     получает кусок сам — текст и та же строка «Из рассказа «…»». Пересборок не нужно: это только показ.
// Если исходная глава сама показана рассказами — рассказ там целиком, кусок не пропадал, ничего не добавляем.
import { BLOCKS } from "@/content/questions/blocks";
import type { BookChapter as ChapterRow, LifeBlock } from "@/lib/types";
import { sentencesOf, textOnly } from "./assemble/fragments";
import { readyChapters } from "./chapters";
import { isMainRow, isShownChapter } from "./level/review";

/** Кусок в scores.fragments.in / out (lib/book/assemble/multi-topic.ts → MovedPiece). */
export interface StoredPiece {
  storyId: string;
  /** in — раздел исходного рассказа; out — раздел, куда кусок ушёл */
  block: LifeBlock;
  items: string[];
  sentences: number[];
}

type Row = Pick<ChapterRow, "storyteller_id" | "block" | "lang" | "scores" | "status" | "text" | "review" | "checks" | "source_hash">;

const isBlock = (b: unknown): b is LifeBlock => BLOCKS.some((x) => x.id === b);

/** scores.fragments.in / out строки — проверенный список (кривое — пропускаем: показ главы не роняем). */
export function storedPieces(row: Pick<ChapterRow, "scores"> | undefined, side: "in" | "out"): StoredPiece[] {
  const raw = ((row?.scores ?? null) as { fragments?: Record<string, unknown> } | null)?.fragments?.[side];
  if (!Array.isArray(raw)) return [];
  const out: StoredPiece[] = [];
  for (const x of raw as Record<string, unknown>[]) {
    if (!x || typeof x.storyId !== "string" || !isBlock(x.block)) continue;
    const sentences = Array.isArray(x.sentences) ? x.sentences.filter((n): n is number => Number.isInteger(n) && (n as number) >= 0) : [];
    out.push({ storyId: x.storyId, block: x.block, items: Array.isArray(x.items) ? x.items.filter((i): i is string => typeof i === "string") : [], sentences });
  }
  return out;
}

/** Рассказ для подписи куска — то, что уже загружено страницей семьи и книгой. */
export interface PieceStory {
  id: string;
  block: LifeBlock | null;
  title?: string | null;
  text_ru?: string | null;
  /**
   * Л5b (#1375, флаг book_any_lang): оригинал истории на языке рассказа (nativeOriginal, lib/book/texts.ts). Глава на
   * этом языке считает предложения по нему — текст куска берём из него. Нет — как было (только русская глава).
   */
  original?: { lang: string; text: string | null } | null;
}

export interface ForeignPiece {
  /** Исходный рассказ (stories.id) — ссылка «Из рассказа «…»» ведёт на его страницу */
  storyId: string;
  title: string | null;
  /** Раздел исходного рассказа */
  from: LifeBlock;
  fromRu: string;
  /** Раздел, куда кусок перенесён */
  to: LifeBlock;
  /** #685: текст куска (предложения рассказа по абзацам); null — только ссылка */
  text: string | null;
}

const blockRu = (b: LifeBlock) => BLOCKS.find((x) => x.id === b)?.ru ?? "Рассказы";

/** «Из рассказа «<заголовок>» (глава «<раздел>»)»; рассказ без заголовка — «Из рассказа главы «<раздел>»». */
export function foreignCaption(p: Pick<ForeignPiece, "title" | "fromRu">): string {
  const title = p.title?.replace(/^[\s«"“„]+|[\s»"”]+$/g, "").trim();
  return title ? `Из рассказа «${title}» (глава «${p.fromRu}»)` : `Из рассказа главы «${p.fromRu}»`;
}

const mainRow = (rows: readonly Row[], storytellerId: string, block: LifeBlock) => {
  const mine = rows.filter((r) => r.storyteller_id === storytellerId && r.block === block && isMainRow(r));
  return mine.find((r) => isShownChapter(r as ChapterRow)) ?? mine[0];
};

/**
 * #684: чужие куски главы block, показанной главой, — по порядку главы (scores.fragments.in). Рассказа среди
 * загруженных нет (удалён, не готов) — строки нет: ссылка вела бы в никуда.
 */
export function chapterForeign(rows: readonly Row[], storytellerId: string | null | undefined, block: LifeBlock, stories: readonly PieceStory[]): ForeignPiece[] {
  if (!storytellerId) return [];
  const out: ForeignPiece[] = [];
  for (const p of storedPieces(mainRow(rows, storytellerId, block), "in")) {
    const story = stories.find((s) => s.id === p.storyId);
    if (!story || !story.block || story.block === block || out.some((x) => x.storyId === story.id)) continue;
    out.push({ storyId: story.id, title: story.title?.trim() || null, from: story.block, fromRu: blockRu(story.block), to: block, text: null });
  }
  return out;
}

/** Текст куска: предложения рассказа с номерами из разметки; текст рассказа с тех пор стал короче — null. */
function pieceText(text: string | null | undefined, sentences: readonly number[]): string | null {
  const body = text?.trim();
  if (!body || !sentences.length) return null;
  const total = sentencesOf(body).length;
  if (sentences.some((n) => n >= total)) return null;
  return textOnly(body, new Set(sentences)) || null;
}

/**
 * #685: куски, которых сейчас нет в тексте ни одной главы, — по разделам-получателям. Кусок унесён из главы, которая
 * показана главой (в её тексте его нет), а раздел-получатель главой не показан. Текст куска — из русского текста
 * рассказа (глава из казахского оригинала считает предложения по оригиналу — там только ссылка).
 */
export function orphanPieces(rows: readonly Row[], storytellerId: string | null | undefined, stories: readonly PieceStory[]): Map<LifeBlock, ForeignPiece[]> {
  const out = new Map<LifeBlock, ForeignPiece[]>();
  if (!storytellerId) return out;
  const shown = readyChapters(rows as readonly ChapterRow[], storytellerId);
  for (const home of shown.keys()) {
    const row = mainRow(rows, storytellerId, home);
    for (const p of storedPieces(row, "out")) {
      if (p.block === home || shown.has(p.block)) continue;
      const story = stories.find((s) => s.id === p.storyId);
      if (!story || story.block !== home) continue;
      const list = out.get(p.block) ?? [];
      if (list.some((x) => x.storyId === story.id)) continue;
      list.push({ storyId: story.id, title: story.title?.trim() || null, from: home, fromRu: blockRu(home), to: p.block, text: row?.lang === "ru" ? pieceText(story.text_ru, p.sentences) : row && story.original?.lang === row.lang ? pieceText(story.original.text, p.sentences) : null });
      out.set(p.block, list);
    }
  }
  return out;
}

// ---------------- #735: раздел без своих рассказов ----------------

/** Раздел страницы семьи (lib/book/order.ts → Section). */
interface PageSection<T> {
  block: LifeBlock | null;
  ru: string;
  ko: string;
  items: T[];
}

/**
 * #735 (решение Данила 03.12): раздел без своих рассказов принимает куски — у него может быть глава из одних кусков
 * (или куски, которые ждут главу). Страница семьи строит разделы по рассказам, поэтому такой раздел добавляем сами:
 * blocks — разделы с показанной главой и разделы с кусками-сиротами. Порядок — карты жизни; раздел «без раздела» — в конце.
 */
export function withPieceSections<T>(sections: readonly PageSection<T>[], blocks: Iterable<LifeBlock>): PageSection<T>[] {
  const have = new Set(sections.map((s) => s.block));
  const extra = [...new Set(blocks)].filter((b) => !have.has(b));
  if (!extra.length) return [...sections];
  const index = (b: LifeBlock | null) => {
    const i = BLOCKS.findIndex((x) => x.id === b);
    return i < 0 ? BLOCKS.length : i;
  };
  const added = extra.map((b): PageSection<T> => {
    const meta = BLOCKS.find((x) => x.id === b);
    return { block: b, ru: meta?.ru ?? "Рассказы", ko: meta?.ko ?? "", items: [] };
  });
  // устойчиво: свои разделы остаются в прежнем порядке, новые встают на место по карте жизни
  return [...sections, ...added].map((s, i) => ({ s, i })).sort((x, y) => index(x.s.block) - index(y.s.block) || x.i - y.i).map((x) => x.s);
}

// ---------------- #685: кусок в PDF ----------------

/** id записи книги для куска: не совпадает ни с одним stories.id (у исходного рассказа — свой, он уже в своей главе). */
export const orphanStoryId = (p: Pick<ForeignPiece, "storyId" | "to">) => `${p.storyId}:piece:${p.to}`;

/** Запись книги «как рассказ» — те поля, по которым книга печатает рассказ раздела (lib/book/pdf/model.ts → ChapterStory). */
export interface OrphanStory {
  id: string;
  block: LifeBlock;
  title: string;
  title_ko: null;
  quote: null;
  quote_ko: null;
  text_ru: string;
  text_ko: null;
  sort_order: null;
  created_at: string;
  status: "ready";
  parent_story_id: null;
  /** Раздел без своих рассказов: заголовок записи — название раздела, а откуда кусок — подписью (lib/book/pdf/model.ts → BookStory.source) */
  source?: string;
}

/**
 * #685: куски для книги — раздел, который печатается рассказами, получает и кусок, унесённый из главы другого раздела:
 * отдельной записью «Из рассказа «…» (глава «…»)» с текстом куска, по времени исходного рассказа. Голос (QR) — исходного
 * рассказа: sourceOf(id записи) → его stories.id. Кусок без текста (только ссылка) в книгу не идёт.
 * stories — все рассказы рассказчика, которые идут в книгу: по ним видно, есть ли у раздела-получателя свои рассказы.
 */
export function orphanStories(orphans: ReadonlyMap<LifeBlock, readonly ForeignPiece[]>, stories: readonly (PieceStory & { created_at: string })[]): { stories: OrphanStory[]; sourceOf: Map<string, string> } {
  const out: OrphanStory[] = [];
  const sourceOf = new Map<string, string>();
  for (const list of orphans.values()) {
    for (const p of list) {
      const src = stories.find((s) => s.id === p.storyId);
      if (!p.text || !src) continue;
      const id = orphanStoryId(p);
      sourceOf.set(id, p.storyId);
      // раздел собран только из перенесённых кусков (своих рассказов в нём нет): заголовок записи и строка оглавления —
      // название раздела («Трудные времена»), а «Из рассказа «…» (глава «…»)» — подпись под ним; рядом со своими
      // рассказами раздела кусок, как и раньше, называется подписью
      const alone = !stories.some((s) => s.block === p.to);
      const caption = foreignCaption(p);
      out.push({ id, block: p.to, title: alone ? blockRu(p.to) : caption, title_ko: null, quote: null, quote_ko: null, text_ru: p.text, text_ko: null, sort_order: null, created_at: src.created_at, status: "ready", parent_story_id: null, ...(alone ? { source: caption } : {}) });
    }
  }
  return { stories: out, sourceOf };
}
