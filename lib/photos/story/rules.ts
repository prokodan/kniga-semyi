// Ф2 (#2169, флаг photo_story_v1): чем стал ответ на «Расскажите, что на этом снимке?». Рассказ идёт в главу обычным путём; несколько слов —
// подпись к снимку, а не пустая глава; «не помню», отказ и тишина не становятся ничем: снимок ждёт другого раза. Чистые правила, без ИИ.
import type { Edition } from "@/content/editions";
import { FREE_CHAPTER } from "@/content/editions";
import { thinChapter } from "@/lib/book/assemble/source";
import { carefulSignal } from "@/lib/interview/careful-talk";
import { answerWords, detectSignal } from "@/lib/interview/policy";
import { LIFE_BLOCKS, type LifeBlock } from "@/lib/types";
import { slotInEdition } from "../slots";
import { CAPTION_MAX } from "../types";

/** Меньше слов — это подпись («Мама и тётя Аня в Уштобе»), даже если в главе уже есть другие рассказы */
export const CAPTION_WORDS = 12;
/** Снимки, о которых ещё не рассказали: больше сразу не берём — сначала рассказ */
export const WAITING_MAX = 8;

export type PhotoAnswerKind = "story" | "caption" | "none";

/** alone — других рассказов в этой главе нет: короткий рассказ, из которого сборщик главу не соберёт, тоже станет подписью. */
export function photoAnswer(transcript: string | null | undefined, alone: boolean): PhotoAnswerKind {
  const text = transcript?.trim() ?? "";
  if (!text) return "none";
  // «не помню, кто это», «не хочу об этом», горе — не подпись, даже если рядом есть слово-другое; «кажется, это Ташкент» — подпись
  const careful = carefulSignal(text);
  if (careful && (careful.whole || ["stop", "refuse", "forgot", "grief"].includes(careful.kind))) return "none";
  const few = answerWords(text) < CAPTION_WORDS;
  if (few && detectSignal(text) === "refuses") return "none";
  if (text.replace(/\s+/g, " ").length > CAPTION_MAX) return "story"; // в подпись не войдёт: слова семьи не режем
  return few || (alone && thinChapter({ stories: [{ answers: [text] }] } as unknown as Parameters<typeof thinChapter>[0]) !== null) ? "caption" : "story";
}

/** Главы, в которые можно рассказать по снимку: до оплаты — бесплатная, после — все главы версии книги. */
export function photoStoryBlocks(edition: Edition | null, paid: boolean): LifeBlock[] {
  return paid ? LIFE_BLOCKS.filter((b) => slotInEdition(b, edition) !== null) : [FREE_CHAPTER];
}
