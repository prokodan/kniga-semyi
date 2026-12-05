// #414 п. 5 (флаг interview_ux): после законченной главы — «Посмотреть главу», а не сразу следующий вопрос.
// Что такое «глава», решает режим, а не этот экран:
//  - "story" (сейчас): глава = история — ответ на вопрос с уточнениями. Закончена, когда интервью ушло с вопроса,
//    по которому есть рассказ. Кнопка → /chapter/<id>, «Посмотреть первую главу» / «Посмотреть главу N».
//  - "section" (сборщик книги #407, флаг book_assembler): глава = раздел карты жизни. Закончена, когда раздел пройден
//    (blockDone). Кнопка → глава раздела на странице семьи, «Посмотреть главу «Корни»».
// Чистые функции без React — проверяются тестом.
import type { LifeBlock } from "@/lib/types";

export type ChapterMode = "story" | "section";

export interface ChapterUnit {
  label: string;
  href: string;
  /** Подпись над кнопкой */
  lead: string;
  /** Пояснение под подписью; нет — текст экрана по умолчанию («соберётся за минуту-другую») */
  note?: string;
}

/** #436: глава-раздел собирается из рассказов не сразу (сборщик ждёт конца разговора) — честно говорим, что будет по ссылке. */
export const SECTION_NOTE =
  "Рассказы главы уже можно открыть и прочитать. В один связный текст глава соберётся сама — обычно через 10–15 минут после последнего рассказа.";

/** Чат T (флаг chapter_fast): раздел закрыт — глава собирается сразу, как готов последний рассказ. */
export const FAST_SECTION_NOTE = "Рассказы главы уже можно открыть и прочитать. В один связный текст глава соберётся сама — обычно за 1–2 минуты.";

/** Что интервью ответило после рассказа (подмножество AnswerResult экрана записи). */
export interface AfterAnswer {
  type: "followup" | "nextQuestion" | "blockDone" | "finished";
  storyId?: string | null;
  pause?: boolean;
  /** blockDone: пройденный раздел */
  block?: LifeBlock;
  blockTitle?: { ru: string };
}

/** Адрес главы-раздела на странице семьи — якорь, который ставит показ глав сборщика (#407 волна 2b). */
export function sectionChapterHref(token: string, block: LifeBlock): string {
  return `/f/${token}#chapter-${block}`;
}

export function storyChapterHref(token: string, storyId: string): string {
  return `/chapter/${storyId}?token=${encodeURIComponent(token)}`;
}

const ORDINAL = ["первую", "вторую", "третью", "четвёртую", "пятую", "шестую", "седьмую", "восьмую", "девятую", "десятую"];

/** «Посмотреть первую главу» / «Посмотреть главу 12» / без номера — «Посмотреть главу». */
export function storyChapterLabel(n: number | null): string {
  if (!n || n < 1) return "Посмотреть главу";
  return n <= ORDINAL.length ? `Посмотреть ${ORDINAL[n - 1]} главу` : `Посмотреть главу ${n}`;
}

/**
 * Глава, законченная этим ответом, или null — экран сразу идёт к следующему вопросу (как без флага).
 * `storyId` — основная история вопроса, с которого ушли (сервер не всегда её возвращает: запись ещё расшифровывается);
 * `number` — номер этой главы у рассказчика (story) или null, если не знаем (старая история, отложенное уточнение).
 */
export function finishedChapter(
  r: AfterAnswer,
  ctx: { mode: ChapterMode; token: string; storyId: string | null; number: number | null; fast?: boolean },
): ChapterUnit | null {
  if (r.type === "followup" || r.pause) return null; // ещё уточняем / трудная тема — не останавливаем разговор кнопкой
  if (ctx.mode === "section") {
    if (r.type !== "blockDone" || !r.block) return null;
    const title = r.blockTitle?.ru ?? "";
    return {
      label: title ? `Посмотреть главу «${title}»` : "Посмотреть главу",
      href: sectionChapterHref(ctx.token, r.block),
      lead: title ? `Глава «${title}» записана.` : "Глава записана.",
      note: ctx.fast ? FAST_SECTION_NOTE : SECTION_NOTE,
    };
  }
  const id = r.storyId ?? ctx.storyId;
  if (!id) return null;
  return {
    label: storyChapterLabel(ctx.number),
    href: storyChapterHref(ctx.token, id),
    lead: ctx.number === 1 ? "Первая глава записана!" : "Глава записана.",
  };
}
