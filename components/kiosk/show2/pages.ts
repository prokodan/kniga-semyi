// К1 «Показ 2.0»: главу — в развороты. Левая страница по-русски, правая — на втором языке книги (та же доля текста),
// книга без второго языка — обе страницы по-русски. Чистые функции — show2.test.ts.

import type { ShowBookChapter } from "./types";

/**
 * К2: страница — в СТРОКАХ основного текста, а не в символах. Текстовая область, кегль и интерлиньяж страницы заданы от
 * её размера (Book.tsx: cqw/cqh), а шрифт свой (Noto Serif / Noto Serif KR, @fontsource) — поэтому строка вмещает одно и то
 * же число em, а страница — одно и то же число строк на iPhone, iPad и ноутбуке: одна разбивка на все экраны.
 * Перенос считаем по ширинам букв этого шрифта (замер в браузере, em), как браузер: по словам, корейский — по слогам.
 *   RU/KZ: строка 20,8 em (берём 20,4 — запас на округления), в области 23,5 строки; берём 22 — ниже затухание (5 %).
 *   Замер на 48 страницах: оценка строк совпадает с браузером или больше на одну (не меньше) — текст не обрезается.
 *   KR:    строка 22,4 em (берём 22), 25,3 строки; берём 24.
 */
export const PAGE_LINES = 22;
const LINE_EM = 20.4;
const KO = { lines: 24, em: 22 };
/** Больше трёх разворотов за 30–45 с не прочитать: дальше — «продолжение в книге семьи» */
export const MAX_SPREADS = 3;
/** Прежние константы (символы) — для совместимости: примерно столько знаков на странице */
export const PAGE_CHARS = PAGE_LINES * 33;
export const FIRST_PAGE_CHARS = (PAGE_LINES - 5) * 33;

/** Ширины букв Noto Serif, em (замер canvas.measureText, 100 px). */
const WIDTHS: ReadonlyArray<readonly [string, number]> = [
  ["'", 0.22],
  [".,", 0.25],
  [" ", 0.26],
  [";:", 0.29],
  ["j", 0.30],
  ["l-", 0.31],
  ["i", 0.32],
  ["!", 0.33],
  ["і", 0.34],
  ["t()", 0.35],
  ["J", 0.36],
  ["fIІ", 0.37],
  ["\"ғ", 0.41],
  ["ә", 0.44],
  ["s", 0.45],
  ["гзr?", 0.47],
  ["сэcқ", 0.49],
  ["–өүһ", 0.50],
  ["z«»", 0.51],
  ["еётe", 0.53],
  ["ьgSң", 0.54],
  ["в", 0.55],
  ["0123456789Гay", 0.56],
  ["ауя", 0.57],
  ["бохkovxұҒ", 0.58],
  ["кЗFZ", 0.59],
  ["P", 0.60],
  ["лРСbdpqCT", 0.61],
  ["дъТЬELYҰ", 0.62],
  ["чБЕЁЭhu", 0.63],
  ["рn", 0.64],
  ["ВУBҺ", 0.65],
  ["пцХЯRX", 0.66],
  ["ийнVҚ", 0.67],
  ["АКAK", 0.70],
  ["G", 0.71],
  ["фЪUӘҢӨҮ", 0.72],
  ["ЛD", 0.73],
  ["ДОOQ", 0.74],
  ["ЧN", 0.76],
  ["ПЦH", 0.79],
  ["жН", 0.80],
  ["ИЙ", 0.81],
  ["мы", 0.82],
  ["ю", 0.83],
  ["Фw…", 0.86],
  ["%", 0.90],
  ["Ы", 0.91],
  ["шщmM", 0.94],
  ["М", 0.95],
  ["Ж", 0.98],
  ["—", 1.00],
  ["Ю", 1.02],
  ["№", 1.03],
  ["W", 1.05],
  ["ШЩ", 1.07]
];
const W = new Map<string, number>();
for (const [chars, v] of WIDTHS) for (const ch of chars) W.set(ch, v);
const hangulRe = /[\uac00-\ud7af\u3130-\u318f]/;
const hangul = (s: string) => hangulRe.test(s);
/** Ширина знака, em: корейский слог ≈ 0,96 em (Noto Serif KR), неизвестный — как средняя буква. */
const em = (ch: string) => W.get(ch) ?? (hangulRe.test(ch) ? 0.97 : ch === " " ? 0.26 : 0.62);
const width = (s: string) => [...s].reduce((a, ch) => a + em(ch), 0);

/** Строки абзаца при переносе в строку шириной line em: по словам (как браузер); корейский — и между слогами. */
export function wrap(p: string, line = LINE_EM, byChar = false): string[] {
  const text = p.replace(/\s+/g, " ").trim();
  if (!text) return [];
  const out: string[] = [];
  let cur = "";
  let cw = 0;
  const units = byChar ? [...text] : text.split(" ");
  for (const u of units) {
    const sep = byChar || !cur ? "" : " ";
    const uw = width(u) + (sep ? em(" ") : 0);
    if (cur && cw + uw > line) {
      out.push(cur.trimEnd());
      cur = byChar ? u.trimStart() : u;
      cw = width(cur);
      // слово длиннее строки — режем по знакам
      while (!byChar && cw > line) {
        let i = 0;
        let acc = 0;
        for (const ch of cur) {
          if (acc + em(ch) > line) break;
          acc += em(ch);
          i += ch.length;
        }
        out.push(cur.slice(0, Math.max(1, i)));
        cur = cur.slice(Math.max(1, i));
        cw = width(cur);
      }
      continue;
    }
    cur += sep + u;
    cw += uw;
  }
  if (cur.trim()) out.push(cur.trimEnd());
  return out;
}

