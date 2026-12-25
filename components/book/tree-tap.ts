import { CARD } from "@/lib/tree/layout";

/** Меньше этого пальцем не попасть (docs/design/v3/README.md §4) */
const TAP = 48;
/** От «+ ещё N» до карточки над ней (lib/tree/layout.ts) */
const GAP_UP = 10;

/**
 * #2009: невидимое поле нажатия вокруг «+ ещё N» — на экране не меньше 48×48 px при любом масштабе древа s.
 * Отступы в координатах древа, их уменьшает тот же scale. Растёт в стороны и вниз: сверху карточка, чья это ветка.
 */
export function tapArea(s: number): { left: number; right: number; top: number; bottom: number } {
  const need = s > 0 ? TAP / s : TAP;
  const side = Math.max(0, (need - CARD.chipW) / 2);
  const extra = Math.max(0, need - CARD.chipH);
  const up = Math.min(GAP_UP, extra / 2);
  return { left: 0 - side, right: 0 - side, top: 0 - up, bottom: 0 - (extra - up) };
}
