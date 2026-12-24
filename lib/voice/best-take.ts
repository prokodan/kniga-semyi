// [А4]: какой дубль фразы играет — одно правило на всё: интервью, аудиокнига, /admin/voice и перенос в прод (voice-promote).
//  1. Выбор человека главнее всего: выбран дубль — играет он, что бы ни говорили отметки.
//  2. Не выбран — лучший: готов → прошёл проверку → оценка «звучит как носитель» выше → меньше пометок → раньше по порядку.
// Отметок нет ни у одного дубля (русская библиотека, прод до первого переноса с отметками) — играет первый, как раньше.
// Чистые функции без сети.
import { isListen } from "./check";

/** Что известно о дубле: готовность, итог проверки (lib/voice/check.ts) и оценка (lib/voice/judge.ts). */
export interface TakeMarks {
  status?: string | null;
  check_status?: string | null;
  check_note?: string | null;
  judge_native?: number | null;
  judge_issues?: readonly unknown[] | null;
}

/** Дубль без оценки: хуже оценённого на 4–5, лучше оценённого на 3 и ниже (оценки ≤ 3 — «худшие», JUDGE_LOW). */
const UNJUDGED = 3.5;

/** Проверка: прошёл → не проверен → «на слух» → не прошёл. */
function checkRank(t: TakeMarks): number {
  if (t.check_status === "ok") return 0;
  if (t.check_status === "fail") return isListen(t) ? 2 : 3;
  return 1;
}

/** Чем меньше, тем лучше; сравниваем по порядку. */
const rank = (t: TakeMarks | null | undefined): number[] =>
  t ? [t.status === "ready" ? 0 : 1, checkRank(t), -(t.judge_native ?? UNJUDGED), t.judge_issues?.length ?? 0] : [2, 1, -UNJUDGED, 0];

/** Номер лучшего дубля (с нуля); равные — раньше по порядку. Нет дублей — 0. */
export function bestTake(takes: readonly (TakeMarks | null | undefined)[]): number {
  let best = 0;
  let top = rank(takes[0]);
  for (let i = 1; i < takes.length; i++) {
    const r = rank(takes[i]);
    const k = r.findIndex((v, n) => v !== top[n]);
    if (k >= 0 && r[k]! < top[k]!) [best, top] = [i, r];
  }
  return best;
}

/** Номер играющего дубля: выбранный человеком, иначе лучший. `takes` — отметки дублей в порядке строки библиотеки. */
export function playingIndex(chosen: number | null | undefined, takes: readonly (TakeMarks | null | undefined)[]): number {
  return typeof chosen === "number" && chosen >= 0 && chosen < takes.length ? chosen : bestTake(takes);
}

/** Хэш играющего дубля строки библиотеки; `marks` — отметки по хэшу (для выбранного дубля не нужны). */
export function playingTake(row: { takes: readonly string[]; chosen: number | null }, marks: { get(hash: string): TakeMarks | undefined }): string | null {
  return row.takes[playingIndex(row.chosen, row.takes.map((h) => marks.get(h)))] ?? null;
}

/** Хэши, отметки которых нужны, чтобы узнать играющий дубль: выбран — один он, не выбран — все. */
export const marksNeeded = (row: { takes: readonly string[]; chosen: number | null }): string[] => {
  const h = typeof row.chosen === "number" ? row.takes[row.chosen] : undefined;
  return h ? [h] : [...row.takes];
};
