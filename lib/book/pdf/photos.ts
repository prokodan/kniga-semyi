// Ф3 (#2170, флаг book_photos_v1, docs/v3/PRINT.md §9): фото в начале главы PDF — чистый модуль для экранной и печатной книги. Фото целиком, в
// своих пропорциях, без обрезки: лицо не срежется. Описание — слова семьи, рядом со снимком и на той же странице. Здесь — вход книги, место фото
// среди глав и размер на странице; файлы читает load (./photos-load.ts), рисует ./photo-view.tsx.
import type { LifeBlock } from "@/lib/types";
import { partPrefix } from "../narrators";
import type { AnyChapter } from "./any";
import type { BookUnit, NarratorBody, NarratorPart } from "./model";
import { PAGE } from "./theme";

/** Место фото: глава (раздел карты жизни, у главы из нескольких разделов — её «голова») или раздел «Полной» */
export type PhotoPlace = LifeBlock | "kin" | "voices";

/** Фото главы во входе книги. Всё, кроме load, входит в хэш состава: сменили фото, описание или перевод — PDF другой. */
export interface BookPhotoInput {
  at: PhotoPlace;
  sha256: string;
  /** Точек в файле для печати (снимок уже повёрнут как надо) */
  width: number;
  height: number;
  /** Описание на основном языке книги, следом — на втором, если оно другое; без описания — пусто */
  captions: readonly string[];
  /** Рассказчик снимка: в книге нескольких рассказчиков фото идёт в его главу */
  teller?: string;
  /** Файл: screen — для чтения с экрана, print — для печати. null — фото уже убрали */
  load: (size: "screen" | "print") => Promise<Uint8Array | null>;
  /** Печатный файл (./print/input.ts) берёт оригиналы; не задано — экранные */
  size?: "print";
}

/** Фото, готовое к вёрстке. */
export interface PagePhoto {
  src: Buffer;
  width: number;
  height: number;
  captions: readonly string[];
}

/** Фото по страницам: ключ страницы главы (как в оглавлении), «kin» — «Внуки спрашивают», «voices» — «Голоса семьи» */
export type PhotoPages = ReadonlyMap<string, PagePhoto>;

// ---------------- место среди глав ----------------

interface Spot {
  key: string;
  block: string | null | undefined;
  teller?: string;
}

const spotOf = (u: BookUnit, teller?: string): Spot => (u.kind === "section" ? { key: u.section.key, block: u.section.block, teller } : { key: u.chapter.id, block: u.chapter.block, teller });

/** Главы книги по порядку страниц; у книги нескольких рассказчиков — с рассказчиком части. */
export function bookSpots(book: Pick<NarratorBody, "units" | "legacy"> & { parts?: readonly NarratorPart[] }, first?: string): Spot[] {
  const of = (b: Pick<NarratorBody, "units" | "legacy">, teller?: string): Spot[] => [
    ...b.units.map((u) => spotOf(u, teller)),
    ...(b.legacy.section ? [spotOf({ kind: "section", section: b.legacy.section }, teller)] : []),
    ...b.legacy.chapters.map((chapter) => spotOf({ kind: "story", chapter }, teller)),
  ];
  return [...of(book, first), ...(book.parts ?? []).flatMap((p) => of(p, p.id))];
}

/** То же у книги на любом языке (./any.ts): у глав второго и следующих рассказчиков ключ — с приставкой части. */
export function anySpots(chapters: readonly Pick<AnyChapter, "key" | "block">[], tellers: readonly { id: string }[] = []): Spot[] {
  const parts = tellers.slice(1).map((n, i) => ({ id: n.id, prefix: partPrefix(i + 1, n.id) }));
  return chapters.map((c) => ({ key: c.key, block: c.block, teller: parts.find((p) => c.key.startsWith(p.prefix))?.id ?? tellers[0]?.id }));
}

