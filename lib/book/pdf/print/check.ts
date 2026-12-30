// П5: проверка готового файла до того, как его увидят семья и типография. Читаем сами байты, а не то, что собирались записать.
import type { PrintFileSpec, PrintPages } from "@/lib/print/types";
import { mm } from "./block";
import { fontEmbedded } from "./fonts";
import { dictValue, pageList, parsePdf, type PdfObjects } from "./raw";

export type PrintFault = "pages" | "multiple" | "count" | "bleed" | "font" | "image" | "private" | "empty";

const box = (dict: string, key: string): number[] => (dictValue(dict, key) ?? "").match(/-?[\d.]+/g)?.map(Number) ?? [];
const close = (a: number, b: number): boolean => Math.abs(a - b) < 0.05;

/** Что не так с файлом; пустой список — можно печатать. sheet — ширина обрезного листа, мм (у обложки — развёртка). */
export function checkPdf(pdf: Buffer, o: { spec: PrintFileSpec; widthMm: number; count: number }): PrintFault[] {
  const src = parsePdf(pdf);
  const list = pageList(src);
  const faults = new Set<PrintFault>();
  if (!list.length) faults.add("empty");
  if (list.length !== o.count) faults.add("pages");
  const [w, h, bleed] = [mm(o.widthMm), mm(o.spec.trimHeightMm), mm(o.spec.bleedMm)];
  for (const page of list) {
    const [media, trim, bled] = [box(page, "MediaBox"), box(page, "TrimBox"), box(page, "BleedBox")];
    const want = [bleed, bleed, bleed + w, bleed + h];
    if (!want.every((v, i) => close(v, trim[i] ?? -1)) || ![0, 0, w + 2 * bleed, h + 2 * bleed].every((v, i) => close(v, media[i] ?? -1) && close(v, bled[i] ?? -1))) faults.add("bleed");
    if (dictValue(page, "Annots")) faults.add("private"); // ссылка в печатном файле вела бы на голос семьи
  }
  if (missingFonts(src).length) faults.add("font");
  for (const { dict } of src.values()) {
    if (/\/Subtype \/Image\b/.test(dict) && /\/SMask /.test(dict)) faults.add("image");
    if (/\/(?:URI|Author|Subject|Keywords) ?\(/.test(dict)) faults.add("private");
  }
  return [...faults];
}

/** Счёт страниц сходится с файлом и с требованием партнёра. */
export function checkPages(p: PrintPages, spec: PrintFileSpec): PrintFault[] {
  const faults: PrintFault[] = [];
  if (p.bw + p.color + p.photo !== p.total || p.blank > p.bw || Object.values(p).some((n) => !Number.isInteger(n) || n < 0)) faults.push("count");
  if (p.total % Math.max(1, spec.pageMultiple) !== 0) faults.push("multiple");
  return faults;
}

/** Имена шрифтов, которых нет внутри файла. */
export function missingFonts(src: PdfObjects): string[] {
  const fonts = [...src.values()].filter((o) => /\/Type \/Font\b/.test(o.dict) && !/\/Subtype \/CIDFont/.test(o.dict));
  return fonts.filter((o) => !fontEmbedded(src, o.dict)).map((o) => dictValue(o.dict, "BaseFont") ?? "?");
}
