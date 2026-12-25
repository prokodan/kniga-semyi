// Общая сигнатура шагов конвейера: (ctx) => патч для stories. Шаг ничего не пишет в базу сам —
// сохраняет движок (lib/pipeline/engine.ts), так шаг легко перезапускать и тестировать.
import type { AiRouter } from "@/lib/ai/router";
import type { QuestionBank } from "@/lib/interview/bank";
import type { BookLang, Story } from "@/lib/types";
import type { PipelinePatch, PipelineRepo } from "../repo";

// asr_v2: transcribe_book — вторая расшифровка для книги (запись одним файлом, основная история; needsBookAsr).
export const PIPELINE_STEPS = ["transcribe", "transcribe_book", "edit", "translate"] as const;
export type PipelineStep = (typeof PIPELINE_STEPS)[number];

/**
 * #231: история с планом перевода — каких переводов главы ещё нет (по языкам книги семьи и флагу lang_kk).
 * Не задан (нет translationPlan в хранилище / сбой) — как до #231: перевод нужен, пока нет text_ko.
 */
export type PlannedStory = Story & {
  pending_langs?: BookLang[];
  /**
   * Л4e (#1323, флаг book_any_lang): язык оригинала истории — уже отредактированной на языке рассказа (строка
   * story_texts с is_original). Нет — история идёт прежним путём (оригинал — text_ru).
   */
  text_lang?: BookLang;
  /** Л4e: текст оригинала на языке рассказа (строка is_original) — вход переводов */
  own?: { title: string | null; text: string | null; quote: string | null };
  /** Л4e: шаг edit должен редактировать на этом языке (решение — lib/pipeline/native.ts); нет — прежний путь */
  native_lang?: BookLang;
  /** Л4e: языки книги, где перевод — правка семьи (origin family): их ИИ не перетирает (#1322) */
  kept_langs?: BookLang[];
};

export interface StepContext {
  story: PlannedStory;
  ai: Pick<AiRouter, "run">;
  repo: PipelineRepo;
  bank: QuestionBank;
  /** Момент (мс epoch), к которому шаг должен закончить все вызовы ИИ — чтобы уложиться в лимит функции */
  deadline?: number;
}

export type StepFn = (ctx: StepContext) => Promise<PipelinePatch>;

/** Ошибка шага, которую надо показать семье как причину failed (не ошибка ИИ — та уходит в очередь). */
export class StepError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StepError";
  }
}

/** #1914: временная помеха не со стороны ИИ (хранилище записей не ответило) — глава остаётся на шаге, шаг повторим. */
export class StepRetry extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StepRetry";
  }
}

/**
 * #98: главу собирать не нужно (весь ответ — повтор более ранней главы). Движок ставит skipped с причиной;
 * `patch` (например, приклеенные уточнения) сохраняется.
 */
export class StepSkip extends Error {
  constructor(
    message: string,
    readonly patch: PipelinePatch = {},
  ) {
    super(message);
    this.name = "StepSkip";
  }
}
