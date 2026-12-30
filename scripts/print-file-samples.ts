// П5: собрать образцы печатного файла и посмотреть их глазами — книги около 40, 120 и 200 страниц и по книге на каждом из шести языков.
//   npx tsx scripts/print-file-samples.ts <папка>
// Тексты вымышленные (lib/book/pdf/print/samples.fixture.ts), базы и сети не нужно.
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { printBlock } from "../lib/book/pdf/print/block";
import { renderPrintBook } from "../lib/book/pdf/print/index";
import { langBook, photoPages, SAMPLE_LANGS, thickBook } from "../lib/book/pdf/print/samples.fixture";
import { DEFAULT_FILE_SPEC as SPEC } from "../lib/print/types";

export interface Sample {
  name: string;
  note: string;
  files: [string, Buffer][];
}

export async function samples(): Promise<Sample[]> {
  const out: Sample[] = [];
  const add = async (name: string, input: Parameters<typeof renderPrintBook>[0]) => {
    const f = await renderPrintBook(input, SPEC, "0a1b2c3d");
    const kb = (b: Buffer) => Math.round(b.length / 1024);
    out.push({ name, note: `${JSON.stringify(f.pages)} корешок ${f.spineMm} мм, фото ${f.photos}, мелких ${f.photosSmall}, блок ${kb(f.block)} КБ, обложка ${kb(f.cover)} КБ, ${f.ms} мс`, files: [["block", f.block], ["cover", f.cover]] });
    return f.pages.total;
  };
  // толщина книги растёт ровно: по двум точкам находим, во сколько раз удлинить рассказы
  const [a, b] = [await add("proba-5", await thickBook(5)), await add("proba-15", await thickBook(15))];
  out.length = 0;
  for (const pages of [40, 120, 200]) await add(`kniga-${pages}`, await thickBook(Math.max(1, Math.round(5 + ((pages - a) * 10) / (b - a)))));
  for (const lang of SAMPLE_LANGS) await add(`lang-${lang}`, langBook(lang));
  const photo = await printBlock(await photoPages(), SPEC, "Photo");
  out.push({ name: "foto", note: `${JSON.stringify(photo.pages)} фото ${photo.photos}, мелких ${photo.photosSmall}`, files: [["block", photo.pdf]] });
  return out;
}

const dir = process.argv[2];
if (dir && path.basename(process.argv[1] ?? "").startsWith("print-file-samples")) {
  void samples().then((all) => {
    mkdirSync(dir, { recursive: true });
    for (const s of all) {
      for (const [part, body] of s.files) writeFileSync(path.join(dir, `${s.name}-${part}.pdf`), body);
      console.log(`${s.name}: ${s.note}`);
    }
  });
}
