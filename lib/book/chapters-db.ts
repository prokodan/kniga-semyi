import "server-only";
// #464 (флаг book_assembler): чтение book_chapters с сервера для показа — страница семьи, PDF, страница голосов главы.
// Без Supabase (локальный режим, память) глав сборщика нет — показываем истории, как раньше. Любая ошибка чтения
// (таблицы ещё нет, сбой сети) — тоже истории: показ главы никогда не роняет страницу и книгу.
import { SPINE, captionFor, type SpineItem } from "@/content/questions/spine";
import { spineItemOf } from "@/lib/book/assemble/source";
import { captionIn } from "@/lib/book/spine-captions";
import { bookRepoOrNull, type BookRepo } from "@/lib/db/book";
import { LIFE_BLOCKS, type BookChapter as ChapterRow, type BookLang, type LifeBlock, type Story, type Storyteller } from "@/lib/types";
import { chapterAudioParts, playableSignedUrls, type AudioPart } from "./chapter";
import { readyChapters, readyChaptersAny, storiesInChapterOrder, type AnyReadyChapter, type ReadyChapter } from "./chapters";
import { anyView, bookDisplay, type BookDisplay } from "./display";
import { showLangFlags } from "./show-langs";
import { effectiveBookLangs } from "@/lib/pipeline/langs";
import { itemCaptionIn, narratorGender } from "./narrator";
import { foreignCaption } from "./pieces";
import { BLOCKS } from "@/content/questions/blocks";
import { bookLangs, storyTextFor, withStoryTexts } from "./texts";
import { secondLang, uiLangs } from "@/lib/pipeline/langs";

export const isLifeBlock = (b: unknown): b is LifeBlock => typeof b === "string" && (LIFE_BLOCKS as readonly string[]).includes(b);

/** Все строки book_chapters семьи (любой статус). Нет базы / ошибка — пусто. */
export async function loadChapterRows(familyId: string): Promise<ChapterRow[]> {
  const repo = bookRepoOrNull(); // А3-5: область book
  if (!repo) return [];
  try {
    return await repo.chapterRows(familyId);
  } catch (e) {
    console.warn(`[chapters] ${familyId.slice(0, 8)}: ${e instanceof Error ? e.message : e}`);
    return [];
  }
}

/** Подпись пункта костяка для истории главы («Мама», «Как я встретила Серіка») — по вопросу истории. */
export function itemCaption(questionId: string | null, block: LifeBlock, gender: "f" | "m" | null): string | null {
  let item: SpineItem | null = null;
  try {
    item = spineItemOf(questionId, block);
  } catch {
    item = null;
  }
  if (!item) return null;
  return captionFor(item, gender) || item.title || null;
}

/** Л3a (#1334, флаг book_any_lang): подпись пункта на языке книги (основном / втором); нет подписи на языке — null. */
/** Л3a: вторая строка подписи у книги на любом языке. */
function captionSecondAny(questionId: string | null, block: LifeBlock, gender: "f" | "m" | null, lang: BookLang | undefined): { lang: BookLang; text: string } | null {
  const text = itemCaptionAny(questionId, block, gender, lang);
  return text && lang ? { lang, text } : null;
}

export function itemCaptionAny(questionId: string | null, block: LifeBlock, gender: "f" | "m" | null, lang: BookLang | undefined): string | null {
  if (!lang) return null;
  let item: SpineItem | null = null;
  try {
    item = spineItemOf(questionId, block);
  } catch {
    item = null;
  }
  return item ? captionIn(item, lang, gender) : null;
}

/**
 * #550: та же подпись второй строкой — на языке базовой пары книги (RU + KZ / RU + KR), как заголовок главы.
 * Книга только на русском, пункта нет в костяке или перевода подписи нет — null.
 */
export function itemCaptionSecond(
  questionId: string | null,
  block: LifeBlock,
  gender: "f" | "m" | null,
  langs: readonly string[] | null | undefined,
): { lang: Exclude<BookLang, "ru">; text: string } | null {
  const lang = secondLang(uiLangs(bookLangs({ book_langs: langs ?? null })));
  if (!lang) return null;
  let item: SpineItem | null = null;
  try {
    item = spineItemOf(questionId, block);
  } catch {
    item = null;
  }
  const text = itemCaptionIn(item?.id, lang, gender);
  return text ? { lang, text } : null;
}

