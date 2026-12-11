// К1 «Показ 2.0»: главу — в развороты. Левая страница по-русски, правая — на втором языке книги (та же доля текста),
// книга без второго языка — обе страницы по-русски. Чистые функции — show2.test.ts.

import type { ShowBookChapter } from "./types";

/** Символов русского текста на странице: шрифт страницы — от её высоты (ShowV2), поэтому бюджет от экрана не зависит. */
export const PAGE_CHARS = 720;
/** На первой странице главы — ещё раздел, название и эпиграф */
export const FIRST_PAGE_CHARS = 450;
/** Больше трёх разворотов за 30–45 с не прочитать: дальше — «продолжение в книге семьи» */
export const MAX_SPREADS = 3;

export interface Page {
  /** первая страница главы — с заголовком */
  head: boolean;
  text: string;
  /** на этой странице текст обрывается — дальше в книге */
  more: boolean;
}

export interface Spread {
  left: Page & { lang: "ru" };
  right: Page & { lang: "ru" | "second" };
}

const paragraphs = (s: string) =>
  s
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

interface Piece {
  text: string;
  /** номер абзаца: куски одного абзаца склеиваются пробелом, разных — пустой строкой */
  para: number;
}

/** Режет абзацы на куски не длиннее n — по предложениям, а длинное предложение — по словам. */
function pieces(text: string, n: number): Piece[] {
  const out: Piece[] = [];
  paragraphs(text).forEach((p, para) => {
    if (p.length <= n) {
      out.push({ text: p, para });
      return;
    }
    let cur = "";
    for (const sent of p.split(/(?<=[.!?…。])\s+/)) {
      const words = sent.length <= n ? [sent] : sent.split(/\s+/);
      for (const w of words) {
        if (cur && cur.length + 1 + w.length > n) {
          out.push({ text: cur, para });
          cur = "";
        }
        cur = cur ? `${cur} ${w}` : w;
      }
    }
    if (cur) out.push({ text: cur, para });
  });
  return out;
}

const join = (list: readonly Piece[]) => list.map((p, i) => (i === 0 ? "" : p.para === list[i - 1]!.para ? " " : "\n\n") + p.text).join("");

/** Русский текст главы → страницы по бюджету символов (первая — короче). */
export function paginate(text: string, first = FIRST_PAGE_CHARS, rest = PAGE_CHARS): string[] {
  const pages: string[] = [];
  let cur: Piece[] = [];
  let len = 0;
  const budget = () => (pages.length === 0 ? first : rest);
  for (const piece of pieces(text, Math.min(first, rest))) {
    if (cur.length && len + piece.text.length > budget()) {
      pages.push(join(cur));
      cur = [];
      len = 0;
    }
    cur.push(piece);
    len += piece.text.length + 2;
  }
  if (cur.length) pages.push(join(cur));
  return pages.length ? pages : [""];
}

/** Второй язык → столько же страниц, сколько у русского, в той же доле текста (границы — по кускам). */
export function splitLike(text: string, count: number): string[] {
  if (count <= 1) return [text.trim()];
  const total = text.length;
  const all = pieces(text, Math.max(80, Math.ceil(total / (count * 3))));
  const out: Piece[][] = Array.from({ length: count }, () => []);
  let pos = 0;
  for (const piece of all) {
    const mid = pos + piece.text.length / 2;
    const i = Math.min(count - 1, Math.floor((mid / Math.max(1, total)) * count));
    out[i]!.push(piece);
    pos += piece.text.length + 2;
  }
  return out.map(join);
}

/** Глава → развороты (не больше MAX_SPREADS). */
export function spreads(ch: ShowBookChapter, max = MAX_SPREADS): Spread[] {
  const second = ch.second?.trim() || null;
  if (second) {
    const ru = paginate(ch.ru);
    const shown = ru.slice(0, max);
    const more = ru.length > max;
    // второй язык делим на столько же страниц, сколько у всей главы, и берём те же
    const ko = splitLike(second, ru.length).slice(0, max);
    return shown.map((text, i) => ({
      left: { lang: "ru", head: i === 0, text, more: more && i === shown.length - 1 },
      right: { lang: "second", head: i === 0, text: ko[i] ?? "", more: more && i === shown.length - 1 },
    }));
  }
  // без второго языка: страницы по-русски парами
  const ru = paginate(ch.ru);
  const shown = ru.slice(0, max * 2);
  const more = ru.length > max * 2;
  const out: Spread[] = [];
  for (let i = 0; i < shown.length; i += 2) {
    const last = i + 2 >= shown.length;
    out.push({
      left: { lang: "ru", head: i === 0, text: shown[i]!, more: more && last && !shown[i + 1] },
      right: { lang: "ru", head: false, text: shown[i + 1] ?? "", more: more && last },
    });
  }
  return out;
}

/** 30–45 с на главу: один разворот — 30 с, два — 38 с, три — 45 с. */
export function chapterMs(count: number): number {
  return Math.min(45_000, Math.max(30_000, 22_500 + 7_500 * Math.max(1, count)));
}

/** Следующая книга: по кругу из перемешанного порядка, не та же, что только что. */
export function nextIndex(order: readonly number[], pos: number, last: number | null): { index: number; pos: number } {
  if (order.length === 0) return { index: -1, pos };
  let p = pos % order.length;
  if (order.length > 1 && order[p] === last) p = (p + 1) % order.length;
  return { index: order[p]!, pos: p + 1 };
}

/** Перемешать 0…n-1 (Фишер — Йетс); rnd — для тестов. */
export function shuffled(n: number, rnd: () => number = Math.random): number[] {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

// ——— К2: страницы с номерами — общие у «Показа 2.0» и читалки архива (components/kiosk/books) ———

/** Страница книги: текст, глава (для заголовка), номер страницы. */
export interface PageData {
  page: Page & { lang: "ru" | "second" };
  ch: ShowBookChapter;
  num: number;
}

/** Единица листания: разворот (l | r) или одна страница (телефон в портрете — только l). */
export interface Unit {
  l: PageData;
  r?: PageData;
  /** номер главы в книге */
  chapter: number;
}

/** Читалка листает книгу целиком: ограничение «3 разворота» — только у показа (там 30–45 с на главу). */
export const READER_MAX_SPREADS = 40;

/** «Показ 2.0»: одна глава — развороты с номерами страниц от 1. */
export function chapterUnits(ch: ShowBookChapter, chapter = 0, max = MAX_SPREADS): Unit[] {
  return spreads(ch, max).map((s, i) => ({ l: { page: s.left, ch, num: 2 * i + 1 }, r: { page: s.right, ch, num: 2 * i + 2 }, chapter }));
}

/**
 * Читалка архива: все главы книги подряд. single — по одной странице (RU, затем второй язык той же доли текста);
 * пустая правая страница книги только на русском в этом режиме пропускается. Номера страниц — сквозные.
 */
export function bookUnits(chapters: readonly ShowBookChapter[], single: boolean, max = READER_MAX_SPREADS): Unit[] {
  const out: Unit[] = [];
  let num = 0;
  chapters.forEach((ch, chapter) => {
    for (const s of spreads(ch, max)) {
      if (!single) {
        out.push({ l: { page: s.left, ch, num: ++num }, r: { page: s.right, ch, num: ++num }, chapter });
        continue;
      }
      out.push({ l: { page: s.left, ch, num: ++num }, chapter });
      if (s.right.text.trim() || s.right.head) out.push({ l: { page: s.right, ch, num: ++num }, chapter });
    }
  });
  return out;
}
