// П5: файл для типографии из настоящей вёрстки — вылеты, шрифты на шести языках, счёт страниц, корешок, точки у фото; экранный PDF прежний.
import * as mupdf from "mupdf";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { DEFAULT_FILE_SPEC as SPEC, type PrintFileSpec } from "@/lib/print/types";
import { DEMO_BOOK } from "../demo";
import { renderBook } from "../render";
import { V3_BUILT, V3_VOICE, v3RuKk, v3RuKo } from "../v3.fixture";
import { blanksFor, mm, printBlock } from "./block";
import { checkPages, checkPdf, missingFonts } from "./check";
import { spineMm } from "./cover";
import { renderPrintBook } from "./index";
import { dictValue, parsePdf } from "./raw";
import { langBook, photoPages, SAMPLE_LANGS, SAMPLE_TEXT, samplePhoto } from "./samples.fixture";

const open = (pdf: Buffer) => mupdf.Document.openDocument(pdf, "application/pdf");
const squash = (s: string) => s.replace(/[\s­‐-]+/g, "");
const texts = (pdf: Buffer): string[] => {
  const doc = open(pdf);
  return Array.from({ length: doc.countPages() }, (_, i) => squash(doc.loadPage(i).toStructuredText("preserve-whitespace").asText()));
};
/** Средний цвет страницы: [r, g, b] 0…255 и есть ли на ней цветные точки. */
function look(pdf: Buffer, page: number): { white: boolean; colored: boolean } {
  const pix = open(pdf).loadPage(page).toPixmap(mupdf.Matrix.scale(0.5, 0.5), mupdf.ColorSpace.DeviceRGB, false, true);
  const px = pix.getPixels();
  let [white, colored] = [true, false];
  for (let i = 0; i + 2 < px.length; i += 3) {
    const [r, g, b] = [px[i]!, px[i + 1]!, px[i + 2]!];
    if (Math.max(r, g, b) - Math.min(r, g, b) > 24) colored = true;
    if (Math.min(r, g, b) < 250) white = false;
  }
  return { white, colored };
}

describe("числа печати", () => {
  it("пустые страницы — только до кратности", () => {
    expect([[18, 4], [20, 4], [21, 4], [17, 16], [7, 1], [7, 2]].map(([p, m]) => blanksFor(p!, m!))).toEqual([2, 0, 3, 15, 0, 1]);
  });

  it("корешок = листы × толщина + обложка, десятые доли вверх", () => {
    expect([40, 120, 200, 121].map((p) => spineMm(p, SPEC))).toEqual([3, 7.8, 12.6, 8]);
    expect(spineMm(100, { sheetUm: 101, coverUm: 0 })).toBe(5.1);
  });
});

