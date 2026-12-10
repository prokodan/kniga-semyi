// #466 / #475: PDF двух сказок — «для самых маленьких» (little: Pangolin + Gaegu, 4 стр.) и «Сказка 2.0» (tale2: Kurale +
// Gowun Batang, 10 стр., своя обложка, мораль) × RU / KZ / KO. Картинки — портрет на всю страницу, текст — на плашке внизу.
// Проверки: ни одного символа без глифа (Ә Ғ Қ Ң Ө Ұ Ү Һ І и хангыль — без «квадратиков»), шрифт в PDF — тот, что выбран,
// текст страниц извлекается обратно, картинки SVG из запасного набора не роняют PDF, JPEG / PNG встраиваются.
// Снимки для PR: TALE_PDF_OUT=<папка> → sheet-<набор>-<язык>.png (обложка и два разворота), cover-… и spread-… отдельно.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import * as mupdf from "mupdf";
import { describe, expect, it } from "vitest";
import { demoTaleModel, DEMO_TALE2_TEXTS, DEMO_TALE_TEXTS } from "./tale-demo";
import { bodyFontSize } from "./tale-document";
import { missingGlyphs, renderTale } from "./tale-render";
import { svgCover, svgToPdf } from "./tale-svg";
import { FIXTURE_TALE_ART } from "@/fixtures/sample/tale-art";
import { LITTLE_ART_PORTRAIT, TALE_ART_PORTRAIT, TALE_COVER_PORTRAIT } from "@/fixtures/tale/art-portrait";

const OUT = process.env.TALE_PDF_OUT;
/** e2e (#466): готовые PDF с сайта «имя=путь,…» — имя «<набор>-<язык>-…» → проверка и снимок разворота */
const IN = (process.env.TALE_PDF_IN ?? "")
  .split(",")
  .map((x) => x.trim().split("="))
  .filter((x): x is [string, string] => x.length === 2 && Boolean(x[0]) && Boolean(x[1]));
const KZ = "ӘҒҚҢӨҰҮҺІәғқңөұүһі";
const squeeze = (s: string) => s.replace(/\s+/g, "");

/** Несколько страниц рядом → PNG (разворот — две; лист для PR — обложка и два разворота) */
export function pagesPng(pdf: Uint8Array, pages: number[], scale = 1.5): Uint8Array {
  const doc = mupdf.Document.openDocument(pdf, "application/pdf");
  const pix = pages.filter((i) => i < doc.countPages()).map((i) => doc.loadPage(i).toPixmap(mupdf.Matrix.scale(scale, scale), mupdf.ColorSpace.DeviceRGB, false, true));
  const gap = 6;
  const w = pix.reduce((a, p) => a + p.getWidth(), 0) + gap * (pix.length - 1);
  const h = Math.max(...pix.map((p) => p.getHeight()));
  const out = new mupdf.Pixmap(mupdf.ColorSpace.DeviceRGB, [0, 0, w, h], false);
  out.clear(200);
  const dst = out.getPixels();
  let x0 = 0;
  for (const p of pix) {
    const src = p.getPixels();
    const pw = p.getWidth();
    for (let y = 0; y < p.getHeight(); y++) dst.set(src.subarray(y * pw * 3, (y + 1) * pw * 3), (y * w + x0) * 3);
    x0 += pw + gap;
  }
  return out.asPNG();
}

/** Две страницы рядом (разворот) → PNG */
export const spreadPng = (pdf: Uint8Array, left: number, scale = 1.5) => pagesPng(pdf, [left, left + 1], scale);

