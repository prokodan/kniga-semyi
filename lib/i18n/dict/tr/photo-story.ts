// П0 (30.12), дальше Ф2: рассказ по снимку (docs/v3/PRINT.md §9). Ключи — ps.*. Новые строки — сюда, на шести языках сразу.
// Перевод Claude, без вычитки носителем (#1176).
import type { photoStory as RU } from "../ru/photo-story";

export const photoStory: Record<keyof typeof RU, string> = {
  "ps.ask": "Anlatır mısınız, bu fotoğrafta ne var?",
};
