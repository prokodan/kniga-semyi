// ТР1 (#1528): шрифты книги и сказок печатают турецкие буквы. До ТР1 подмножества PDF-шрифтов не включали латиницу-расширенную A —
// ğ ı İ ş выходили пустыми местами. Noto Serif книги не пересобран (RU + KR байт в байт, #340): буквы — в запасном файле. Сайт (Inter v3 / Cormorant v3, woff2) покрывал их и раньше: unicode-range U+0000-017F.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
const TURKISH = "ÇĞİÖŞÜçğıöşü";
/** Начертание — файлы, которые вместе печатают текст (Noto Serif книги + запасной NotoSerifLatinExtA, lib/book/pdf/fonts.ts). */
const FONTS: string[][] = [
  ...["Regular", "Bold", "Italic"].map((w) => [`public/fonts/NotoSerif-${w}.ttf`, `public/fonts/NotoSerifLatinExtA-${w}.ttf`]),
  ["public/fonts/v3/CormorantGaramond-500.ttf"],
  ["public/fonts/v3/pdf/CormorantGaramond-SemiBold.ttf"],
  ["public/fonts/v3/pdf/CormorantGaramond-Bold.ttf"],
  ["public/fonts/v3/pdf/CormorantGaramond-MediumItalic.ttf"],
  ["public/fonts/tale/Kurale-Regular.ttf"],
  ["public/fonts/tale/Pangolin-Regular.ttf"],
];

/** Символы из таблицы cmap TTF (форматы 4 и 12) — без зависимостей. */
function cmapOf(buf: Buffer): Set<number> {
  const out = new Set<number>();
  const n = buf.readUInt16BE(4);
  let cmap = -1;
  for (let i = 0; i < n; i++) if (buf.toString("latin1", 12 + i * 16, 16 + i * 16) === "cmap") cmap = buf.readUInt32BE(12 + i * 16 + 8);
  if (cmap < 0) return out;
  const subs = buf.readUInt16BE(cmap + 2);
  for (let i = 0; i < subs; i++) {
    const off = cmap + buf.readUInt32BE(cmap + 4 + i * 8 + 4);
    const fmt = buf.readUInt16BE(off);
    if (fmt === 4) {
      const segX2 = buf.readUInt16BE(off + 6);
      const ends = off + 14, starts = ends + segX2 + 2, deltas = starts + segX2, ranges = deltas + segX2;
      for (let s = 0; s < segX2 / 2; s++) {
        const end = buf.readUInt16BE(ends + s * 2), start = buf.readUInt16BE(starts + s * 2);
        const delta = buf.readInt16BE(deltas + s * 2), ro = buf.readUInt16BE(ranges + s * 2);
        for (let c = start; c <= end && c !== 0xffff; c++) {
          const g = ro === 0 ? (c + delta) & 0xffff : buf.readUInt16BE(ranges + s * 2 + ro + (c - start) * 2);
          if (g !== 0) out.add(c);
        }
      }
    } else if (fmt === 12) {
      const groups = buf.readUInt32BE(off + 12);
      for (let g = 0; g < groups; g++) {
        const a = buf.readUInt32BE(off + 16 + g * 12), b = buf.readUInt32BE(off + 20 + g * 12);
        for (let c = a; c <= b; c++) out.add(c);
      }
    }
  }
  return out;
}

describe("ТР1 · шрифты PDF и сказок: турецкие буквы", () => {
  for (const files of FONTS) {
    it(`${files.map((f) => path.basename(f)).join(" + ")}: ${TURKISH}`, () => {
      const cmap = new Set(files.flatMap((f) => [...cmapOf(readFileSync(path.join(ROOT, f)))]));
      expect(cmap.has("Ж".codePointAt(0)!)).toBe(true); // разбор cmap работает: кириллица на месте
      const missing = [...TURKISH].filter((c) => !cmap.has(c.codePointAt(0)!));
      expect(missing.join("")).toBe("");
    });
  }
  it("сайт: unicode-range шрифтов v3 покрывает латиницу до U+017F (ç ğ ı İ ö ş ü)", () => {
    const css = readFileSync(path.join(ROOT, "app/globals.css"), "utf8");
    const ranges = [...css.matchAll(/font-family: "(?:Inter|Cormorant) v3";[\s\S]*?unicode-range: ([^;]+);/g)].map((m) => m[1]!);
    expect(ranges.length).toBeGreaterThanOrEqual(3);
    for (const r of ranges) expect(r).toContain("U+0000-017F");
  });
});
