// П3 (#2163): страницы для предпросмотра цены — 80, 120 и 200, как типовые книги договора (docs/v3/PRINT.md §3.1): «Короткая», «Стандарт»,
// «Полная». Ч/б с несколькими цветными: точный состав знает только собранный файл, здесь — чтобы увидеть порядок цены до согласия.
import type { PrintPages } from "../types";

export const SAMPLE_TOTALS = [80, 120, 200] as const;

/** Цветных страниц у типовой книги: обложечные, древо, разделы. */
const COLOR_SHARE = 0.1;

export function samplePages(total: number, photo = 0): PrintPages {
  const color = Math.min(total - photo, Math.round(total * COLOR_SHARE));
  return { total, bw: total - color - photo, color, photo, blank: 0 };
}
export const SAMPLES: readonly PrintPages[] = SAMPLE_TOTALS.map((n) => samplePages(n));
