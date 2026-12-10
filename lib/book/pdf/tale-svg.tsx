// Картинка сказки в SVG → элементы react-pdf (#466). react-pdf встраивает только PNG / JPEG, а SVG у нас — свои:
// запасной набор (fixtures/sample/tale-art.ts, художник недоступен) и заглушка mock. Разбираем простые фигуры
// (rect, circle, ellipse, path, line, polygon, polyline, g); фильтры «акварели», defs и текст пропускаем — без них картинка
// чуть строже, но та же. Чужой / сложный SVG не ломает PDF: не разобрали — вернётся null (место под картинку останется
// бумажным).
import { createElement, type ReactElement } from "react";
import { Circle, Ellipse, G, Line, Path, Polygon, Polyline, Rect, Svg } from "@react-pdf/renderer";

interface Node {
  tag: string;
  attrs: Record<string, string>;
  children: Node[];
}

const SHAPES = { rect: Rect, circle: Circle, ellipse: Ellipse, path: Path, line: Line, polygon: Polygon, polyline: Polyline, g: G } as const;
const SKIP_ATTR = new Set(["filter", "xmlns", "class", "style", "id", "mask", "clip-path"]);

function parse(svg: string): Node | null {
  const root: Node = { tag: "#root", attrs: {}, children: [] };
  const stack: Node[] = [root];
  const re = /<(\/)?([a-zA-Z][\w:-]*)([^>]*?)(\/)?>|<!--[\s\S]*?-->|<\?[\s\S]*?\?>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(svg))) {
    if (!m[2]) continue; // комментарий / пролог
    const [, close, tag, rawAttrs = "", self] = m;
    if (close) {
      if (stack.length > 1 && stack.at(-1)!.tag === tag) stack.pop();
      continue;
    }
    const attrs: Record<string, string> = {};
    for (const a of rawAttrs.matchAll(/([\w:-]+)\s*=\s*"([^"]*)"/g)) attrs[a[1]!] = a[2]!;
    const node: Node = { tag: tag!, attrs, children: [] };
    stack.at(-1)!.children.push(node);
    if (!self) stack.push(node);
  }
  return root.children.find((n) => n.tag === "svg") ?? null;
}

const camel = (k: string) => k.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());

function props(attrs: Record<string, string>, box: { w: number; h: number }): Record<string, string | number> {
  const out: Record<string, string | number> = {};
  for (const [k, v] of Object.entries(attrs)) {
    if (SKIP_ATTR.has(k) || k.startsWith("xmlns") || v.startsWith("url(")) continue;
    if (/%$/.test(v) && ["width", "x", "cx", "rx", "x1", "x2"].includes(k)) out[camel(k)] = (parseFloat(v) / 100) * box.w;
    else if (/%$/.test(v) && ["height", "y", "cy", "ry", "y1", "y2"].includes(k)) out[camel(k)] = (parseFloat(v) / 100) * box.h;
    else out[camel(k)] = /^-?\d+(\.\d+)?$/.test(v) ? Number(v) : v;
  }
  return out;
}

function toElements(nodes: Node[], box: { w: number; h: number }, key = "n"): ReactElement[] {
  const out: ReactElement[] = [];
  nodes.forEach((n, i) => {
    const C = SHAPES[n.tag as keyof typeof SHAPES];
    if (!C) return; // defs, filter, text, feTurbulence…
    out.push(createElement(C as never, { key: `${key}${i}`, ...props(n.attrs, box) }, ...toElements(n.children, box, `${key}${i}-`)));
  });
  return out;
}

/** SVG-строка → <Svg> react-pdf размером size × size (картинки сказки квадратные). Не разобрали — null. */
export function svgToPdf(svg: string, size: number): ReactElement | null {
  try {
    const root = parse(svg);
    if (!root) return null;
    const vb = (root.attrs.viewBox ?? "").split(/[\s,]+/).map(Number);
    const w = vb.length === 4 && vb[2] ? vb[2] : Number(root.attrs.width) || 1024;
    const h = vb.length === 4 && vb[3] ? vb[3] : Number(root.attrs.height) || 1024;
    const kids = toElements(root.children, { w, h });
    if (!kids.length) return null;
    return createElement(Svg, { viewBox: `0 0 ${w} ${h}`, width: size, height: (size * h) / w }, ...kids);
  } catch {
    return null;
  }
}

/**
 * #475: SVG на всю страницу w × h с обрезкой по краям (как object-fit: cover) — портретные картинки запасного набора и
 * заглушки. Возвращает картинку и её сдвиг: вызывающий кладёт её в рамку страницы с overflow: hidden. Не разобрали — null.
 */
export function svgCover(svg: string, w: number, h: number): { element: ReactElement; left: number; top: number } | null {
  try {
    const root = parse(svg);
    if (!root) return null;
    const vb = (root.attrs.viewBox ?? "").split(/[\s,]+/).map(Number);
    const sw = vb.length === 4 && vb[2] ? vb[2] : Number(root.attrs.width) || 1024;
    const sh = vb.length === 4 && vb[3] ? vb[3] : Number(root.attrs.height) || 1024;
    const kids = toElements(root.children, { w: sw, h: sh });
    if (!kids.length) return null;
    const scale = Math.max(w / sw, h / sh);
    const width = sw * scale;
    const height = sh * scale;
    return { element: createElement(Svg, { viewBox: `0 0 ${sw} ${sh}`, width, height }, ...kids), left: (w - width) / 2, top: (h - height) / 2 };
  } catch {
    return null;
  }
}
