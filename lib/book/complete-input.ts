// Вход вехи «книга записана» (#532, #894) из прочитанных строк — чистая функция без базы: загрузку делает
// lib/book/complete-db.ts, тест инварианта 1B (lib/book/milestone.test.ts) зовёт её на сессиях движка интервью.
//
// Инвариант 1B (решение Данила 07.12, «Книга записана» — веха, не откатывается): пропуски и разметку берём из ВСЕХ
// сессий рассказчика, а не из последней. Новая сессия «Ответить на пропущенное» по главе снова открывает в СВОЁМ state
// пропущенные вопросы главы (lib/interview/engine.ts → pastOf), но пропуски прошлых сессий остаются на месте — поэтому
// рассказ об одном пропущенном вопросе закрывает только его, остальные остаются пропущенными, а complete не падает.
import type { SpineState } from "@/lib/interview/spine";
import type { Family, LifeBlock } from "@/lib/types";
import type { BookCompletionInput, CompletionStory } from "./complete";

export interface SessionPick {
  started_at: string;
  state: { spine?: SpineState; skipped_question_ids?: string[]; covered_question_ids?: string[] } | null;
}

/** Вход вехи + раздел рассказа (если известен) — для статусов глав. */
export type CompletionInputFull = BookCompletionInput & { stories: readonly (CompletionStory & { block?: LifeBlock | null })[] };

export function completionInputFromSessions(o: {
  family: Partial<Pick<Family, "culture_packs">>;
  storytellerId: string | null | undefined;
  stories: readonly CompletionStory[];
  /** Сессии рассказчика — любой порядок: костяк берём у самой поздней */
  sessions: readonly SessionPick[];
  /** #894 (флаг record_loop): закрытое разметкой монологов — тоже рассказано */
  covered: boolean;
}): CompletionInputFull {
  const own = o.stories.filter((s) => !o.storytellerId || !s.storyteller_id || s.storyteller_id === o.storytellerId);
  const byTime = [...o.sessions].sort((a, b) => b.started_at.localeCompare(a.started_at));
  let spine: SpineState | null = null;
  const skipped: string[] = [];
  const covered: string[] = [];
  for (const s of byTime) {
    if (!spine && s.state?.spine) spine = s.state.spine;
    skipped.push(...(s.state?.skipped_question_ids ?? []));
    if (o.covered) covered.push(...(s.state?.covered_question_ids ?? []));
  }
  // #1751 (флаг interview_kin): вопрос, закрытый со слов о чужом человеке и снова открытый беседой, ещё не рассказан — пока на него
  // не ответили (движок сам снимает его из kin_open). Свой рассказ о нём считается по stories, как всегда. Флаг выключен — поля нет.
  const reopened = new Set(spine?.kin_open ?? []);
  return {
    packs: spine?.packs?.length ? spine.packs : o.family.culture_packs,
    spine,
    stories: own,
    skipped,
    ...(o.covered ? { covered: reopened.size ? covered.filter((id) => !reopened.has(id)) : covered } : {}),
  };
}
