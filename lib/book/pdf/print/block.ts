// П5: печатный блок — страницы книги в обрезном формате партнёра с вылетами, пустые страницы в конце до нужной кратности, счёт
// чёрно-белых, цветных и страниц с фото. Считаем по тому, что действительно напечатано на странице, а не по данным книги: поэтому фото у глав
// (Ф3) попадут в счёт сами, как только вёрстка их нарисует.
import { createHash } from "node:crypto";
import type { PrintFileSpec, PrintPages } from "@/lib/print/types";
import { scanPage, type PageMode, type PageScan } from "./content";
import { fontEmbedded } from "./fonts";
import { imageInfo, putImage, SMALL_SHARE, type PlacedSize } from "./images";
import { dictEntries, dictValue, inflated, num, pageList, parsePdf, PdfWriter, refOf, resolved, type PdfObjects } from "./raw";

const PT = 72 / 25.4;
export const mm = (v: number): number => v * PT;

/** Страница исходного файла: размер, поток операторов, ресурсы. */
interface SourcePage {
  width: number;
  height: number;
  scan(mode: PageMode): PageScan;
  fonts: Map<string, string>;
  states: Map<string, string>;
  xobjects: Map<string, string>;
}

export function openPages(src: PdfObjects): SourcePage[] {
  return pageList(src).map((page) => {
    const box = (dictValue(page, "MediaBox") ?? "").match(/[\d.]+/g)?.map(Number) ?? [];
    const [width, height] = [box[2] ?? 0, box[3] ?? 0];
    const res = dictEntries(resolved(src, dictValue(page, "Resources")));
    const part = (key: string) => dictEntries(resolved(src, res.get(key)));
    const [fonts, states, xobjects] = [part("Font"), part("ExtGState"), part("XObject")];
    const stream = src.get(refOf(dictValue(page, "Contents")) ?? 0);
    const source = stream ? inflated(stream).toString("latin1") : "";
    const embedded = (name: string) => fontEmbedded(src, resolved(src, fonts.get(name)));
    return { width, height, fonts, states, xobjects, scan: (mode) => scanPage(source, { mode, width, height, embedded }) };
  });
}

/** Ресурсы новой страницы: только то, чем она пользуется. images — уже положенные картинки по номеру в исходном файле. */
export function resourcesOf(out: PdfWriter, src: PdfObjects, page: SourcePage, scan: PageScan, images: ReadonlyMap<number, number>): string {
  const part = (key: string, names: Iterable<string>, from: Map<string, string>) => {
    const rows = [...names].map((n) => `/${n} ${key === "XObject" ? `${images.get(refOf(from.get(n))!)} 0 R` : out.copyValue(src, from.get(n) ?? "null")}`);
    return rows.length ? `/${key} << ${rows.join(" ")} >>` : "";
  };
  return `<< /ProcSet [/PDF /Text /ImageB /ImageC] ${part("Font", scan.fonts, page.fonts)} ${part("ExtGState", scan.states, page.states)} ${part("XObject", scan.xobjects, page.xobjects)} >>`;
}

/** Картинки страниц: каждая — один раз, в размере самого крупного места. react-pdf кладёт одно фото на двух страницах дважды — сводим по байтам. */
export async function placeImages(out: PdfWriter, src: PdfObjects, pages: readonly { page: SourcePage; scan: PageScan; scale: number }[], dpi: number): Promise<{ images: Map<number, number>; count: number; small: number }> {
  const sizes = new Map<number, PlacedSize>();
  const byBytes = new Map<string, number>();
  const same = new Map<number, number>();
  const firstOf = (ref: number): number => {
    const o = src.get(ref);
    if (!o) return ref;
    const key = createHash("sha1").update(o.dict).update(o.stream ?? "").digest("hex");
    const first = byBytes.get(key) ?? ref;
    byBytes.set(key, first);
    same.set(ref, first);
    return first;
  };
  for (const { page, scan, scale } of pages) {
    for (const i of scan.images) {
      const own = refOf(page.xobjects.get(i.name));
      if (!own) throw new Error("печатный файл: рисунок без объекта");
      const ref = same.get(own) ?? firstOf(own);
      const was = sizes.get(ref);
      sizes.set(ref, { width: Math.max(was?.width ?? 0, i.width * scale), height: Math.max(was?.height ?? 0, i.height * scale) });
    }
  }
  const images = new Map<number, number>();
  let small = 0;
  for (const [ref, size] of sizes) {
    const info = imageInfo(src, ref, size);
    if (info.dpi < dpi * SMALL_SHARE) small++;
    images.set(ref, await putImage(out, src, ref, info, dpi));
  }
  const count = images.size;
  for (const [ref, first] of same) images.set(ref, images.get(first)!);
  return { images, count, small };
}

