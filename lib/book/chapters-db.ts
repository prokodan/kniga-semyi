import "server-only";
// #464 (флаг book_assembler): чтение book_chapters с сервера для показа — страница семьи, PDF, страница голосов главы.
// Без Supabase (локальный режим, память) глав сборщика нет — показываем истории, как раньше. Любая ошибка чтения
// (таблицы ещё нет, сбой сети) — тоже истории: показ главы никогда не роняет страницу и книгу.
import { captionFor, type SpineItem } from "@/content/questions/spine";
import { spineItemOf } from "@/lib/book/assemble/source";
import { getDbOrNull } from "@/lib/db";
import { flag } from "@/lib/flags";
import { LIFE_BLOCKS, type BookChapter as ChapterRow, type LifeBlock, type Story, type Storyteller } from "@/lib/types";
import { chapterAudioParts, type AudioPart } from "./chapter";
import { readyChapters, storiesInChapterOrder, type ReadyChapter } from "./chapters";
import { itemCaptionIn, narratorGender } from "./narrator";
import { bookLangs, loadStoryTexts, withStoryTexts } from "./texts";
import { secondLang, uiLangs } from "@/lib/pipeline/langs";

export const isLifeBlock = (b: unknown): b is LifeBlock => typeof b === "string" && (LIFE_BLOCKS as readonly string[]).includes(b);

/** Все строки book_chapters семьи (любой статус). Нет базы / ошибка — пусто. */
export async function loadChapterRows(familyId: string): Promise<ChapterRow[]> {
  const db = getDbOrNull();
  if (!db) return [];
  try {
    const { data, error } = await db.from("book_chapters").select("*").eq("family_id", familyId);
    if (error) {
      console.warn(`[chapters] ${familyId.slice(0, 8)}: ${error.message}`);
      return [];
    }
    return (data ?? []) as ChapterRow[];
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

/**
 * #550: та же подпись второй строкой — на языке базовой пары книги (RU + KZ / RU + KR), как заголовок главы.
 * Книга только на русском, пункта нет в костяке или перевода подписи нет — null.
 */
export function itemCaptionSecond(
  questionId: string | null,
  block: LifeBlock,
  gender: "f" | "m" | null,
  langs: readonly string[] | null | undefined,
): { lang: "ko" | "kk"; text: string } | null {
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
  /** #550: подпись пункта на втором языке базовой пары книги — вторая строка; null — нет (книга только RU) */
  captionSecond: { lang: "ko" | "kk"; text: string } | null;
  parts: AudioPart[];
  /** Длительность всех частей, если известна */
  seconds: number | null;
}

export interface ChapterVoices {
  block: LifeBlock;
  storyteller: Storyteller;
  family: { id: string; name: string; book_langs: string[] | null; labs: string[] | null };
  /** Готовая глава (подзаголовок, эпиграф); null — главы сейчас нет (пересобирается / отклонена): голоса по порядку записи */
  chapter: ReadyChapter | null;
  voices: ChapterVoice[];
}

/**
 * Голоса главы для страницы /listen/chapter/<рассказчик>/<раздел>: готовые истории раздела в порядке главы.
 * Подпись ссылки уже проверена вызывающим. Напечатанный QR должен открываться всегда: если глава сейчас не готова
 * (пересобирается, отклонена после правки историй) — те же истории по порядку записи.
 * null — нет рассказчика / раздела / базы или у семьи выключен флаг (страницы не существует).
 */
export async function loadChapterVoices(storytellerId: string, block: LifeBlock): Promise<ChapterVoices | null> {
  const db = getDbOrNull();
  if (!db || !/^[0-9a-f-]{36}$/i.test(storytellerId) || !isLifeBlock(block)) return null;
  const st = await db.from("storytellers").select("*").eq("id", storytellerId).maybeSingle();
  if (st.error || !st.data) return null;
  const storyteller = st.data as Storyteller;
  const fam = await db.from("families").select("*").eq("id", storyteller.family_id).maybeSingle();
  if (fam.error || !fam.data) return null;
  const f = fam.data as { id: string; name: string; book_langs?: string[] | null; labs?: string[] | null };
  if (!flag("book_assembler", { familyId: f.id, labs: f.labs ?? [] })) return null;

  const { data, error } = await db
    .from("stories")
    .select("*")
    .eq("family_id", f.id)
    .eq("storyteller_id", storytellerId)
    .eq("block", block)
    .eq("status", "ready")
    .is("parent_story_id", null)
    .order("created_at", { ascending: true });
  if (error) return null;
  const raw = (data ?? []) as Story[];
  if (!raw.length) return null;
  const texts = await loadStoryTexts(db, raw.map((s) => s.id));
  const stories = raw.map((s) => withStoryTexts(s, texts));

  const chapter = readyChapters(await loadChapterRows(f.id), storytellerId).get(block) ?? null;
  const { inChapter, later } = storiesInChapterOrder(chapter?.storyOrder ?? [], stories);
  const ordered = [...inChapter, ...later];
  const gender = narratorGender({ storyteller: storyteller.gender ?? null, answers: stories.map((s) => s.text_ru), name: storyteller.name });
  const voices = await Promise.all(
    ordered.map(async (s): Promise<ChapterVoice> => {
      const parts = await chapterAudioParts(s);
      const known = parts.every((p) => p.durationSec != null);
      return {
        storyId: s.id,
        title: s.title?.trim() || null,
        caption: itemCaption(s.question_id, block, gender),
        captionSecond: itemCaptionSecond(s.question_id, block, gender, f.book_langs),
        parts,
        seconds: parts.length && known ? parts.reduce((n, p) => n + (p.durationSec ?? 0), 0) : null,
      };
    }),
  );
  return { block, storyteller, family: { id: f.id, name: f.name, book_langs: f.book_langs ?? null, labs: f.labs ?? null }, chapter, voices };
}
