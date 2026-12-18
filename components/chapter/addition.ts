// #320: плашка «Есть новое дополнение — пересобрать?» — что показать. Без server-only: тест и клиент.
import { RU_T } from "@/lib/i18n/ru-t";
import type { T } from "@/lib/i18n/translate";
import type { Story } from "@/lib/types";

export interface AdditionView {
  /** Последний ответ на уточнение — показываем, чтобы правленую главу можно было дополнить руками */
  answer: string;
  question: string;
  /** Семья правила главу: пересборка заменит правку текста — предупредить */
  edited: boolean;
}

const MAX_ANSWER = 600;

/** null — плашки нет: глава не готова или дополнение уже в тексте. */
export function additionView(
  story: Pick<Story, "status" | "text_ru" | "followups" | "parent_story_id"> & { addition_pending?: boolean },
  opts: { edited: boolean; hasText?: boolean },
): AdditionView | null {
  // Л5b (#1375): текст главы — через единый доступ (lib/book/texts.ts): у истории на языке рассказа text_ru пуст, есть оригинал
  const hasText = opts.hasText ?? Boolean(story.text_ru);
  if (!story.addition_pending || story.parent_story_id || story.status !== "ready" || !hasText) return null;
  const last = [...(story.followups ?? [])].reverse().find((f) => f.answer?.trim());
  if (!last) return null;
  const answer = last.answer.trim();
  return {
    answer: answer.length > MAX_ANSWER ? `${answer.slice(0, MAX_ANSWER).trimEnd()}…` : answer,
    question: last.question?.trim() ?? "",
    edited: opts.edited,
  };
}

/** Подписи плашки на языке интерфейса; без `t` — русские (как было). */
export const additionText = (t: T = RU_T) => ({
  title: t("ch.add.title"),
  lead: t("ch.add.lead"),
  rebuild: t("ch.add.rebuild"),
  plain: t("ch.add.plain"),
  edited: t("ch.add.edited"),
  editedRebuild: t("ch.add.editedRebuild"),
  byHand: t("ch.add.byHand"),
  confirm: t("ch.add.confirm"),
  busy: t("ch.add.busy"),
  failed: t("ch.add.failed"),
});

export const ADDITION_TEXT = additionText();
