// Рендер PDF сказки (#466). Один проход (оглавления нет). Возвращает и проверку шрифтов: символы текста, которых нет
// ни в одном шрифте семейства языка (в PDF они стали бы «квадратиками»), — для лога и тестов.
import { readFileSync } from "node:fs";
import path from "node:path";
import { createElement, type ReactElement } from "react";
import { renderToBuffer, type DocumentProps } from "@react-pdf/renderer";
import type { TaleFontSet, TaleLang } from "@/lib/tale/types";
import { fontsDir, missingKorean } from "./fonts";
import { TaleDocument, dedicationLine, taleLabels, type TalePdfModel } from "./tale-document";
import { primeFamilies } from "./fonts";
import { printable } from "./print-text";
import { registerTaleFonts, TALE_FONTS, taleFamily, taleFontsDir } from "./tale-fonts";

export interface RenderedTale {
  pdf: Buffer;
  pageCount: number;
  /** Символы, которых нет в шрифтах семейства (печатались бы квадратиками) */
  missingGlyphs: string[];
  /** Корейские слоги вне 2 350 (тот же список, что у книги) */
  missingKorean: string[];
  ms: number;
}

const cmaps = new Map<string, Set<number>>();

/** Кодовые точки шрифта (cmap формата 4 / 12) — без fontkit, читаем таблицу сами: файл свой и маленький. */
export function fontCodepoints(file: string): Set<number> {
  const hit = cmaps.get(file);
  if (hit) return hit;
  const b = readFileSync(file);
  const n = b.readUInt16BE(4);
  let cmap = 0;
  for (let i = 0; i < n; i++) {
    const rec = 12 + i * 16;
    if (b.toString("latin1", rec, rec + 4) === "cmap") cmap = b.readUInt32BE(rec + 8);
  }
  const out = new Set<number>();
  const tables = b.readUInt16BE(cmap + 2);
  for (let t = 0; t < tables; t++) {
    const off = cmap + b.readUInt32BE(cmap + 4 + t * 8 + 4);
    const format = b.readUInt16BE(off);
    if (format === 4) {
      const segX2 = b.readUInt16BE(off + 6);
      const ends = off + 14;
      const starts = ends + segX2 + 2;
      const deltas = starts + segX2;
      const ranges = deltas + segX2;
      for (let s = 0; s < segX2 / 2; s++) {
        const end = b.readUInt16BE(ends + s * 2);
        const start = b.readUInt16BE(starts + s * 2);
        const delta = b.readInt16BE(deltas + s * 2);
        const ro = b.readUInt16BE(ranges + s * 2);
        for (let c = start; c <= end && c !== 0xffff; c++) {
          let g: number;
          if (ro === 0) g = (c + delta) & 0xffff;
          else {
            const gi = ranges + s * 2 + ro + (c - start) * 2;
            g = b.readUInt16BE(gi);
            if (g) g = (g + delta) & 0xffff;
          }
          if (g) out.add(c);
        }
      }
    } else if (format === 12) {
      const groups = b.readUInt32BE(off + 12);
      for (let gI = 0; gI < groups; gI++) {
        const p = off + 16 + gI * 12;
        const s0 = b.readUInt32BE(p);
        const e0 = b.readUInt32BE(p + 4);
        for (let c = s0; c <= e0; c++) out.add(c);
      }
    }
  }
  cmaps.set(file, out);
  return out;
}

/** Символы текста, которых нет ни в одном шрифте семейства языка (пробелы и переводы строк не считаем). */
export function missingGlyphs(text: string, set: TaleFontSet, lang: TaleLang, dir = fontsDir()): string[] {
  const files = taleFamily(set, lang).map((fam) => {
    const f = Object.values(TALE_FONTS).find((x) => x.latin === fam || x.ko === fam)!;
    return path.join(taleFontsDir(dir), fam === f.latin ? f.files.latin : f.files.ko);
  });
  const sets = files.map(fontCodepoints);
  const out = new Set<string>();
  for (const ch of text) {
    const c = ch.codePointAt(0)!;
    if (/\s/.test(ch) || c < 0x20) continue;
    if (!sets.some((s) => s.has(c))) out.add(ch);
  }
  return [...out];
}

function doc(model: TalePdfModel): ReactElement<DocumentProps> {
  return createElement(TaleDocument, { model }) as unknown as ReactElement<DocumentProps>;
}

export async function renderTale(raw: TalePdfModel, opts: { fontsDir?: string } = {}): Promise<RenderedTale> {
  const started = Date.now();
  const model = printable(raw); // Ф2 (#2113): знаки, которых нет в шрифтах, — печатаемыми
  registerTaleFonts(opts.fontsDir);
  await primeFamilies(Object.values(TALE_FONTS).flatMap((f) => [f.latin, f.ko])); // #641: та же защита глифов, что у книги
  const text = [model.title, dedicationLine(model.dedication, model.lang) ?? "", ...model.pages.map((p) => p.text), model.moral ?? "", taleLabels(model.lang), "0123456789"].join(" ");
  const pdf = await renderToBuffer(doc(model));
  return {
    pdf,
    pageCount: (pdf.toString("latin1").match(/\/Type\s*\/Page(?![s\w])/g) ?? []).length,
    missingGlyphs: missingGlyphs(text, model.set, model.lang, opts.fontsDir),
    missingKorean: model.lang === "ko" ? missingKorean(text, opts.fontsDir) : [],
    ms: Date.now() - started,
  };
}
