// Ф1 (#2166): снимок на телефоне → JPEG до 2 500 px. Поворот применяет браузер при рисовании, метаданные (место, время, камера) на холст не
// попадают — с телефона уходит чистая картинка. Не открылось (HEIC на Android, повреждённый файл) — null: просим другой снимок, сам файл
// не отправляем никогда.
import { UPLOAD_MAX_BYTES } from "./rules";
import { PHOTO_MAX_SIDE } from "./types";

const QUALITY = [0.9, 0.82, 0.72, 0.6];

/** Размеры после сжатия: пропорции те же, маленькое не растягиваем. */
export function fitSide(width: number, height: number, max: number = PHOTO_MAX_SIDE): { width: number; height: number } {
  const k = Math.min(1, max / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * k)), height: Math.max(1, Math.round(height * k)) };
}

export async function shrinkPhoto(file: Blob): Promise<Blob | null> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    const opened = await img.decode().then(
      () => true,
      () => img.naturalWidth > 0, // большой снимок Safari иногда не отдаёт в decode(), хотя сам его показывает
    );
    if (!opened || !img.naturalWidth) return null;
    for (const side of [PHOTO_MAX_SIDE, 2_000, 1_600]) {
      const size = fitSide(img.naturalWidth, img.naturalHeight, side);
      const canvas = document.createElement("canvas");
      canvas.width = size.width;
      canvas.height = size.height;
      const c = canvas.getContext("2d");
      if (!c) return null;
      c.fillStyle = "#ffffff"; // прозрачное — на белом, как на бумаге
      c.fillRect(0, 0, size.width, size.height);
      c.drawImage(img, 0, 0, size.width, size.height);
      for (const q of QUALITY) {
        const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", q));
        if (blob && blob.type === "image/jpeg" && blob.size <= UPLOAD_MAX_BYTES) return blob;
      }
    }
    return null;
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}
