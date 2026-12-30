// П5 (docs/v3/PRINT.md §8): файл для типографии из того же входа, что и экранная книга: блок и обложка, вылеты, счёт страниц, корешок.
// Экранный PDF собирается по-прежнему ../render.ts и отсюда не меняется.
import type { PrintFileSpec, PrintPages } from "@/lib/print/types";
import type { BookInput } from "../model";
import { registerV3Fonts, primeV3Fonts } from "../fonts-v3";
import { printText } from "../print-text";
import { renderBook } from "../render";
import { printBlock } from "./block";
import { checkPages, checkPdf } from "./check";
import { printCover, sheetSize, spineMm } from "./cover";
import { blockInput, coverInput } from "./input";
import { renderSheet } from "./sheet";

export interface PrintBook {
  block: Buffer;
  cover: Buffer;
  pages: PrintPages;
  spineMm: number;
  photos: number;
  photosSmall: number;
  /** Знаков без шрифта (эмодзи) в блоке: на их месте пусто */
  lost: number;
  ms: number;
}

/** number — номер файла: только он попадает в свойства PDF. */
export async function renderPrintBook(input: BookInput, spec: PrintFileSpec, number: string, opts: { fontsDir?: string } = {}): Promise<PrintBook> {
  const started = Date.now();
  const block = await printBlock((await renderBook(blockInput(input), opts)).pdf, spec, `Block ${number}`);
  const spine = spineMm(block.pages.total, spec);
  const size = sheetSize(spec, spine);
  const front = (await renderBook(coverInput(input), opts)).pdf;
  registerV3Fonts(opts.fontsDir);
  await primeV3Fonts();
  const cover = await printCover(front, await renderSheet(size, printText(input.title), input.design === "v3"), size, spec, `Cover ${number}`);

  const faults = [
    ...checkPages(block.pages, spec),
    ...checkPdf(block.pdf, { spec, widthMm: spec.trimWidthMm, count: block.pages.total }),
    ...checkPdf(cover.pdf, { spec, widthMm: 2 * spec.trimWidthMm + spine, count: 1 }),
  ];
  if (faults.length) throw new Error(`печатный файл не прошёл проверку: ${[...new Set(faults)].join(", ")}`);
  return {
    block: block.pdf,
    cover: cover.pdf,
    pages: block.pages,
    spineMm: spine,
    photos: block.photos + cover.photos,
    photosSmall: block.photosSmall + cover.photosSmall,
    lost: block.lost,
    ms: Date.now() - started,
  };
}
