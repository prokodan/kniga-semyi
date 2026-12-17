// Л4e (#1323, флаг book_any_lang): история на языке рассказа без русского посредника — чистые функции.
// Глава уже собирается на языке рассказа (Л2b-1, lib/book/assemble/job.ts). Здесь то же решение для отдельной истории:
// рассказ по-казахски (корейски, английски, украински) редактируется на своём языке (шаг edit, prompts/edit.native.md),
// оригинал — строка story_texts с is_original, а на каждый язык книги — один перевод с оригинала (translate(from, to)).
// Русский появляется, только если он в языках книги. Решает то же, что у главы: язык слов рассказчика (detectOrigin) и
// лестница языка (native-stage.ts: ниже on — путь через русский; pilot — только семьям с book_native_lang).
// Без флага, для русского рассказа и для языка ниже ступени — null: история идёт прежним путём, байт в байт.
import { detectOrigin } from "@/lib/book/assemble/origin";
import { effectiveOrigin, stageOf, type StoredStages } from "@/lib/book/assemble/native-stage";
import type { BookLang, Story } from "@/lib/types";
import { ALL_BOOK_LANGS } from "./langs";

export interface NativeStoryCtx {
  /** Флаг book_any_lang у семьи */
  any: boolean;
  /** Флаг book_native_lang у семьи (пилот через labs) */
  pilot: boolean;
  /** app_settings.lang_stages (readStages); пусто — умолчания реестра */
  stages: StoredStages;
  /** Языки книги с учётом book_any_lang (effectiveBookLangs { kk, any: true }) */
  langs: BookLang[];
  /** storytellers.spoken_langs; null — не знаем (меряем все языки) */
  spoken: readonly string[] | null;
}

/** Слова рассказчика истории: основной ответ и ответы на уточнения (как у главы). */
export function storyAnswers(story: Pick<Story, "transcript" | "followups">): string[] {
  return [story.transcript ?? "", ...(story.followups ?? []).map((f) => f.answer ?? "")].map((a) => a.trim()).filter(Boolean);
}

/**
 * Язык, на котором редактировать историю: язык рассказа, если сборка на нём живой семье разрешена (как у главы), иначе
 * null — прежний путь через русский. Меньше 12 слов, русская речь, нет флага — null.
 */
export function nativeStoryLang(story: Pick<Story, "transcript" | "followups">, ctx: NativeStoryCtx | null | undefined): BookLang | null {
  if (!ctx?.any) return null;
  const detected = detectOrigin([{ answers: storyAnswers(story) }], { spokenLangs: ctx.spoken, known: ALL_BOOK_LANGS });
  const lang = effectiveOrigin(detected, stageOf(detected, ctx.stages), { any: ctx.any, pilot: ctx.pilot, mode: "live" });
  return lang === "ru" ? null : lang;
}

/** Переводы истории на языке рассказа: все языки книги, кроме языка оригинала; русский — только если он в книге. */
export function nativeTargets(langs: readonly BookLang[], origin: BookLang): BookLang[] {
  return [...new Set(langs)].filter((l) => l !== origin);
}