/** Сколько строк основного текста займёт шапка первой страницы главы: раздел, название (крупнее), эпиграф, отступ. */
export function headLines(title: string | null | undefined, quote: string | null | undefined, line = LINE_EM, byChar = false): number {
  // в em основного текста: раздел 2.4cqh × 1.5, название 4.4cqh × 1.15 (кегль ×1.6), эпиграф 2.7cqh × 1.4 (кегль ×0.98,
  // отступ слева), промежутки 1.2cqh и отступ снизу 3cqh; строка основного текста — 1.55 em
  const t = Math.max(1, wrap(title ?? "", line / 1.6, byChar).length);
  const q = quote ? wrap(`«${quote}»`, (line - 0.9) / 0.98, byChar).length : 0;
  const emH = 1.31 + 0.44 + t * 1.84 + (q ? 0.44 + q * 1.375 : 0) + 1.09;
  return Math.ceil(emH / 1.55 + 0.3);
}

/** Сколько строк займёт текст страницы (абзацы через пустую строку). */
export function linesOf(text: string, line = LINE_EM, byChar = false): number {
  const ps = paragraphs(text);
  return ps.reduce((n, p, i) => n + wrap(p, line, byChar).length + (i ? 1 : 0), 0);
}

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

/**
 * Текст главы → страницы по строкам: первая страница — без строк шапки. Абзац, который не влез, продолжается на следующей
 * странице (как в книге), а не уезжает туда целиком; одна строка абзаца не остаётся одна внизу страницы и не переносится
 * одна наверх следующей. Между абзацами — пустая строка (её нет в начале страницы).
 */
export function paginate(text: string, first = PAGE_LINES - 5, rest = PAGE_LINES, line = LINE_EM): string[] {
  const pages: string[] = [];
  let frags: string[] = [];
  let room = Math.max(3, first);
  const turn = () => {
    pages.push(frags.join("\n\n"));
    frags = [];
    room = Math.max(3, rest);
  };
  for (const p of paragraphs(text)) {
    const lines = wrap(p, line);
    let i = 0;
    while (i < lines.length) {
      const gap = frags.length && i === 0 ? 1 : 0;
      const free = room - gap;
      const left = lines.length - i;
      if (left <= free) {
        frags.push(lines.slice(i).join(" "));
        room = free - left;
        break;
      }
      // не влезает: делим абзац, но не оставляем одну строку внизу и не переносим одну наверх
      let take = Math.min(free, left - 2);
      if (left <= 3 || take < 2) {
        if (!frags.length) take = Math.max(1, free); // пустая страница — кладём сколько влезет
        else {
          turn();
          continue;
        }
      }
      frags.push(lines.slice(i, i + take).join(" "));
      i += take;
      turn();
    }
  }
  if (frags.length) pages.push(frags.join("\n\n"));
  return pages.length ? pages : [""];
}

/**
 * Второй язык → столько же страниц, сколько у русского, в той же доле текста. weights — длины русских страниц: первая
 * короче (шапка), последняя часто неполная — делить поровну значит рассинхронить RU и KR. Границы — по предложениям.
 */
export function splitLike(text: string, count: number, weights?: readonly number[]): string[] {
  if (count <= 1) return [text.trim()];
  const w = weights && weights.length === count ? weights.map((x) => Math.max(1, x)) : Array.from({ length: count }, () => 1);
  const sum = w.reduce((a, b) => a + b, 0);
  const edges: number[] = [];
  w.reduce((acc, x) => (edges.push((acc + x) / sum), acc + x), 0);
  const total = text.length;
  const all = pieces(text, 80);
  const out: Piece[][] = Array.from({ length: count }, () => []);
  let pos = 0;
  for (const piece of all) {
    const mid = (pos + piece.text.length / 2) / Math.max(1, total);
    let i = edges.findIndex((e) => mid < e);
    if (i < 0) i = count - 1;
    out[i]!.push(piece);
    pos += piece.text.length + 2;
  }
  return out.map(join);
}

/** Глава → развороты (не больше MAX_SPREADS). */
export function spreads(ch: ShowBookChapter, max = MAX_SPREADS): Spread[] {
  const second = ch.second?.trim() || null;
  if (second) {
    // второй язык делим на столько же страниц, сколько у всей главы (та же доля текста). Если его страница не влезает
    // (казахский длиннее русского, длинный перевод) — русские страницы короче на строку, пока второй язык не поместится.
    const ko2 = hangul(second);
    const m = ko2 ? KO : { lines: PAGE_LINES, em: LINE_EM };
    const head1 = headLines(ch.title, ch.quote);
    const head2 = headLines(ch.title2 ?? ch.title, ch.quote2, m.em, ko2);
    let ru: string[] = [];
    let all: string[] = [];
    for (let less = 0; less <= 8; less++) {
      ru = paginate(ch.ru, PAGE_LINES - head1 - less, PAGE_LINES - less);
      all = splitLike(second, ru.length, ru.map((t) => t.length));
      if (all.every((t, i) => linesOf(t, m.em, ko2) <= m.lines - (i === 0 ? head2 : 0))) break;
    }
    const shown = ru.slice(0, max);
    const more = ru.length > max;
    const ko = all.slice(0, max);
    return shown.map((text, i) => ({
      left: { lang: "ru", head: i === 0, text, more: more && i === shown.length - 1 },
      right: { lang: "second", head: i === 0, text: ko[i] ?? "", more: more && i === shown.length - 1 },
    }));
  }
  // без второго языка: страницы по-русски парами
  const ru = paginate(ch.ru, PAGE_LINES - headLines(ch.title, ch.quote), PAGE_LINES);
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