/**
 * Ключ страницы каждого фото. На главу — одно, у первой её страницы: раздел напечатан несколькими историями — фото у первой из них. Главы в
 * книге пока нет — фото не печатается (на сайте оно остаётся).
 */
export function placePhotos(photos: readonly BookPhotoInput[], spots: readonly Spot[]): Map<string, BookPhotoInput> {
  const out = new Map<string, BookPhotoInput>();
  for (const p of photos) {
    const same = spots.filter((s) => s.block === p.at);
    const key = p.at === "kin" || p.at === "voices" ? p.at : ((p.teller && same.find((s) => s.teller === p.teller)) || same[0])?.key;
    if (key && !out.has(key)) out.set(key, p);
  }
  return out;
}

/**
 * Файлы фото. Не прочитался и со второго раза — исключение: сборка повторится, а книга без снимка не останется под хэшем, в котором он есть.
 * Фото успели убрать: экранная книга выходит без него, печатная — нет (в ней уже посчитаны страницы и цена).
 */
export async function loadPhotos(placed: ReadonlyMap<string, BookPhotoInput>): Promise<Map<string, PagePhoto>> {
  const list = await Promise.all(
    [...placed].map(async ([key, p]) => {
      const size = p.size ?? "screen";
      const bytes = await p.load(size).catch(() => p.load(size));
      if (!bytes && size === "print") throw new Error("фото главы убрали, пока собиралась книга");
      return bytes ? ([key, { src: Buffer.from(bytes), width: p.width, height: p.height, captions: p.captions }] as const) : null;
    }),
  );
  return new Map(list.filter((x) => x !== null));
}

// ---------------- размер на странице ----------------

/** Ширина текста A5: на A4 фото того же размера */
export const PHOTO_COLUMN = 419.53 - PAGE.side * 2;
/** Высота текста страницы A5 с запасом на оценку строк */
const PAGE_ROOM = 595.28 - PAGE.top - PAGE.bottom - 6;
const MAX_H = 260;
const MIN_H = 108;
/** Крупнее, чем позволяют точки снимка (200 на дюйм), не печатаем: старая маленькая карточка выйдет меньше, но чёткой */
const GOOD_DPI = 200;
/** Мельче 5 см по длинной стороне лица не разглядеть: дальше не уменьшаем, о нехватке точек семью предупреждает печать (< 150 на дюйм) */
const MIN_LONG = 144;
/** Описание сбоку от вертикального снимка: зазор и самая узкая колонка */
export const PHOTO_GAP = 14;
const MIN_SIDE = 112;
/** Между снимком и описанием под ним */
export const CAPTION_GAP = 6;

const KR = /[\p{Script=Hangul}\p{Script=Han}]/u;
export const isKorean = (text: string): boolean => KR.test(text);

/** Строка описания: первая — курсивом книги, вторая (другой язык) — мельче; хангыль — своим шрифтом. Мельче 10 pt не печатаем. */
export function captionType(text: string, second: boolean): { size: number; leading: number } {
  if (isKorean(text)) return { size: 10, leading: 1.6 };
  return second ? { size: 11, leading: 1.35 } : { size: 12.5, leading: 1.35 };
}

/** Ширина знака в долях кегля — с небольшим запасом: строка Cormorant на шести языках в среднем 0,40–0,42, хангыль с пробелами — 0,75 */
const em = (c: string): number => (KR.test(c) ? 0.96 : /\p{Lu}/u.test(c) ? 0.72 : /[\s\p{P}]/u.test(c) ? 0.3 : 0.47);
const widthOf = (text: string, size: number): number => [...text].reduce((n, c) => n + em(c) * size, 0);

/** Сколько строк займёт текст: перенос по словам, как в книге */
export function linesOf(text: string, size: number, width: number): number {
  let lines = 1;
  let x = 0;
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const w = widthOf(word, size);
    if (x > 0 && x + em(" ") * size + w > width) {
      lines++;
      x = w;
    } else x += (x > 0 ? em(" ") * size : 0) + w;
  }
  return lines;
}