export interface ChapterVoice {
  storyId: string;
  title: string | null;
  /** Пункт костяка — подпись над названием истории */
  caption: string | null;
  /** #550: подпись пункта на втором языке базовой пары книги — вторая строка; null — нет (книга только RU). Л3a: у книги на любом языке — и ru (uk | ru) */
  captionSecond: { lang: BookLang; text: string } | null;
  parts: AudioPart[];
  /** Длительность всех частей, если известна */
  seconds: number | null;
  /** #684 (флаг multi_topic): чужой кусок — «Из рассказа «…» (глава «…»)»; у своих рассказов главы поля нет */
  source?: string;
}

export interface ChapterVoices {
  block: LifeBlock;
  storyteller: Storyteller;
  family: { id: string; name: string; book_langs: string[] | null; labs: string[] | null };
  /** Готовая глава (подзаголовок, эпиграф); null — главы сейчас нет (пересобирается / отклонена): голоса по порядку записи */
  chapter: ReadyChapter | null;
  /** Л2c (флаг book_any_lang, новая пара): модель показа книги и глава на основном языке книги; иначе полей нет */
  display?: BookDisplay;
  anyChapter?: AnyReadyChapter | null;
  voices: ChapterVoice[];
}

/**
 * Голоса главы для страницы /listen/chapter/<рассказчик>/<раздел>: готовые истории раздела в порядке главы.
 * Подпись ссылки уже проверена вызывающим. Напечатанный QR должен открываться всегда: если глава сейчас не готова
 * (пересобирается, отклонена после правки историй) — те же истории по порядку записи.
 * null — нет рассказчика / раздела / базы (страницы не существует).
 */
export async function loadChapterVoices(storytellerId: string, block: LifeBlock): Promise<ChapterVoices | null> {
  const repo = bookRepoOrNull(); // А3-5: область book
  if (!repo || !/^[0-9a-f-]{36}$/i.test(storytellerId) || !isLifeBlock(block)) return null;
  const storyteller: Storyteller | null = await repo.storyteller(storytellerId);
  if (!storyteller) return null;
  const f = await repo.bookFamily(storyteller.family_id).catch(() => null);
  if (!f) return null;

  const raw = await repo.readyBlockStories(f.id, storytellerId, block).catch(() => null);
  if (!raw) return null;
  // #735: у раздела нет своих рассказов, но есть показанная глава из одних кусков — её голоса: куски
  const rows = await loadChapterRows(f.id);
  const chapter = readyChapters(rows, storytellerId).get(block) ?? null;
  // Л2c (флаг book_any_lang): книга без русского или с en / uk — глава на основном языке книги (русская строка служебная)
  const ctx = f.source ? { familyId: f.id, labs: f.labs ?? null, source: f.source } : null;
  // [Л11a] #1466: показ не зависит от book_any_lang — глава книги kk | en видна и после отката; прежние пары — anyView = false
  const shown = ctx ? bookDisplay(effectiveBookLangs(f, showLangFlags(ctx)), true) : null;
  const display = shown && anyView(shown) ? shown : null;
  const anyChapter = display ? (readyChaptersAny(rows, storytellerId, display.langs).get(block) ?? null) : null;
  if (!raw.length && !chapter && !anyChapter) return null;
  const texts = await repo.storyTexts(raw.map((s) => s.id));
  const stories = raw.map((s) => withStoryTexts(s, texts));

  // #677 C.5: куски чужих рассказов, перенесённые в эту главу, — их голос: кусок исходной записи по секундам
  // (scores.fragments.in[].seconds, шаг align), секунд нет — рассказ целиком
  const incoming = chapter || anyChapter ? incomingPieces(rows, storytellerId, block) : [];
  const foreign = await loadForeign(repo, f.id, storytellerId, incoming.map((p) => p.storyId));
  const { inChapter, later } = storiesInChapterOrder(chapter?.storyOrder ?? anyChapter?.storyOrder ?? [], [...stories, ...foreign]);
  const ordered = [...inChapter, ...later];
  // Л4e (#1323): у истории на языке рассказа нет русского текста — заголовок и текст на языке книги (или оригинал)
  const shownText = (s: Story) => (s.text_ru ? null : storyTextFor(s, texts, display?.langs ?? bookLangs(f)));
  const gender = narratorGender({ storyteller: storyteller.gender ?? null, answers: stories.map((s) => s.text_ru ?? shownText(s)?.text ?? null), name: storyteller.name });
  const voices = await Promise.all(
    ordered.map(async (s): Promise<ChapterVoice> => {
      const piece = s.block !== block ? incoming.find((p) => p.storyId === s.id) : undefined;
      if (piece) return pieceVoice(s, piece, block, gender, f.book_langs ?? null, display?.langs);
      const parts = await chapterAudioParts(s);
      const known = parts.every((p) => p.durationSec != null);
      return {
        storyId: s.id,
        title: s.title?.trim() || shownText(s)?.title?.trim() || null,
        // Л3a (#1334): книга на любом языке — подписи на основном и втором языке книги, русская — только если выбрана
        caption: display ? itemCaptionAny(s.question_id, block, gender, display.langs[0]) : itemCaption(s.question_id, block, gender),
        captionSecond: display ? captionSecondAny(s.question_id, block, gender, display.langs[1]) : itemCaptionSecond(s.question_id, block, gender, f.book_langs),
        parts,
        seconds: parts.length && known ? parts.reduce((n, p) => n + (p.durationSec ?? 0), 0) : null,
      };
    }),
  );
  return { block, storyteller, family: { id: f.id, name: f.name, book_langs: f.book_langs ?? null, labs: f.labs ?? null }, chapter, voices, ...(display ? { display, anyChapter } : {}) };
}

