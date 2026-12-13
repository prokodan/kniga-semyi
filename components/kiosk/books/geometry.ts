// К2: размеры книг киоска от экрана — чистые функции (geometry.test.ts). Страница 7:10; кнопки «‹» «›» ≥ 48 px
// и всегда ВНЕ книги: для них оставляем поля по бокам (или полосу снизу, если по бокам места нет).

export const PAGE_RATIO = 0.7;
/** Кнопка контроллера (≥ 48 px по правилу AGENTS.md; на киоске крупнее) */
export const CTRL = 56;
const GAP = 12;
/** Строка номера страниц под кнопками (режим «под книгой») */
export const LABEL = 26;

/** Размеры управления книгой: «‹» «›» (ctrl), кнопки верхней полосы (tap), строка номера страниц (label). */
export interface Sizes {
  ctrl: number;
  tap: number;
  label: number;
}
export const SIZES: Sizes = { ctrl: CTRL, tap: 48, label: LABEL };
/** Д4a (флаг design_v3): киоск v3 — все кнопки ≥ 64 px, номер страниц 22 px (строка 36). */
export const SIZES_V3: Sizes = { ctrl: 64, tap: 64, label: 36 };

export interface Fit {
  pw: number;
  ph: number;
}

function fit(w: number, h: number, pages: 1 | 2): Fit {
  const pw = Math.max(80, Math.min(w / pages, h * PAGE_RATIO));
  return { pw, ph: pw / PAGE_RATIO };
}

/** «Показ 2.0»: разворот почти во всю высоту; по бокам — место под «‹» «›». */
export function showPageSize(w: number, h: number, s: Sizes = SIZES): Fit {
  return fit(Math.min(w * 0.94, w - 2 * (s.ctrl + 2 * GAP)), h * 0.86, 2);
}

export interface ReaderLayout extends Fit {
  /** Одна страница за раз (телефон в портрете): разворот RU | KR — две страницы подряд */
  single: boolean;
  /** Где кнопки «‹» «›»: по бокам книги или под ней */
  ctrl: "sides" | "below";
  /** Высота верхней полосы (Назад к полкам · О рассказчике) */
  bar: number;
}

/** Читалка архива: верхняя полоса, книга, контроллер — без наложений. */
export function readerLayout(w: number, h: number, s: Sizes = SIZES): ReaderLayout {
  const bar = s.tap + 2 * GAP;
  const single = w < 640 && h > w * 1.15;
  const pages = single ? 1 : 2;
  const room = h - bar - GAP;
  const sides = fit(w - 2 * (s.ctrl + 2 * GAP), room - GAP, pages);
  // под книгой — кнопки и строка «Стр. 3–4 из 12» под ними (LABEL)
  const below = fit(w - 2 * GAP, room - s.ctrl - 2 * GAP - s.label, pages);
  const ctrl = sides.pw >= below.pw ? "sides" : "below";
  return { ...(ctrl === "sides" ? sides : below), single, ctrl, bar };
}

export interface ShelfLayout {
  coverW: number;
  coverH: number;
  perRow: number;
  gap: number;
}

/** Полка «Показа 2.0»: до двух рядов на экран, без прокрутки. */
export function showShelf(w: number, h: number): ShelfLayout {
  const coverH = Math.min(h * 0.3, (w - 96) / 3 / PAGE_RATIO);
  const coverW = coverH * PAGE_RATIO;
  const gap = coverW * 0.28;
  return { coverW, coverH, gap, perRow: Math.max(1, Math.floor((w - 64) / (coverW + gap))) };
}

/** Полки архива: все книги рядами, прокрутка вверх/вниз. На телефоне — 2 в ряд, на планшете 3–5, на ноутбуке до 6. */
export function browseShelf(w: number, h: number): ShelfLayout {
  const inner = Math.max(200, w - (w < 640 ? 32 : 64));
  const want = w < 640 ? 2 : w < 1000 ? 3 : w < 1300 ? 4 : 5;
  const byH = Math.min(h * 0.42, 300);
  let coverW = Math.min(byH * PAGE_RATIO, inner / (want + (want - 1) * 0.3 + 0.02));
  coverW = Math.max(96, coverW);
  const gap = Math.max(16, coverW * 0.3);
  const perRow = Math.max(1, Math.floor((inner + gap) / (coverW + gap) + 1e-6));
  return { coverW, coverH: coverW / PAGE_RATIO, gap, perRow };
}