/** Высота строк заголовка и подписей над фото (и цитаты под ним) */
export const textHeight = (text: string | null | undefined, size: number, leading: number, width = PHOTO_COLUMN): number => (text ? linesOf(text, size, width) * size * leading : 0);

/** Место под фото для цитаты или вопроса, с которых начинается глава: size и leading — их вид, 12 — полоса слева, 14 — отступ */
export const quoteRoom = (text: string | null | undefined, size: number, leading: number): number => (text ? textHeight(text, size, leading, PHOTO_COLUMN - 12) + 14 : 0);
/** Строка с QR под цитатой родных, с отступом */
export const QR_ROW = 62;
/** Ради места под цитату снимок не уменьшаем сильнее, чем до этой доли: дальше цитата уходит на следующую страницу */
const KEEP = 0.7;

const captionsHeight = (captions: readonly string[], width: number): number =>
  captions.reduce((h, c, i) => {
    const t = captionType(c, i > 0);
    return h + textHeight(c, t.size, t.leading, width) + (i ? 3 : 0);
  }, 0);

export interface PhotoBox {
  /** Описание сбоку (вертикальный снимок) или под фото */
  side: boolean;
  width: number;
  height: number;
  /** Ширина описания */
  caption: number;
}

/**
 * Размер фото на странице. head — высота всего, что уже стоит над ним (номер, заголовок): фото с описанием должно поместиться под ними, иначе
 * оно уехало бы от заголовка главы. next — высота того, что хорошо бы оставить под ним (цитата с QR,
 * просто цитата): берём первое, ради чего снимок почти не уменьшится. Длинное описание уменьшает снимок, но никогда не режет его.
 */
export function photoBox(p: Pick<PagePhoto, "width" | "height" | "captions">, head = 0, next: readonly number[] = []): PhotoBox {
  const alone = fitBox(p, head) ?? boxAt(p, MIN_H, false)!;
  for (const n of next) {
    const box = n > 0 ? fitBox(p, head + n) : null;
    if (box && box.height >= alone.height * KEEP) return box;
  }
  return alone;
}

/** Размер, при котором снимок не выше max; null — длинное слово описания не влезает в колонку сбоку */
function boxAt(p: Pick<PagePhoto, "width" | "height" | "captions">, max: number, side: boolean): (PhotoBox & { total: number }) | null {
  const long = Math.max(MIN_LONG, (Math.max(p.width, p.height) / GOOD_DPI) * 72);
  const wide = side ? PHOTO_COLUMN - PHOTO_GAP - MIN_SIDE : PHOTO_COLUMN;
  const k = Math.min(max / p.height, wide / p.width, long / Math.max(p.width, p.height));
  const [width, height] = [p.width * k, p.height * k];
  const caption = side ? PHOTO_COLUMN - PHOTO_GAP - width : PHOTO_COLUMN;
  if (side && p.captions.some((c, i) => c.split(/\s+/).some((w) => widthOf(w, captionType(c, i > 0).size) > caption))) return null;
  const words = captionsHeight(p.captions, caption);
  return { side, width, height, caption, total: side ? Math.max(height, words) : height + (words ? CAPTION_GAP + words : 0) };
}

/** Самый крупный снимок с описанием, который помещается под head; null — не помещается и самый мелкий */
function fitBox(p: Pick<PagePhoto, "width" | "height" | "captions">, head: number): PhotoBox | null {
  const fit = (side: boolean) => {
    for (let h = MAX_H; h >= MIN_H; h -= 4) {
      const box = boxAt(p, h, side);
      if (box && box.total <= PAGE_ROOM - head) return box;
    }
    return null;
  };
  const below = fit(false);
  // сбоку — только вертикальному с описанием: горизонтальный рядом с колонкой текста стал бы марки размером
  const side = p.captions.length && p.width < p.height ? fit(true) : null;
  return side && (!below || side.height >= below.height * 0.9) ? side : below;
}
