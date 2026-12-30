// Ф1 (#2166): снимок семьи → два файла книги. Сервер телефону не верит: формат — по байтам, поворот — по EXIF, метаданные (место съёмки, время,
// камера) не переносятся ни в один файл, пропорции и содержание не меняются. Без server-only — тест гоняет на настоящих байтах.
import { PHOTO_MAX_SIDE } from "./types";
import { PHOTO_MIN_SIDE } from "./rules";

/** Для экрана: 2× ширины колонки книги на телефоне */
export const SCREEN_MAX_SIDE = 1_400;
const MAX_PIXELS = 60_000_000;

export type PhotoFiles =
  | { ok: true; screen: Buffer; print: Buffer; width: number; height: number }
  /** bad_photo — не открывается или не JPEG / PNG (в том числе HEIC); too_small — для книги не годится */
  | { ok: false; code: "bad_photo" | "too_small" };

const isJpeg = (b: Uint8Array) => b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
const isPng = (b: Uint8Array) => b.length > 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47;

export async function photoFiles(bytes: Uint8Array): Promise<PhotoFiles> {
  if (!isJpeg(bytes) && !isPng(bytes)) return { ok: false, code: "bad_photo" };
  const sharp = (await import("sharp")).default;
  try {
    // failOn "truncated": оборванный по дороге файл — не фото с серой полосой внизу
    const upright = await sharp(bytes, { limitInputPixels: MAX_PIXELS, failOn: "truncated" })
      .rotate()
      .resize({ width: PHOTO_MAX_SIDE, height: PHOTO_MAX_SIDE, fit: "inside", withoutEnlargement: true })
      .flatten({ background: "#ffffff" })
      .toColourspace("srgb")
      .raw()
      .toBuffer({ resolveWithObject: true });
    const { width, height, channels } = upright.info;
    if (Math.min(width, height) < PHOTO_MIN_SIDE) return { ok: false, code: "too_small" };
    const base = () => sharp(upright.data, { raw: { width, height, channels } });
    const print = await base().jpeg({ quality: 88, mozjpeg: true }).toBuffer();
    const screen = await base()
      .resize({ width: SCREEN_MAX_SIDE, height: SCREEN_MAX_SIDE, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 78, mozjpeg: true })
      .toBuffer();
    return { ok: true, screen, print, width, height };
  } catch {
    return { ok: false, code: "bad_photo" };
  }
}