// ---------------- #677 C.5: голос чужого куска ----------------

interface IncomingPiece {
  storyId: string;
  items: string[];
  seconds?: ({ index: number; audio: string; startSec: number; endSec: number } | null)[];
}

/** Пришедшие в главу куски (scores.fragments.in главной строки главы). */
export function incomingPieces(rows: readonly ChapterRow[], storytellerId: string, block: LifeBlock): IncomingPiece[] {
  const main = rows.filter((r) => r.storyteller_id === storytellerId && r.block === block).find((r) => Array.isArray((r.scores as { fragments?: { in?: unknown } } | null)?.fragments?.in));
  const list = ((main?.scores as { fragments?: { in?: IncomingPiece[] } } | null)?.fragments?.in ?? []).filter((p) => p && typeof p.storyId === "string");
  return list;
}

async function loadForeign(repo: BookRepo, familyId: string, storytellerId: string, ids: string[]): Promise<Story[]> {
  if (!ids.length) return [];
  const raw = await repo.readyStoriesIn(familyId, storytellerId, ids).catch(() => null);
  if (!raw) return [];
  const texts = await repo.storyTexts(raw.map((s) => s.id));
  return raw.map((s) => withStoryTexts(s, texts));
}

/**
 * Части голоса куска для плеера главы: каждая — запись (основной ответ или уточнение) с startSec / endSec. Если хоть
 * у одной части куска секунд нет (шаг align ещё не прошёл или не нашёл кусок) — весь рассказ, как раньше.
 */
export function pieceParts(seconds: IncomingPiece["seconds"], signed: (string | null)[]): AudioPart[] | null {
  if (!Array.isArray(seconds) || !seconds.length || seconds.some((x) => !x)) return null;
  const parts = seconds.map((x, i) => (signed[i] ? { src: signed[i]!, durationSec: Math.round((x!.endSec - x!.startSec) * 100) / 100, startSec: x!.startSec, endSec: x!.endSec } : null));
  return parts.every(Boolean) ? (parts as AudioPart[]) : null;
}

async function pieceVoice(s: Story, piece: IncomingPiece, block: LifeBlock, gender: "f" | "m" | null, langs: string[] | null, anyLangs?: readonly BookLang[]): Promise<ChapterVoice> {
  const sec = Array.isArray(piece.seconds) ? piece.seconds : [];
  const signed = sec.length && sec.every(Boolean) ? await playableSignedUrls(sec.map((x) => x!.audio)) : [];
  const parts = pieceParts(piece.seconds, signed) ?? (await chapterAudioParts(s));
  const known = parts.every((p) => p.durationSec != null);
  // подпись — пункт костяка этой главы, о котором кусок
  const question = SPINE.find((i) => i.id === piece.items[0] && i.block === block)?.questions[0] ?? null;
  return {
    storyId: s.id,
    title: s.title?.trim() || null,
    caption: anyLangs ? itemCaptionAny(question, block, gender, anyLangs[0]) : itemCaption(question, block, gender),
    captionSecond: anyLangs ? captionSecondAny(question, block, gender, anyLangs[1]) : itemCaptionSecond(question, block, gender, langs),
    parts,
    seconds: parts.length && known ? parts.reduce((n, p) => n + (p.durationSec ?? 0), 0) : null,
    ...(s.block ? { source: foreignCaption({ title: s.title?.trim() || null, fromRu: BLOCKS.find((b) => b.id === s.block)?.ru ?? "Рассказы" }) } : {}),
  };
}