/** Знаков без шрифта больше — это не эмодзи в рассказе, а потерянный шрифт книги: такой файл не печатаем. */
const LOST_SHARE = 0.02;
export function lostGlyphs(scans: readonly PageScan[]): number {
  const sum = (key: "lost" | "glyphs") => scans.reduce((n, s) => n + s[key], 0);
  const lost = sum("lost");
  if (lost > Math.max(5, sum("glyphs") * LOST_SHARE)) throw new Error("печатный файл: шрифт не встроен");
  return lost;
}

/** Во сколько раз и куда поставить страницу книги в обрезной формат: целиком, по центру, без искажения. */
export function fit(page: { width: number; height: number }, width: number, height: number): { scale: number; x: number; y: number } {
  const raw = Math.min(width / page.width, height / page.height);
  const scale = Math.abs(raw - 1) < 0.002 ? 1 : raw; // A5 react-pdf и 148 × 210 мм расходятся на сотые
  return { scale, x: (width - page.width * scale) / 2, y: (height - page.height * scale) / 2 };
}

export interface PrintBlock {
  pdf: Buffer;
  pages: PrintPages;
  photos: number;
  photosSmall: number;
  /** Знаков, которых нет в шрифтах книги: на их месте пусто */
  lost: number;
}

export const blanksFor = (pages: number, multiple: number): number => (multiple > 1 ? (multiple - (pages % multiple)) % multiple : 0);

/** Цветные без фото: титул (знак и линейка) и древо семьи. Всё остальное — чёрной краской, даже если на экране есть цветной штрих. */
const isColor = (index: number, scan: PageScan): boolean => index === 0 || scan.stems > 0;

export async function printBlock(book: Buffer, spec: PrintFileSpec, title: string): Promise<PrintBlock> {
  const src = parsePdf(book);
  const out = new PdfWriter();
  const [trimW, trimH, bleed] = [mm(spec.trimWidthMm), mm(spec.trimHeightMm), mm(spec.bleedMm)];
  const media = `[0 0 ${num(trimW + 2 * bleed)} ${num(trimH + 2 * bleed)}]`;
  const boxes = `/MediaBox ${media}\n/BleedBox ${media}\n/TrimBox [${num(bleed)} ${num(bleed)} ${num(bleed + trimW)} ${num(bleed + trimH)}]`;

  const count: PrintPages = { total: 0, bw: 0, color: 0, photo: 0, blank: 0 };
  const list = openPages(src).map((page, i) => {
    const first = page.scan("gray");
    const kind = first.images.length ? ("photo" as const) : isColor(i, first) ? ("color" as const) : ("bw" as const);
    count[kind]++;
    return { page, scan: kind === "bw" ? first : page.scan("color"), ...fit(page, trimW, trimH) };
  });
  if (!list.length) throw new Error("печатный файл: в книге нет страниц");
  const lost = lostGlyphs(list.map((p) => p.scan));
  const { images, count: photos, small } = await placeImages(out, src, list, spec.imageDpi);
  for (const { page, scan, scale, x, y } of list) {
    const body = out.addStream("", `q\n${num(scale)} 0 0 ${num(scale)} ${num(bleed + x)} ${num(bleed + y)} cm\n${scan.content}\nQ`);
    out.addPage(`${boxes}\n/Resources ${resourcesOf(out, src, page, scan, images)}\n/Contents ${body} 0 R`);
  }
  count.blank = blanksFor(list.length, spec.pageMultiple);
  count.bw += count.blank;
  count.total = list.length + count.blank;
  for (let i = 0; i < count.blank; i++) out.addPage(`${boxes}\n/Resources << >>\n/Contents ${out.addStream("", "")} 0 R`);
  return { pdf: out.finish(title), pages: count, photos, photosSmall: small, lost };
}
