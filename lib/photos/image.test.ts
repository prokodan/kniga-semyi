// Ф1 (#2166): файлы фото — по байтам: ни EXIF, ни места съёмки, поворот применён, размеры в пределах.
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { photoFiles, SCREEN_MAX_SIDE } from "./image";
import { PHOTO_MAX_SIDE } from "./types";

const picture = (width: number, height: number) => sharp({ create: { width, height, channels: 3, background: "#7a8f6a" } });
/** Снимок «с телефона»: повёрнут по EXIF и с местом съёмки */
const phone = (width: number, height: number, orientation = 6) =>
  picture(width, height)
    .jpeg()
    .withExif({
      IFD0: { Make: "TestPhone", Software: "метка-камеры" },
      IFD3: { GPSLatitudeRef: "N", GPSLatitude: "43/1 15/1 0/1", GPSLongitudeRef: "E", GPSLongitude: "76/1 54/1 0/1" },
    })
    .withMetadata({ orientation })
    .toBuffer();

const clean = async (b: Buffer) => {
  const m = await sharp(b).metadata();
  expect([m.format, m.exif, m.xmp, m.iptc, m.orientation]).toEqual(["jpeg", undefined, undefined, undefined, undefined]);
  const raw = b.toString("latin1");
  for (const mark of ["Exif", "TestPhone", "GPS", "http://ns.adobe.com"]) expect(raw.includes(mark), mark).toBe(false);
  return m;
};

describe("фото у глав: файлы", () => {
  it("телефонный снимок: стоит прямо, метаданных и места съёмки нет ни в экранном, ни в печатном файле", async () => {
    const src = await phone(1600, 1000);
    const before = await sharp(src).metadata();
    expect([before.orientation, Boolean(before.exif)]).toEqual([6, true]);
    const r = await photoFiles(src);
    if (!r.ok) throw new Error(r.code);
    expect([r.width, r.height]).toEqual([1000, 1600]);
    const [print, screen] = [await clean(r.print), await clean(r.screen)];
    expect([print.width, print.height]).toEqual([1000, 1600]);
    expect([screen.width, screen.height]).toEqual([875, SCREEN_MAX_SIDE]);
  });
  it("большой ужимается до предела, маленький не растягивается, обрывок не берём", async () => {
    const big = await photoFiles(await picture(3000, 1500).jpeg().toBuffer());
    expect(big).toMatchObject({ ok: true, width: PHOTO_MAX_SIDE, height: 1250 });
    expect(await photoFiles(await picture(640, 480).png().toBuffer())).toMatchObject({ ok: true, width: 640, height: 480 });
    expect(await photoFiles(await picture(640, 120).jpeg().toBuffer())).toEqual({ ok: false, code: "too_small" });
  });
  it("не картинка, HEIC, SVG и оборванный файл — просим другое фото", async () => {
    const heic = Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from("ftypheic")]);
    const noisy = await sharp(Buffer.from(Array.from({ length: 400 * 400 * 3 }, (_, i) => (i * 7919) % 251)), { raw: { width: 400, height: 400, channels: 3 } }).jpeg().toBuffer();
    for (const b of [Buffer.alloc(0), Buffer.from("привет"), heic, Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'/>"), noisy.subarray(0, noisy.length >> 1)]) {
      expect(await photoFiles(b)).toEqual({ ok: false, code: "bad_photo" });
    }
  });
});