describe("блок и обложка из вёрстки книги", () => {
  it("ru + ko: страницы сходятся, вылеты и шрифты на месте, текст весь, экранный PDF прежний", async () => {
    const input = { ...v3RuKo("v3"), photo: await samplePhoto(800, 1000) };
    const before = await renderBook(input);
    const file = await renderPrintBook(input, SPEC, "0a1b2c3d");
    const after = await renderBook(input);
    expect(texts(after.pdf)).toEqual(texts(before.pdf));

    const { total, bw, color, photo, blank } = file.pages;
    expect(total % 4).toBe(0);
    expect(bw + color + photo).toBe(total);
    expect(photo).toBe(0); // портрет — на обложке, титул печатается без него
    expect(color).toBeGreaterThanOrEqual(2); // титул и древо
    expect(blank).toBe(blanksFor(total - blank, 4));
    expect(file.spineMm).toBe(spineMm(total, SPEC));
    expect(file.photos).toBe(1);
    expect(file.photosSmall).toBe(0);
    expect(checkPages(file.pages, SPEC)).toEqual([]);
    expect(checkPdf(file.block, { spec: SPEC, widthMm: 148, count: total })).toEqual([]);
    expect(checkPdf(file.cover, { spec: SPEC, widthMm: 296 + file.spineMm, count: 1 })).toEqual([]);

    // те же слова, что на экране: титул без портрета может перенести строку, остальное — страница в страницу
    const screen = texts(before.pdf);
    const printed = texts(file.block);
    expect(printed).toHaveLength(total);
    expect(printed.slice(1, total - blank)).toEqual(screen.slice(1));
    expect(printed.slice(total - blank).join("")).toBe("");
    expect(texts(file.cover)[0]).toContain(squash("Ким Чер Су"));

    // чёрно-белая страница действительно без цвета, пустая — пустая, титул — цветной
    const kinds = Array.from({ length: total }, (_, i) => look(file.block, i));
    expect(kinds.filter((k) => k.colored)).toHaveLength(color);
    expect(kinds[0]!.colored).toBe(true);
    for (let i = total - blank; i < total; i++) expect(kinds[i]!.white).toBe(true);

    // наружу не уходит ничего лишнего: ни имени, ни ссылки на голос
    for (const pdf of [file.block, file.cover]) {
      const raw = pdf.toString("latin1");
      expect(raw).toContain("0a1b2c3d");
      expect(raw).not.toMatch(/https?:\/\/|\/Annots|\/Author/);
    }
  }, 180_000);

  it.each(SAMPLE_LANGS)("%s: все шрифты внутри, текст читается", async (lang) => {
    const file = await renderPrintBook(langBook(lang), SPEC, "0a1b2c3d");
    expect(missingFonts(parsePdf(file.block))).toEqual([]);
    expect(missingFonts(parsePdf(file.cover))).toEqual([]);
    expect(checkPdf(file.block, { spec: SPEC, widthMm: 148, count: file.pages.total })).toEqual([]);
    expect(texts(file.block).join("")).toContain(squash(SAMPLE_TEXT[lang]).slice(0, 40));
  }, 120_000);

  it("прежний вид книги и другие требования типографии: формат 170 × 240, вылеты 5 мм, кратность 16", async () => {
    const spec: PrintFileSpec = { pageMultiple: 16, bleedMm: 5, trimWidthMm: 170, trimHeightMm: 240, sheetUm: 160, coverUm: 400, imageDpi: 300 };
    for (const input of [v3RuKk(), { ...DEMO_BOOK, voiceUrl: V3_VOICE, builtAt: V3_BUILT }]) {
      const file = await renderPrintBook(input, spec, "0a1b2c3d");
      expect(file.pages.total % 16).toBe(0);
      expect(checkPdf(file.block, { spec, widthMm: 170, count: file.pages.total })).toEqual([]);
      const media = open(file.block).loadPage(0).getBounds();
      expect(media[2]! - media[0]!).toBeCloseTo(mm(180), 1);
      expect(media[3]! - media[1]!).toBeCloseTo(mm(250), 1);
    }
  }, 180_000);

  it("название на корешке: от 6 мм, снизу вверх, внутри корешка", async () => {
    const input = langBook("ru");
    const [wide, thin] = [await renderPrintBook(input, { ...SPEC, sheetUm: 1500 }, "0a1b2c3d"), await renderPrintBook(input, SPEC, "0a1b2c3d")];
    const inSpine = (cover: Buffer, spine: number) => {
      const chars: { x: number; y: number }[] = [];
      open(cover).loadPage(0).toStructuredText("preserve-whitespace").walk({
        onChar: (_c, origin) => chars.push({ x: origin[0]!, y: origin[1]! }),
      });
      const from = mm(3 + 148);
      return chars.filter((c) => c.x > from && c.x < from + mm(spine));
    };
    expect(wide.spineMm).toBeGreaterThan(6);
    const title = inSpine(wide.cover, wide.spineMm);
    expect(title.length).toBeGreaterThanOrEqual("СемьяКим".length);
    expect(title[0]!.y).toBeGreaterThan(title.at(-1)!.y); // первая буква ниже последней
    expect(thin.spineMm).toBeLessThan(6);
    expect(inSpine(thin.cover, thin.spineMm)).toEqual([]);
  }, 120_000);

  it("знак, которого нет в шрифтах книги: место пустое, чужой буквы нет, файл собран", async () => {
    const input = langBook("ru");
    const stories = input.stories.map((s, i) => (i ? s : { ...s, text_ru: `Смеялись до слёз 😀 всей улицей.\n\n${s.text_ru}` }));
    const file = await renderPrintBook({ ...input, stories }, SPEC, "0a1b2c3d");
    expect(file.lost).toBeGreaterThan(0);
    expect(missingFonts(parsePdf(file.block))).toEqual([]);
    expect(texts(file.block).join("")).toContain(squash("Смеялись до слёз всей улицей."));
    expect((await renderPrintBook(input, SPEC, "0a1b2c3d")).lost).toBe(0);
  }, 120_000);

  it("экранный PDF проверку печати не проходит — проверка видит вылеты", async () => {
    const screen = await renderBook({ ...DEMO_BOOK, voiceUrl: V3_VOICE, builtAt: V3_BUILT });
    expect(checkPdf(screen.pdf, { spec: SPEC, widthMm: 148, count: screen.pageCount })).toContain("bleed");
  }, 60_000);
});

describe("фото в блоке", () => {
  it("страницы с фото — отдельно, лишние точки убраны, мелкое посчитано, фото целиком", async () => {
    const block = await printBlock(await photoPages(), SPEC, "Block 1");
    expect(block.pages).toEqual({ total: 4, bw: 0, color: 1, photo: 3, blank: 0 });
    expect(block).toMatchObject({ photos: 2, photosSmall: 1 });
    const images = [...parsePdf(block.pdf).values()].filter((o) => /\/Subtype \/Image/.test(o.dict));
    expect(images).toHaveLength(2); // одно фото на двух страницах — один раз в файле
    const widths = images.map((o) => Number(dictValue(o.dict, "Width"))).sort((a, b) => a - b);
    expect(widths[0]).toBe(200); // мелкое не увеличиваем
    expect(widths[1]).toBeGreaterThan(1150);
    expect(widths[1]).toBeLessThanOrEqual(1201); // 4 дюйма × 300 точек
    const big = await sharp(images.find((o) => dictValue(o.dict, "Width") !== "200")!.stream).metadata();
    expect(big.width! / big.height!).toBeCloseTo(0.8, 2);
    expect(look(block.pdf, 1).colored).toBe(true);
    expect(checkPdf(block.pdf, { spec: SPEC, widthMm: 148, count: 4 })).toEqual([]);
  }, 60_000);
});
