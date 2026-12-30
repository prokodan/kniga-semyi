// П1: «от N ₸» на публичных страницах спрашивают на каждый показ, а меняется цена раз в месяцы. Помним минуту; новый тариф, режим или курс
// сбрасывают сразу в этом процессе, в соседних — не позже чем через минуту. На оплату кэш не влияет: там всегда свежий расчёт.
import type { PrintKind } from "../types";

const TTL = 60_000;
const g = globalThis as { __printFrom?: Map<PrintKind, { v: number | null; till: number }> };
const kept = () => (g.__printFrom ??= new Map());

export const fromCache = {
  get(kind: PrintKind): number | null | undefined {
    const r = kept().get(kind);
    return r && r.till > Date.now() ? r.v : undefined;
  },
  set(kind: PrintKind, v: number | null): void {
    kept().set(kind, { v, till: Date.now() + TTL });
  },
};
export const dropFrom = (): void => kept().clear();
