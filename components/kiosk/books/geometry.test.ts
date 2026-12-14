// К2: размеры книг киоска — на пяти экранах проверки (iPad портрет/альбом, телефон портрет/альбом, ноутбук) книга
// помещается, кнопки «‹» «›» ≥ 48 px и не заходят на книгу, полки архива — без горизонтальной прокрутки.
import { describe, expect, it } from "vitest";
import { browseShelf, CTRL, LABEL, PAGE_RATIO, readerLayout, showPageSize, showShelf, SIZES, SIZES_V3 } from "./geometry";
import { flipFrom } from "./motion";

const SCREENS = [
  [820, 1180],
  [1180, 820],
  [390, 844],
  [844, 390],
  [1440, 900],
  [1080, 810],
] as const;

describe("readerLayout — читалка архива", () => {
  it.each(SCREENS)("%i×%i: книга и кнопки помещаются и не накладываются", (w, h) => {
    const l = readerLayout(w, h);
    const width = (l.single ? 1 : 2) * l.pw;
    expect(CTRL).toBeGreaterThanOrEqual(48);
    expect(l.ph / l.pw).toBeCloseTo(1 / PAGE_RATIO, 5);
    expect(width).toBeLessThanOrEqual(w);
    if (l.ctrl === "sides") {
      // по бокам: книга + две кнопки с полями
      expect(width + 2 * (CTRL + 12)).toBeLessThanOrEqual(w);
      expect(l.bar + l.ph).toBeLessThanOrEqual(h);
    } else {
      // кнопки и строка номера страниц под ними — в экране
      expect(l.bar + l.ph + CTRL + 24 + LABEL).toBeLessThanOrEqual(h);
    }
  });

  it("телефон в портрете — по одной странице, остальное — разворотом", () => {
    expect(readerLayout(390, 844).single).toBe(true);
    for (const [w, h] of SCREENS.filter(([w]) => w !== 390)) expect(readerLayout(w, h).single).toBe(false);
  });

  it("iPad в альбоме — кнопки по бокам, в портрете — под книгой", () => {
    expect(readerLayout(1180, 820).ctrl).toBe("sides");
    expect(readerLayout(820, 1180).ctrl).toBe("below");
  });
});

describe("полки", () => {
  it.each(SCREENS)("%i×%i: ряд полки архива помещается в ширину экрана", (w, h) => {
    const s = browseShelf(w, h);
    const pad = w < 640 ? 32 : 64;
    expect(s.perRow * s.coverW + (s.perRow - 1) * s.gap).toBeLessThanOrEqual(w - pad + 0.5);
    expect(s.coverH / s.coverW).toBeCloseTo(1 / PAGE_RATIO, 5);
  });

  it("телефон — две книги в ряд, ноутбук — больше трёх", () => {
    expect(browseShelf(390, 844).perRow).toBe(2);
    expect(browseShelf(1440, 900).perRow).toBeGreaterThan(3);
  });

  it("показ: разворот оставляет поля под кнопки, полка — не меньше одной книги в ряд", () => {
    for (const [w, h] of SCREENS) {
      const { pw } = showPageSize(w, h);
      expect(2 * pw + 2 * (CTRL + 12)).toBeLessThanOrEqual(w);
      expect(showShelf(w, h).perRow).toBeGreaterThanOrEqual(1);
    }
  });
});

// Д4a (флаг design_v3): киоск v3 — кнопки 64 px; книга и кнопки всё так же помещаются и не накладываются
describe("размеры v3 (кнопки ≥ 64 px)", () => {
  it("прежние размеры по умолчанию не изменились", () => {
    expect(SIZES).toEqual({ ctrl: CTRL, tap: 48, label: LABEL });
    for (const [w, h] of SCREENS) {
      expect(readerLayout(w, h, SIZES)).toEqual(readerLayout(w, h));
      expect(showPageSize(w, h, SIZES)).toEqual(showPageSize(w, h));
    }
  });

  it.each(SCREENS)("%i×%i: читалка и показ с кнопками 64 px", (w, h) => {
    const s = SIZES_V3;
    expect(Math.min(s.ctrl, s.tap)).toBeGreaterThanOrEqual(64);
    const l = readerLayout(w, h, s);
    const width = (l.single ? 1 : 2) * l.pw;
    expect(l.bar).toBe(s.tap + 24);
    expect(width).toBeLessThanOrEqual(w);
    if (l.ctrl === "sides") {
      expect(width + 2 * (s.ctrl + 12)).toBeLessThanOrEqual(w);
      expect(l.bar + l.ph).toBeLessThanOrEqual(h);
    } else {
      expect(l.bar + l.ph + s.ctrl + 24 + s.label).toBeLessThanOrEqual(h);
    }
    const { pw } = showPageSize(w, h, s);
    expect(2 * pw + 2 * (s.ctrl + 12)).toBeLessThanOrEqual(w);
  });

  it("iPad: раскладка та же, что с прежними кнопками", () => {
    expect(readerLayout(1180, 820, SIZES_V3).ctrl).toBe("sides");
    expect(readerLayout(820, 1180, SIZES_V3).ctrl).toBe("below");
    expect(readerLayout(390, 844, SIZES_V3).single).toBe(true);
  });
});

describe("flipFrom — раскрытие от обложки на полке", () => {
  it("масштаб — от высоты обложки (≤ 1), обложка разворота встаёт на место обложки полки", () => {
    const box = { left: 100, top: 80, width: 1000, height: 700 };
    const from = { left: 40, top: 300, width: 140, height: 200 };
    const t = flipFrom(from, box, 500, 500);
    const m = /translate\((-?[\d.]+)px, (-?[\d.]+)px\) scale\(([\d.]+)\)/.exec(t)!;
    const [tx, ty, s] = [Number(m[1]), Number(m[2]), Number(m[3])];
    expect(s).toBeCloseTo(200 / 700, 3);
    expect(s).toBeLessThanOrEqual(1);
    // левый верхний угол обложки разворота (box.left + 500, box.top) после transform (origin 0 0) — на месте from
    expect(box.left + tx + s * 500).toBeCloseTo(from.left, 0);
    expect(box.top + ty).toBeCloseTo(from.top, 0);
  });
});
