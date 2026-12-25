// Фото рассказчика в браузере — пока как в форме /start: не открылось, но маленькое и с расширением картинки — берём как есть.
const MAX_SIDE = 1280;

export async function pickPhoto(file: File): Promise<Blob | null> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", 0.85));
    if (!blob) throw new Error("toBlob");
    return blob;
  } catch {
    return file.type.startsWith("image/") && file.size <= 3.5 * 1024 * 1024 ? file : null;
  } finally {
    URL.revokeObjectURL(url);
  }
}
