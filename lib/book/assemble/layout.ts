// #2012: раскладка кусков по главам и готовые книги. Правило «кусок переезжает, только если понятен без соседей»
// (standalone.ts) появилось позже, чем часть глав. Решение Данила 25.12: готовые книги сами НЕ пересобираем.
//
// Поэтому раскладка закреплена за рассказом: строка главы помнит в scores.fragments, по какому правилу она разложена
// (rule) и какие рассказы стоят по прежнему (old). Рассказ, чьи куски уже лежат в главах по прежнему правилу, так и
// раскладывается, пока книгу не пересоберут по списку (relayout.ts): хэш главы прежний, шаг сборки её не трогает, и кусок не
// окажется в двух главах или ни в одной. Рассказы, которых в главах ещё нет, раскладываются по новому правилу.
import type { ChapterPieces, MovedPiece } from "./multi-topic";

/** Правило раскладки: 2 — с проверкой «понятен без соседей» (#2012). У строк, собранных раньше, поля rule нет. */
export const LAYOUT_RULE = 2;

export interface StoredFragments {
  in: MovedPiece[];
  out: MovedPiece[];
  kept: ChapterPieces["kept"];
  rule?: number;
  /** рассказы этой главы, разложенные по прежнему правилу */
  old?: string[];
}

const idsOf = (list: unknown): string[] =>
  Array.isArray(list) ? list.map((p) => (p as { storyId?: unknown } | null)?.storyId).filter((x): x is string => typeof x === "string") : [];

/** Рассказы, разложенные по главам прежним правилом, — по строкам глав рассказчика. */
export function placedStories(rows: readonly { scores?: unknown }[]): Set<string> {
  const out = new Set<string>();
  for (const r of rows) {
    const f = (r.scores as { fragments?: { in?: unknown; out?: unknown; rule?: unknown; old?: unknown } } | null | undefined)?.fragments;
    if (!f) continue;
    const ids = f.rule === LAYOUT_RULE ? (Array.isArray(f.old) ? f.old.filter((x): x is string => typeof x === "string") : []) : [...idsOf(f.in), ...idsOf(f.out)];
    for (const id of ids) out.add(id);
  }
  return out;
}

/** Что записать в scores.fragments главы; кусков нет — поля нет, как и раньше. */
export function storedFragments(pieces: Pick<ChapterPieces, "in" | "out" | "kept">, placed: ReadonlySet<string>): StoredFragments | undefined {
  if (!pieces.in.length && !pieces.out.length && !pieces.kept.length) return undefined;
  const old = [...new Set([...pieces.in, ...pieces.out].map((p) => p.storyId))].filter((id) => placed.has(id));
  return { in: pieces.in, out: pieces.out, kept: pieces.kept.slice(0, 20), rule: LAYOUT_RULE, ...(old.length ? { old } : {}) };
}
