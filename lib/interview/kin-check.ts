// [И1] #1697 (флаг interview_kin): начатые книги. До правки в костяк беседы могло лечь чужое родство: «детей нет» — со слов о
// сестре, имя мужа — от его отца. Следующий разговор на это не опирается: перед первым ходом перечитываем рассказы этого
// рассказчика новыми правилами и снимаем с костяка то, что сказано не о нём. Рассказы, главы и сами записи не меняем — только
// состояние беседы (sessions.state). Чистые функции, без ИИ и базы.
import type { StoryTouched } from "@/lib/types";
import type { QuestionBank } from "./bank";
import { saidElsewhere } from "./own-kin";
import { PERSON_SLOT, foreignTouch, kinClaims, ownSlotValue } from "./multi";
import { addUnique, isClosed, type SessionState } from "./policy";
import { absorbChildren, askable, asksOwnChildren, baseQuestionId, ownChildrenFrom, primaryItem, type SpineCtx, type SpineState } from "./spine";

/** Записанный рассказ: вопрос, на который отвечали, и всё сказанное по нему. */
export interface ToldStory {
  questionId: string | null;
  answer: string;
  touched?: readonly StoryTouched[] | null;
}

/**
 * Перепроверить факты костяка по рассказам. Снимаем: «детей нет» и «один ребёнок», если новые правила их в рассказах не находят;
 * имена близких, которые в рассказах носит другой человек. Подтверждённое семьёй не трогаем. Меняет `spine` на месте.
 */
export function recheckSpine(spine: SpineState, stories: readonly ToldStory[], confirmed: readonly string[] = []): void {
  if (spine.children) {
    const again: SpineState = {};
    for (const s of stories) absorbChildren(again, ownChildrenFrom(s.answer, Boolean(s.questionId && asksOwnChildren(s.questionId))));
    if (again.children !== spine.children) {
      if (again.children) spine.children = again.children;
      else delete spine.children;
    }
  }
  const slots = spine.slots;
  if (slots && Object.keys(PERSON_SLOT).some((id) => slots[id]?.value)) {
    const each = stories.map((s) => ({ text: s.answer, claims: kinClaims(s.answer) }));
    const all = { own: {} as Record<string, string[]>, others: each.flatMap((e) => e.claims.others) };
    for (const e of each) for (const [k, names] of Object.entries(e.claims.own)) all.own[k] = [...(all.own[k] ?? []), ...names];
    const sure = new Set(confirmed.map((n) => n.trim().toLowerCase()));
    const next = { ...slots };
    for (const [id, item] of Object.entries(PERSON_SLOT)) {
      const was = next[id];
      if (!was?.value || spine.name_confirmed?.includes(item) || sure.has(was.value.trim().toLowerCase())) continue;
      const value = ownSlotValue(id, was.value, all);
      if (value === was.value) continue;
      // об имени спрашивали прямо, и оно звучит само по себе («Галя») — это ответ, а не чужое имя
      if (spine.name_asked?.includes(item) && each.some((e) => saidElsewhere(was.value, e.text, e.claims))) continue;
      if (value) next[id] = { ...was, value };
      else {
        delete next[id];
        if (spine.name_asked) spine.name_asked = spine.name_asked.filter((x) => x !== item);
      }
    }
    spine.slots = next;
  }
}

/** Вопрос закрыт только потому, что записано «детей нет». */
function closedByNone(id: string, bank: QuestionBank, sp: SpineCtx): boolean {
  const q = bank.get(id);
  if (!q) return false;
  const open: SpineState = { ...sp.spine };
  delete open.children;
  return askable(q, { ...sp, spine: { ...open, children: "none" } }) === null && askable(q, { ...sp, spine: open }) !== null;
}

const told = (spine: SpineState, item: string | undefined) => Boolean(item && spine.asked?.includes(`${item}:told`));

/** «Детей нет» снято — вопросы о детях и внуках, закрытые из-за него, снова прозвучат. Рассказанное и пропущенное — нет. */
export function reopenChildren(ids: readonly string[], bank: QuestionBank, sp: SpineCtx): string[] {
  return ids.filter((id) => closedByNone(id, bank, sp) && !told(sp.spine, primaryItem(id, sp.packs)?.id));
}

/**
 * Вопрос о близком закрыт разметкой чужого рассказа («отец мужа…» — как рассказ о папе), а о нём самом рассказа нет, — снова открыт.
 * Возвращает вопросы и снимает пометку «рассказано».
 */
export function reopenForeign(stories: readonly ToldStory[], sp: SpineCtx): string[] {
  const marks = stories.flatMap((s) => s.touched ?? []);
  const bad = marks.filter((t) => t.level === "full" && t.questionId && foreignTouch(t));
  const out: string[] = [];
  for (const t of bad) {
    if (marks.some((m) => m.item === t.item && m.level === "full" && !foreignTouch(m))) continue;
    if (stories.some((s) => s.questionId && baseQuestionId(s.questionId) === baseQuestionId(t.questionId!))) continue;
    out.push(t.questionId!);
    if (sp.spine.asked) sp.spine.asked = sp.spine.asked.filter((x) => x !== `${t.item}:told`);
  }
  return [...new Set(out)];
}

/** Снова открыть вопросы в беседе и запомнить их для следующих (spine.kin_open): в прошлых беседах они остались закрытыми. */
export function reopen(state: SessionState, spine: SpineState, ids: readonly string[]): void {
  if (!ids.length) return;
  const set = new Set(ids);
  state.covered_question_ids = (state.covered_question_ids ?? []).filter((id) => !set.has(id));
  for (const id of ids) spine.kin_open = addUnique(spine.kin_open, id);
}

/** Снова открытый вопрос рассказан или пропущен — больше не ждёт. Зовётся перед записью беседы. */
export function settleReopened(state: SessionState): void {
  const spine = state.spine;
  if (!spine?.kin_open) return;
  spine.kin_open = spine.kin_open.filter((id) => !isClosed(state, id));
  if (!spine.kin_open.length) delete spine.kin_open;
}
