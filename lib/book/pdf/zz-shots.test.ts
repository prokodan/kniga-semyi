// ВРЕМЕННО (убрать до слияния): страницы с фото — картинками в лог CI, посмотреть глазами.
import * as mupdf from "mupdf";
import sharp from "sharp";
import { it } from "vitest";
import { DEFAULT_FILE_SPEC as SPEC } from "@/lib/print/types";
import { anyBook, fullBook, LONG, photoAt, PLACES, printedPhotos, SHAPES } from "./photos.fixture";
import { renderPrintBook } from "./print";
import { renderBook } from "./render";

const out = (name: string, data: Buffer) => {
  const b = data.toString("base64");
  const parts = Math.ceil(b.length / 6000);
  for (let i = 0; i < parts; i++) process.stdout.write(`F3SHOT ${name} ${i + 1}/${parts} ${b.slice(i * 6000, (i + 1) * 6000)}\n`);
};
async function pages(name: string, pdf: Buffer, only?: number) {
  const doc = mupdf.Document.openDocument(pdf, "application/pdf");
  const list = [...new Set(printedPhotos(pdf).map((p) => p.page))].slice(0, only);
  const tiles = await Promise.all(list.map(async (i) => sharp(Buffer.from(doc.loadPage(i).toPixmap(mupdf.Matrix.scale(1.35, 1.35), mupdf.ColorSpace.DeviceRGB, false, true).asPNG())).resize(560).png().toBuffer({ resolveWithObject: true })));
  for (let k = 0; k < tiles.length; k += 4) {
    const row = tiles.slice(k, k + 4);
    const h = Math.max(...row.map((t) => t.info.height));
    const sheet = await sharp({ create: { width: 570 * row.length, height: h, channels: 3, background: "#888" } }).composite(row.map((t, i) => ({ input: t.data, left: i * 570, top: 0 }))).jpeg({ quality: 62 }).toBuffer();
    out(`${name}-${k / 4 + 1}`, sheet);
  }
}
const S = Object.values(SHAPES);

it("снимки страниц", async () => {
  const cap = (i: number) => (i % 3 === 0 ? [LONG.ru, LONG.ko] : i % 3 === 1 ? ["Дом бабушки у реки, весна 1957 года", "강가의 할머니 집, 1957년 봄"] : []);
  const full = await Promise.all(PLACES.map((at, i) => photoAt(at, S[i % S.length]!, cap(i))));
  await pages("full", (await renderBook(fullBook(full))).pdf);
  await pages("print", (await renderPrintBook(fullBook(full), SPEC, "0a1b2c3d")).block, 4);
  for (const [i, l] of (["kk", "ko", "tr", "uk", "en"] as const).entries()) {
    const second = (["ru", "en", "kk", "ko", "tr"] as const)[i]!;
    const photos = await Promise.all((["traditions", "kin", "voices"] as const).map((at, n) => photoAt(at, S[(n + i) % 4]!, [LONG[l], LONG[second]])));
    await pages(`any-${l}`, (await renderBook(anyBook([l, second], photos))).pdf);
  }
  await new Promise((r) => setTimeout(r, 1000)); // лог успевает дописаться
}, 600_000);
