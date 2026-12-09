// #414 п. 5: после законченной главы — «Посмотреть главу», а не сразу следующий вопрос.
// Глава = раздел карты жизни (сборщик книги #407). Закончена, когда раздел пройден (blockDone). Кнопка → глава раздела на
// странице семьи, «Посмотреть главу «Корни»». (2C-2: режим «глава = история» v1 удалён.)
// Чистые функции без React — проверяются тестом.
import type { LifeBlock } from "@/lib/types";

export interface ChapterUnit {
  label: string;
  href: string;
  /** Подпись над кнопкой */
  lead: string;
  /** Пояснение под подписью */
  note: string;
}

/** Чат T: раздел закрыт — глава собирается сразу, как готов последний рассказ. */
export const SECTION_NOTE = "Рассказы главы уже можно открыть и прочитать. В один связный текст глава соберётся сама — обычно за 1–2 минуты.";

/** Что интервью ответило после рассказа (подмножество AnswerResult экрана записи). */
export interface AfterAnswer {
  type: "followup" | "nextQuestion" | "blockDone" | "finished";
  pause?: boolean;
  /** blockDone: пройденный раздел */
  block?: LifeBlock;
  blockTitle?: { ru: string };
}

/** Адрес главы-раздела — её страница в книжном модуле (U1; чат 2C-7, #922: прежней страницы семьи с якорями глав нет). */
export function sectionChapterHref(token: string, block: LifeBlock): string {
  return `/f/${token}/chapter/${block}`;
}

/** Глава, законченная этим ответом, или null — экран сразу идёт к следующему вопросу. */
export function finishedChapter(r: AfterAnswer, ctx: { token: string }): ChapterUnit | null {
  if (r.type === "followup" || r.pause) return null; // ещё уточняем / трудная тема — не останавливаем разговор кнопкой
  if (r.type !== "blockDone" || !r.block) return null;
  const title = r.blockTitle?.ru ?? "";
  return {
    label: title ? `Посмотреть главу «${title}»` : "Посмотреть главу",
    href: sectionChapterHref(ctx.token, r.block),
    lead: title ? `Глава «${title}» записана.` : "Глава записана.",
    note: SECTION_NOTE,
  };
}
