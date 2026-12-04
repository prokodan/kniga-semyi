// U5 (#771): общий для древа (components/book/TreeView) и фото рассказчика на странице семьи.
// #269 / #414: фото человека древа в браузере — центр-квадрат 512 × 512 JPEG (iPhone отдаёт HEIC по 3–5 МБ; круг — обрезка
// в CSS). Общее для листа человека на древе и для фото рассказчика на странице семьи.
export async function squarePhoto(file: File): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    await img.decode();
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    const out = Math.min(512, side);
    const canvas = document.createElement("canvas");
    canvas.width = out;
    canvas.height = out;
    canvas.getContext("2d")!.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, out, out);
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", 0.85));
    if (!blob) throw new Error("toBlob");
    return blob;
  } finally {
    URL.revokeObjectURL(url);
  }
}
