// Картинка сказки перед сохранением (#475). react-pdf встраивает только PNG и JPEG, поэтому:
//   • формат определяем по первым байтам, а не по тому, что сказал провайдер (художник может вернуть webp);
//   • webp перекодируем в JPEG сразу при сохранении — иначе в PDF на месте картинки осталась бы бумага;
//   • портрет 1024×1536 в PNG (≈ 3 МБ) — тоже в JPEG: PDF «Сказки 2.0» на 11 картинок не должен весить 30 МБ.
// Перекодирует sharp — явная зависимость (#522, package.json: точная версия, та же, что ставил next), сборка на Vercel
// не зависит от того, какую версию притянет next. Не загрузился — картинка сохраняется как есть: на экране она видна,
// в PDF webp останется бумажным местом (и строка в логах).
export interface TaleImage {
  imageBase64: string;
  mimeType: string;
}

export type SniffedMime = "image/png" | "image/jpeg" | "image/webp" | "image/svg+xml";

/** Формат по первым байтам: PNG, JPEG, WebP, SVG; не узнали — null. */
export function sniffMime(data: Buffer): SniffedMime | null {
  if (data.length >= 4 && data[0] === 0x89 && data.toString("latin1", 1, 4) === "PNG") return "image/png";
  if (data.length >= 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return "image/jpeg";
  if (data.length >= 12 && data.toString("latin1", 0, 4) === "RIFF" && data.toString("latin1", 8, 12) === "WEBP") return "image/webp";
  if (/^\s*(?:<\?xml[^>]*>\s*)?(?:<!--[\s\S]*?-->\s*)*<svg[\s>]/.test(data.toString("utf8", 0, 600))) return "image/svg+xml";
  return null;
}

/** PNG тяжелее — в JPEG (портрет на всю страницу); маленькие PNG не трогаем */
const PNG_TO_JPEG_BYTES = 900 * 1024;
const JPEG_QUALITY = 88;

type Encoder = (data: Buffer) => Promise<Buffer>;

async function sharpJpeg(data: Buffer): Promise<Buffer> {
  const sharp = (await import("sharp")).default;
  return sharp(data).flatten({ background: "#ffffff" }).jpeg({ quality: JPEG_QUALITY, mozjpeg: true }).toBuffer();
}

/**
 * Привести картинку к виду, который встроится в PDF: настоящий mime по байтам; webp и тяжёлый PNG → JPEG.
 * encode — для тестов (по умолчанию sharp). Ошибка перекодирования картинку не теряет — возвращаем как была.
 */
export async function pdfFriendly(img: TaleImage, encode: Encoder = sharpJpeg): Promise<TaleImage> {
  const data = Buffer.from(img.imageBase64, "base64");
  const mime = sniffMime(data) ?? img.mimeType.split(";")[0]!.trim().toLowerCase();
  const heavyPng = mime === "image/png" && data.length > PNG_TO_JPEG_BYTES;
  if (mime !== "image/webp" && !heavyPng) return mime === img.mimeType ? img : { imageBase64: img.imageBase64, mimeType: mime };
  try {
    const jpeg = await encode(data);
    return { imageBase64: jpeg.toString("base64"), mimeType: "image/jpeg" };
  } catch (e) {
    console.warn(`[tale] картинка ${mime} не перекодирована в JPEG — ${e instanceof Error ? e.message : e}`);
    return { imageBase64: img.imageBase64, mimeType: mime };
  }
}
