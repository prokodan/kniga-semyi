// П5: картинки печатного файла — не больше точек, чем просит типография (обычно 300 на дюйм), прозрачность — на белую бумагу. Меньше — не
// увеличиваем: такие фото считаем (photosSmall), и семья видит предупреждение до оплаты.
import { dictValue, inflated, refOf, type PdfObjects, type PdfWriter } from "./raw";

/** Меньше половины нужных точек — на бумаге будет заметно. */
export const SMALL_SHARE = 0.5;
/** Чуть больше нужного не пережимаем: качество дороже нескольких килобайт */
const SPARE = 1.1;
const JPEG_QUALITY = 90;

export interface PlacedSize {
  /** Самый большой размер на бумаге, pt */
  width: number;
  height: number;
}

export interface ImageInfo {
  width: number;
  height: number;
  dpi: number;
}

export function imageInfo(src: PdfObjects, ref: number, size: PlacedSize): ImageInfo {
  const dict = src.get(ref)?.dict ?? "";
  const width = Number(dictValue(dict, "Width"));
  const height = Number(dictValue(dict, "Height"));
  if (dictValue(dict, "Subtype") !== "/Image" || !(width > 0) || !(height > 0)) throw new Error("печатный файл: рисунок не картинка");
  return { width, height, dpi: Math.min((width * 72) / size.width, (height * 72) / size.height) };
}

/** Положить картинку в печатный файл: лишние точки убрать, остальное — как есть. */
export async function putImage(out: PdfWriter, src: PdfObjects, ref: number, info: ImageInfo, maxDpi: number): Promise<number> {
  const o = src.get(ref)!;
  const mask = refOf(dictValue(o.dict, "SMask"));
  if (info.dpi <= maxDpi * SPARE && !mask) return out.copy(src, ref);
  const { default: sharp } = await import("sharp");
  const raw = (channels: 1 | 3) => ({ raw: { width: info.width, height: info.height, channels } });
  const jpeg = /\/DCTDecode/.test(o.dict);
  let picture = jpeg ? sharp(o.stream) : sharp(pixels(o.dict, inflated(o), info), raw(/\/DeviceGray/.test(dictValue(o.dict, "ColorSpace") ?? "") ? 1 : 3));
  if (mask && !jpeg) {
    const alpha = src.get(mask)!;
    const rgba = await picture.toColourspace("srgb").joinChannel(pixels(alpha.dict, inflated(alpha), info), raw(1)).png().toBuffer();
    picture = sharp(rgba).flatten({ background: "#ffffff" });
  }
  const scale = Math.min(1, maxDpi / info.dpi);
  const done = await picture
    .resize({ width: Math.max(1, Math.round(info.width * scale)), height: Math.max(1, Math.round(info.height * scale)), fit: "fill" })
    .toColourspace("srgb")
    .jpeg({ quality: JPEG_QUALITY, chromaSubsampling: "4:4:4" })
    .toBuffer({ resolveWithObject: true });
  return out.addRaw(
    `/Type /XObject\n/Subtype /Image\n/BitsPerComponent 8\n/Width ${done.info.width}\n/Height ${done.info.height}\n/ColorSpace /${done.info.channels === 1 ? "DeviceGray" : "DeviceRGB"}\n/Filter /DCTDecode`,
    done.data,
  );
}

/** Точки картинки без сжатия: у PNG внутри PDF строки лежат с предсказателем (фильтры PNG), как в самом файле. */
function pixels(dict: string, body: Buffer, info: ImageInfo): Buffer {
  const bits = Number(dictValue(dict, "BitsPerComponent") ?? 8);
  const space = dictValue(dict, "ColorSpace") ?? "";
  const channels = space === "/DeviceGray" ? 1 : space === "/DeviceRGB" ? 3 : 0;
  if (bits !== 8 || !channels) throw new Error("печатный файл: незнакомый вид картинки");
  const line = info.width * channels;
  if (body.length === line * info.height) return body;
  if (body.length !== (line + 1) * info.height) throw new Error("печатный файл: картинка повреждена");
  const out = Buffer.alloc(line * info.height);
  for (let y = 0; y < info.height; y++) {
    const filter = body[y * (line + 1)]!;
    for (let x = 0; x < line; x++) {
      const a = x >= channels ? out[y * line + x - channels]! : 0;
      const b = y ? out[(y - 1) * line + x]! : 0;
      const c = y && x >= channels ? out[(y - 1) * line + x - channels]! : 0;
      const add = filter === 1 ? a : filter === 2 ? b : filter === 3 ? (a + b) >> 1 : filter === 4 ? paeth(a, b, c) : 0;
      out[y * line + x] = body[y * (line + 1) + 1 + x]! + add;
    }
  }
  return out;
}

const paeth = (a: number, b: number, c: number): number => {
  const p = a + b - c;
  const [pa, pb, pc] = [Math.abs(p - a), Math.abs(p - b), Math.abs(p - c)];
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
};
