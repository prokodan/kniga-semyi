// Фото рассказчика в браузере: открыть, ужать до JPEG ≤ 1280 px. Одно место для формы /start и карточки на планшете.
const MAX_SIDE = 1280;
const MAX_RAW = 3.5 * 1024 * 1024;

/** Готовый снимок. null — файл не открывается (#1940, #1966): просим другой, в книгу и на экран он не попадает. */
export async function pickPhoto(file: File): Promise<Blob | null> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    const opened = await img.decode().then(
      () => true,
      () => img.naturalWidth > 0, // большой снимок Safari иногда не отдаёт в decode(), хотя сам его показывает
    );
    if (!opened) return null;
    try {
      const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.naturalWidth * scale);
      canvas.height = Math.round(img.naturalHeight * scale);
      canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", 0.85));
      if (blob) return blob;
    } catch {
      // не ужался — ниже решаем, годится ли сам файл
    }
    return file.type.startsWith("image/") && file.size <= MAX_RAW ? file : null;
  } finally {
    URL.revokeObjectURL(url);
  }
}