const TEXTS = { little: DEMO_TALE_TEXTS, tale2: DEMO_TALE2_TEXTS } as const;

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
        const t = TEXTS[set][lang];
        // обложка + страница на картинку с текстом (#475: без отдельных страниц-картинок) + «Конец»
        expect(r.pageCount).toBe(1 + t.pages.length + 1);
        const raw = r.pdf.toString("latin1");
        const want = set === "little" ? (lang === "ko" ? "Gaegu" : "Pangolin") : lang === "ko" ? "GowunBatang" : "Kurale";
        expect(raw).toContain(want);
        const doc = mupdf.Document.openDocument(r.pdf, "application/pdf");
        const all = Array.from({ length: doc.countPages() }, (_, i) => doc.loadPage(i).toStructuredText("preserve-whitespace").asText()).join("\n");
        expect(squeeze(all)).toContain(squeeze(t.pages[2]!));
        expect(squeeze(all)).toContain(squeeze(t.title));
        if (t.moral) expect(squeeze(all)).toContain(squeeze(t.moral));
        // #474: корейское посвящение — имена хангылем
        if (lang === "ko") expect(squeeze(all)).toContain("알리나,티무르");
        // каждая казахская буква исходного текста дошла до PDF (а не стала «квадратиком»)
        if (lang === "kk") {
          const source = [t.title, ...t.pages, t.moral ?? ""].join(" ");
          const used = [...KZ].filter((ch) => source.includes(ch));
          expect(used.length).toBeGreaterThanOrEqual(9);
          for (const ch of used) expect(all).toContain(ch);
        }
        if (lang === "ko") expect(all).toMatch(/[가-힣]{3}/);
        if (OUT) {
          mkdirSync(OUT, { recursive: true });
          writeFileSync(path.join(OUT, `cover-${set}-${lang}.png`), pagesPng(r.pdf, [0]));
          writeFileSync(path.join(OUT, `spread-${set}-${lang}.png`), spreadPng(r.pdf, 1));
          writeFileSync(path.join(OUT, `spread2-${set}-${lang}.png`), spreadPng(r.pdf, 3));
          writeFileSync(path.join(OUT, `sheet-${set}-${lang}.png`), pagesPng(r.pdf, [0, 1, 2, 3, 4], 1.2));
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
      expect(doc.countPages()).toBeGreaterThanOrEqual(set === "tale2" ? 8 : 4);
      const all = Array.from({ length: doc.countPages() }, (_, i) => doc.loadPage(i).toStructuredText("preserve-whitespace").asText()).join("\n");
      expect(all).not.toContain("\ufffd");
      if (lang === "kk") expect(all).toMatch(/[әіңғүұқө]/);
      if (lang === "ko") expect(all).toMatch(/[\uac00-\ud7a3]{3}/);
      // #474: посвящение корейского PDF — имя внука хангылем из древа (e2e передаёт, какое)
      if (lang === "ko" && process.env.TALE_PDF_KO_NAME) expect(doc.loadPage(0).toStructuredText("preserve-whitespace").asText()).toContain(process.env.TALE_PDF_KO_NAME);
      if (OUT) {
        mkdirSync(OUT, { recursive: true });
        writeFileSync(path.join(OUT, `site-spread-${name}.png`), spreadPng(pdf, 1));
        writeFileSync(path.join(OUT, `site-sheet-${name}.png`), pagesPng(pdf, [0, 1, 2, 3, 4], 1.2));
        writeFileSync(path.join(OUT, `site-cover-${name}.png`), doc.loadPage(0).toPixmap(mupdf.Matrix.scale(1.5, 1.5), mupdf.ColorSpace.DeviceRGB, false, true).asPNG());
      }
    }, 60_000);
  }

  it("A4 — те же страницы", async () => {
    const r = await renderTale(demoTaleModel("ru", "tale2", "A4"));
    expect(r.pageCount).toBe(12);
    // картинка на всю страницу не выталкивает текст на лишнюю страницу; лист — A4
    const page = mupdf.Document.openDocument(r.pdf, "application/pdf").loadPage(1).getBounds();
    expect(Math.round(page[2] - page[0])).toBe(595);
    expect(Math.round(page[3] - page[1])).toBe(842);
  }, 60_000);

  it("#475: JPEG и PNG на всю страницу встраиваются; webp и пустая картинка PDF не роняют (страница бумажная)", async () => {
    const sharp = (await import("sharp")).default;
    const raw = sharp({ create: { width: 256, height: 384, channels: 3, background: "#9fb4cf" } });
    const [jpeg, png, webp] = await Promise.all([raw.clone().jpeg().toBuffer(), raw.clone().png().toBuffer(), raw.clone().webp().toBuffer()]);
    const m = demoTaleModel("ru", "tale2");
    m.cover = { data: jpeg, mime: "image/jpeg" };
    m.pages[0]!.image = { data: png, mime: "image/png" };
    m.pages[1]!.image = { data: webp, mime: "image/webp" };
    m.pages[2]!.image = null;
    const r = await renderTale(m);
    expect(r.pageCount).toBe(12);
    const doc = mupdf.Document.openDocument(r.pdf, "application/pdf");
    const hasImage = (i: number) => /"type":\s*"image"/.test(doc.loadPage(i).toStructuredText("preserve-images").asJSON());
    expect(hasImage(0)).toBe(true);
    expect(hasImage(1)).toBe(true);
    expect(hasImage(2)).toBe(false);
    expect(hasImage(3)).toBe(false);
  }, 60_000);

  it("длинная страница набирается мельче — плашка не закрывает героев", () => {
    expect(bodyFontSize("а".repeat(200), "tale2", "ru")).toBeGreaterThan(bodyFontSize("а".repeat(450), "tale2", "ru"));
    expect(bodyFontSize("가".repeat(200), "little", "ko")).toBeLessThan(bodyFontSize("а".repeat(200), "little", "ru"));
  });

  it("SVG запасного набора разбирается; мусор — null, не ошибка", () => {
    for (const svg of FIXTURE_TALE_ART) expect(svgToPdf(svg, 300)).not.toBeNull();
    // #475: портретный набор — на всю страницу A5 с обрезкой по краям
    for (const svg of [...TALE_ART_PORTRAIT, ...LITTLE_ART_PORTRAIT, TALE_COVER_PORTRAIT]) {
      const c = svgCover(svg, 420, 595);
      expect(c).not.toBeNull();
      expect(c!.left).toBeLessThanOrEqual(0);
      expect(c!.top).toBeLessThanOrEqual(0);
    }
    expect(svgCover("не svg", 420, 595)).toBeNull();
    expect(svgToPdf("не svg", 300)).toBeNull();
    expect(svgToPdf("<svg><text>x</text></svg>", 300)).toBeNull();
  });
});
