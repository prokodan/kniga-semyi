// П0 (30.12), дальше Ф1: фото у глав (docs/v3/PRINT.md §9). Ключи — ph.*. Новые строки — сюда, на шести языках сразу.
// Перевод Claude, без вычитки носителем (#1176).
import type { photos as RU } from "../ru/photos";

export const photos: Record<keyof typeof RU, string> = {
  "ph.title": "Bu bölümün fotoğrafı",
  "ph.add": "Fotoğraf ekleyin",
};
