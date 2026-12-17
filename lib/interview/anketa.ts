// QA-аудит 04.12, п. 1.3: интервью спрашивало год рождения, хотя он есть в анкете /start (две семьи из двух).
// Данные анкеты — имя, год и место рождения рассказчика — считаются известными: проверка полноты видит их строкой
// «Анкета: …» (spine.known), пункты минимума ими закрыты, а уточнение о них — нет.
import { baseQuestionId } from "./spine";

export interface Anketa {
  birthYear: number | null;
  birthPlace: string | null;
}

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

const ASKS_BIRTH_YEAR_RU =
  /(в\s+как(ом|ой)\s+году|какого\s+года)[^?]*?(родил|рожден|появил\p{L}*\s+на\s+свет)|(родил|появил\p{L}*\s+на\s+свет)\p{L}*[^?]*(в\s+как(ом|ой)\s+году|какого\s+года)|год\p{L}*\s+(вашего\s+)?рожден/iu;
/** На вопросе о рождении любой вопрос о годе — это год рождения: «А в каком году это было?» (eval 04.12, кейс audit-anketa-year-v1) */
const ASKS_YEAR_RU = /(в\s+как(ом|ой)\s+году|какого\s+года|какой\s+(это\s+)?был\s+год|примерно\s+какой\s+год)/iu;
const ASKS_BIRTH_PLACE_RU = /где\s+(же\s+)?(вы\s+)?родил|место\s+рожден|в\s+как(ом|ой)\s+(городе|селе|посёлке|поселке|ауле)\s+(вы\s+)?родил/iu;

// Л3b (#1317, флаг interview_lang_full): уточнение модели бывает на kk / ko / en / uk — те же проверки на этих языках.
// Апостроф украинского — любой из ' ’ ʼ.
const ASKS_BIRTH_YEAR_INTL = [
  /(what|which)\s+year[^?]*\bborn|when\s+were\s+you\s+born|born\s+in\s+(what|which)\s+year|year\s+of\s+(your\s+)?birth|your\s+birth\s+year/iu, // en
  /(в|у)\s+як(ому|ій)\s+році[^?]*народи|якого\s+року[^?]*народи|народи\p{L}*[^?]*((в|у)\s+як(ому|ій)\s+році|якого\s+року)|рік\s+(вашого\s+)?народження|коли\s+(ж\s+)?ви\s+народил/iu, // uk
  /(қай\s+жылы|қашан)[^?]*(туд|туғ|дүниеге\s+кел)|туған\s+жыл/iu, // kk
  /(몇\s*년|언제)[^?]*태어|태어난\s*(해|연도|년도)|출생\s*연도|생년/u, // ko
];
const ASKS_YEAR_INTL = [
  /(what|which)\s+year|roughly\s+what\s+year|what\s+year\s+(was|is)\s+(it|that)/iu, // en
  /(в|у)\s+як(ому|ій)\s+році|якого\s+року|який\s+(це\s+)?був\s+рік/iu, // uk
  /қай\s+жыл/iu, // kk
  /몇\s*년|어느\s*해|몇\s*년도/u, // ko
];
const ASKS_BIRTH_PLACE_INTL = [
  /where\s+were\s+you\s+born|place\s+of\s+(your\s+)?birth|your\s+birthplace|in\s+(what|which)\s+(town|city|village)\s+were\s+you\s+born/iu, // en
  /де\s+(ж\s+)?(ви\s+)?народил|місце\s+народження|(в|у)\s+якому\s+(місті|селі|селищі)\s+(ви\s+)?народил/iu, // uk
  /(қайда|қай\s+жерде)[^?]*(туд|туғ|дүниеге\s+кел)|туған\s+(жеріңіз|ауылыңыз|қалаңыз)|қай\s+(ауылда|қалада)\s+туд/iu, // kk
  /어디(에서|서)?\s*태어|태어나신\s*곳|태어난\s*곳|출생지/u, // ko
];
const any = (res: readonly RegExp[], text: string) => res.some((r) => r.test(text));
const ASKS_BIRTH_YEAR = { test: (t: string) => ASKS_BIRTH_YEAR_RU.test(t) || any(ASKS_BIRTH_YEAR_INTL, t) };
const ASKS_YEAR = { test: (t: string) => ASKS_YEAR_RU.test(t) || any(ASKS_YEAR_INTL, t) };
const ASKS_BIRTH_PLACE = { test: (t: string) => ASKS_BIRTH_PLACE_RU.test(t) || any(ASKS_BIRTH_PLACE_INTL, t) };

/** Уточнение спрашивает то, что знает анкета: год или место рождения рассказчика. `questionId` — на вопросе о рождении любой год — год рождения. */
export function asksAnketa(text: string, a: Anketa, questionId?: string): boolean {
  const birthQ = questionId !== undefined && BIRTH_QUESTIONS.includes(baseQuestionId(questionId));
  return (a.birthYear !== null && (ASKS_BIRTH_YEAR.test(text) || (birthQ && ASKS_YEAR.test(text)))) || (a.birthPlace !== null && ASKS_BIRTH_PLACE.test(text));
}
