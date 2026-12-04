// QA-аудит 04.12, п. 1.3: интервью спрашивало год рождения, хотя он есть в анкете /start (две семьи из двух).
// Данные анкеты — имя, год и место рождения рассказчика — считаются известными: проверка полноты видит их строкой
// «Анкета: …» (spine.known по костяку, earlierAnswers без него), пункты минимума ими закрыты, а уточнение о них — нет.
import { baseQuestionId } from "./spine";

export interface Anketa {
  birthYear: number | null;
  birthPlace: string | null;
}

export const EMPTY_ANKETA: Anketa = { birthYear: null, birthPlace: null };

const place = (p: string | null | undefined) => p?.replace(/\s+/g, " ").trim().slice(0, 120) || null;
const year = (y: number | null | undefined) => (typeof y === "number" && y >= 1900 && y <= 2030 ? y : null);

export function anketaOf(src: { birthYear?: number | null; birthPlace?: string | null } | null | undefined): Anketa {
  return { birthYear: year(src?.birthYear), birthPlace: place(src?.birthPlace) };
}

export const hasAnketa = (a: Anketa): boolean => a.birthYear !== null || a.birthPlace !== null;

/** Строки для spine.known (по одной на факт): «Анкета: год рождения — 1946». */
export function anketaLines(a: Anketa): string[] {
  return [
    ...(a.birthYear !== null ? [`Анкета: год рождения — ${a.birthYear}`] : []),
    ...(a.birthPlace ? [`Анкета: место рождения — ${a.birthPlace}`] : []),
  ];
}

/** Одна строка для earlierAnswers (интервью без костяка): «Анкета: год рождения — 1946; место рождения — Уштобе.» */
export function anketaNote(a: Anketa): string | null {
  const parts = anketaLines(a).map((l) => l.replace(/^Анкета: /, ""));
  return parts.length ? `Анкета: ${parts.join("; ")}.` : null;
}

/** Вопросы о рождении рассказчика: здесь «год» и «где» минимума — это год и место рождения. */
const BIRTH_QUESTIONS = ["roots-01"];
const YEAR_ITEM = /год|когда/i;
const PLACE_ITEM = /где\s+родил|место\s+рожд/i;

/** Пункты минимума, которые закрывает анкета (только на вопросе о рождении). */
export function anketaCovered(question: { id: string; minimum: readonly string[] }, a: Anketa): string[] {
  if (!BIRTH_QUESTIONS.includes(baseQuestionId(question.id))) return [];
  return question.minimum.filter((m) => (a.birthYear !== null && YEAR_ITEM.test(m)) || (a.birthPlace !== null && PLACE_ITEM.test(m)));
}

/** Открытые слоты костяка без тех, что знает анкета (R1.year / R1.place). */
export function withoutAnketaSlots<T extends { id: string }>(slots: T[], a: Anketa): T[] {
  return slots.filter((s) => !((s.id === "R1.year" && a.birthYear !== null) || (s.id === "R1.place" && a.birthPlace !== null)));
}

const ASKS_BIRTH_YEAR =
  /(в\s+как(ом|ой)\s+году|какого\s+года)[^?]*?(родил|рожден|появил\p{L}*\s+на\s+свет)|(родил|появил\p{L}*\s+на\s+свет)\p{L}*[^?]*(в\s+как(ом|ой)\s+году|какого\s+года)|год\p{L}*\s+(вашего\s+)?рожден/iu;
/** На вопросе о рождении любой вопрос о годе — это год рождения: «А в каком году это было?» (eval 04.12, кейс audit-anketa-year-v1) */
const ASKS_YEAR = /(в\s+как(ом|ой)\s+году|какого\s+года|какой\s+(это\s+)?был\s+год|примерно\s+какой\s+год)/iu;
const ASKS_BIRTH_PLACE = /где\s+(же\s+)?(вы\s+)?родил|место\s+рожден|в\s+как(ом|ой)\s+(городе|селе|посёлке|поселке|ауле)\s+(вы\s+)?родил/iu;

/** Уточнение спрашивает то, что знает анкета: год или место рождения рассказчика. `questionId` — на вопросе о рождении любой год — год рождения. */
export function asksAnketa(text: string, a: Anketa, questionId?: string): boolean {
  const birthQ = questionId !== undefined && BIRTH_QUESTIONS.includes(baseQuestionId(questionId));
  return (a.birthYear !== null && (ASKS_BIRTH_YEAR.test(text) || (birthQ && ASKS_YEAR.test(text)))) || (a.birthPlace !== null && ASKS_BIRTH_PLACE.test(text));
}
