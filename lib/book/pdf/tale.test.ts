// #466: PDF сказок со шрифтами по языкам — оба набора (little: Pangolin + Gaegu, tale2: Kurale + Gowun Batang) × RU / KZ / KO.
// Проверки: ни одного символа без глифа (Ә Ғ Қ Ң Ө Ұ Ү Һ І и хангыль — без «квадратиков»), шрифт в PDF — тот, что выбран,
// текст страниц извлекается обратно, картинки SVG из запасного набора не роняют PDF.
// Снимки разворотов для PR: TALE_PDF_OUT=<папка> → spread-<набор>-<язык>.png (обложка не считается: стр. 2–3 — первый разворот).
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import * as mupdf from "mupdf";
import { describe, expect, it } from "vitest";
import { demoTaleModel, DEMO_TALE_TEXTS } from "./tale-demo";
import { missingGlyphs, renderTale } from "./tale-render";
import { svgToPdf } from "./tale-svg";
import { DEMO_TALE_ART } from "@/fixtures/demo/tale-art";

const OUT = process.env.TALE_PDF_OUT;
/** e2e (#466): готовые PDF с сайта «имя=путь,…» — имя «<набор>-<язык>-…» → проверка и снимок разворота */
const IN = (process.env.TALE_PDF_IN ?? "")
  .split(",")
  .map((x) => x.trim().split("="))
  .filter((x): x is [string, string] => x.length === 2 && Boolean(x[0]) && Boolean(x[1]));
const KZ = "ӘҒҚҢӨҰҮҺІәғқңөұүһі";
const squeeze = (s: string) => s.replace(/\s+/g, "");

/** Две страницы рядом (разворот) → PNG */
export function spreadPng(pdf: Uint8Array, left: number, scale = 1.5): Uint8Array {
  const doc = mupdf.Document.openDocument(pdf, "application/pdf");
  const pix = [left, left + 1].map((i) => doc.loadPage(i).toPixmap(mupdf.Matrix.scale(scale, scale), mupdf.ColorSpace.DeviceRGB, false, true));
  const [a, b] = pix as [mupdf.Pixmap, mupdf.Pixmap];
  const gap = 6;
  const w = a.getWidth() + gap + b.getWidth();
  const h = Math.max(a.getHeight(), b.getHeight());
  const out = new mupdf.Pixmap(mupdf.ColorSpace.DeviceRGB, [0, 0, w, h], false);
  out.clear(200);
  const dst = out.getPixels();
  const copy = (p: mupdf.Pixmap, x0: number) => {
    const src = p.getPixels();
    const pw = p.getWidth();
    for (let y = 0; y < p.getHeight(); y++) dst.set(src.subarray(y * pw * 3, (y + 1) * pw * 3), (y * w + x0) * 3);
  };
  copy(a, 0);
  copy(b, a.getWidth() + gap);
  return out.asPNG();
}

describe("#466 PDF сказки: шрифты по языкам", () => {
  it("оба набора покрывают казахские буквы и кириллицу; корейские — хангыль", () => {
    for (const set of ["little", "tale2"] as const) {
      expect(missingGlyphs(`${KZ} АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ «»—…`, set, "kk")).toEqual([]);
      expect(missingGlyphs(`${KZ} Алина`, set, "ru")).toEqual([]);
      expect(missingGlyphs("할머니 할아버지 국수 우슈토베 Алина «»…", set, "ko")).toEqual([]);
    }
    // проверка вообще что-то находит
    expect(missingGlyphs("☃", "little", "ru")).toEqual(["☃"]);
  });

  for (const set of ["little", "tale2"] as const) {
    for (const lang of ["ru", "kk", "ko"] as const) {
      it(`${set} · ${lang}: без квадратиков, текст и шрифт в PDF`, async () => {
        const r = await renderTale(demoTaleModel(lang, set));
        expect(r.missingGlyphs).toEqual([]);
        expect(r.missingKorean).toEqual([]);
        expect(r.pageCount).toBe(1 + 2 * DEMO_TALE_TEXTS[lang].pages.length + 1);
        const raw = r.pdf.toString("latin1");
        const want = set === "little" ? (lang === "ko" ? "Gaegu" : "Pangolin") : lang === "ko" ? "GowunBatang" : "Kurale";
        expect(raw).toContain(want);
        const doc = mupdf.Document.openDocument(r.pdf, "application/pdf");
        const all = Array.from({ length: doc.countPages() }, (_, i) => doc.loadPage(i).toStructuredText("preserve-whitespace").asText()).join("\n");
        expect(squeeze(all)).toContain(squeeze(DEMO_TALE_TEXTS[lang].pages[2]!));
        if (lang === "kk") for (const ch of "ӘҚҮІәғқңөұүһі") expect(all).toContain(ch);
        if (lang === "ko") expect(all).toMatch(/[가-힣]{3}/);
        if (OUT) {
          mkdirSync(OUT, { recursive: true });
          writeFileSync(path.join(OUT, `spread-${set}-${lang}.png`), spreadPng(r.pdf, 1));
          writeFileSync(path.join(OUT, `tale-${set}-${lang}.pdf`), r.pdf);
        }
      }, 60_000);
    }
  }

  for (const [name, file] of IN) {
    it(`PDF с сайта ${name}: шрифт набора, буквы языка, снимок разворота`, async () => {
      const { readFileSync } = await import("node:fs");
      const pdf = readFileSync(file);
      const [set, lang] = name.split("-") as ["little" | "tale2", "ru" | "kk" | "ko"];
      const raw = pdf.toString("latin1");
      const want = set === "little" ? (lang === "ko" ? "Gaegu" : "Pangolin") : lang === "ko" ? "GowunBatang" : "Kurale";
      expect(raw).toContain(want);
      const doc = mupdf.Document.openDocument(pdf, "application/pdf");
      expect(doc.countPages()).toBeGreaterThanOrEqual(4);
      const all = Array.from({ length: doc.countPages() }, (_, i) => doc.loadPage(i).toStructuredText("preserve-whitespace").asText()).join("\n");
      expect(all).not.toContain("\ufffd");
      if (lang === "kk") expect(all).toMatch(/[әіңғүұқө]/);
      if (lang === "ko") expect(all).toMatch(/[\uac00-\ud7a3]{3}/);
      if (OUT) {
        mkdirSync(OUT, { recursive: true });
        writeFileSync(path.join(OUT, `site-spread-${name}.png`), spreadPng(pdf, 1));
        writeFileSync(path.join(OUT, `site-cover-${name}.png`), doc.loadPage(0).toPixmap(mupdf.Matrix.scale(1.5, 1.5), mupdf.ColorSpace.DeviceRGB, false, true).asPNG());
      }
    }, 60_000);
  }

  it("A4 — те же страницы", async () => {
    const r = await renderTale(demoTaleModel("ru", "tale2", "A4"));
    expect(r.pageCount).toBe(10);
  }, 60_000);

  it("SVG запасного набора разбирается; мусор — null, не ошибка", () => {
    for (const svg of DEMO_TALE_ART) expect(svgToPdf(svg, 300)).not.toBeNull();
    expect(svgToPdf("не svg", 300)).toBeNull();
    expect(svgToPdf("<svg><text>x</text></svg>", 300)).toBeNull();
  });
});
