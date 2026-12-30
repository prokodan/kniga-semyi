// П5: обложка — один лист: оборот, корешок, лицо; вылеты со всех четырёх сторон. Лицо — та же первая страница, что семья видит в книге.
import type { PrintFileSpec } from "@/lib/print/types";
import { fit, lostGlyphs, mm, openPages, placeImages, resourcesOf } from "./block";
import { num, parsePdf, PdfWriter, type PdfObjects } from "./raw";
import type { SheetSize } from "./sheet";

/** Корешок, мм: листы (страницы ÷ 2) × толщина листа + обложка. Десятые доли — вверх: в узкий корешок блок не войдёт. */
export function spineMm(pages: number, spec: Pick<PrintFileSpec, "sheetUm" | "coverUm">): number {
  return Math.ceil((Math.ceil(pages / 2) * spec.sheetUm + spec.coverUm) / 100 - 1e-9) / 10;
}

export function sheetSize(spec: PrintFileSpec, spine: number): SheetSize {
  const [bleed, trimWidth, s] = [mm(spec.bleedMm), mm(spec.trimWidthMm), mm(spine)];
  return { bleed, trimWidth, spine: s, width: 2 * (bleed + trimWidth) + s, height: mm(spec.trimHeightMm) + 2 * bleed };
}

export interface PrintCover {
  pdf: Buffer;
  photos: number;
  photosSmall: number;
}

/** front — книга, у которой берём первую страницу; back — лист с оборотом и корешком (./sheet.tsx). */
export async function printCover(front: Buffer, back: Buffer, size: SheetSize, spec: PrintFileSpec, title: string): Promise<PrintCover> {
  const out = new PdfWriter();
  const face = parsePdf(front);
  const rest = parsePdf(back);
  const facePage = openPages(face)[0];
  const restPage = openPages(rest)[0];
  if (!facePage || !restPage) throw new Error("печатный файл: у обложки нет страницы");
  const faceScan = facePage.scan("cover");
  const restScan = restPage.scan("cover");
  const place = fit(facePage, size.trimWidth, size.height - 2 * size.bleed);
  lostGlyphs([faceScan, restScan]);
  const { images, count: photos, small } = await placeImages(out, face, [{ page: facePage, scan: faceScan, scale: place.scale }], spec.imageDpi);

  const form = (src: PdfObjects, page: typeof facePage, scan: typeof faceScan, pictures: Map<number, number>) =>
    out.addStream(`/Type /XObject\n/Subtype /Form\n/BBox [0 0 ${num(page.width)} ${num(page.height)}]\n/Resources ${resourcesOf(out, src, page, scan, pictures)}`, scan.content);
  const a = form(face, facePage, faceScan, images);
  const b = form(rest, restPage, restScan, new Map());

  const paper = faceScan.background ?? [1, 1, 1];
  const left = size.bleed + size.trimWidth + size.spine;
  const body = [
    `q\n/DeviceRGB cs\n${paper.map(num).join(" ")} scn\n0 0 ${num(size.width)} ${num(size.height)} re\nf\nQ`,
    "q\n/Back Do\nQ",
    `q\n${num(place.scale)} 0 0 ${num(place.scale)} ${num(left + place.x)} ${num(size.bleed + place.y)} cm\n/Face Do\nQ`,
  ].join("\n");
  const media = `[0 0 ${num(size.width)} ${num(size.height)}]`;
  out.addPage(
    `/MediaBox ${media}\n/BleedBox ${media}\n/TrimBox [${num(size.bleed)} ${num(size.bleed)} ${num(size.width - size.bleed)} ${num(size.height - size.bleed)}]\n/Resources << /ProcSet [/PDF /Text /ImageB /ImageC] /XObject << /Face ${a} 0 R /Back ${b} 0 R >> >>\n/Contents ${out.addStream("", body)} 0 R`,
  );
  return { pdf: out.finish(title), photos, photosSmall: small };
}
