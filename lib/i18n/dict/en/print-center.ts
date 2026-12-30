// П0 (30.12), дальше П6: печать у центра в пакете (docs/v3/PRINT.md §7). Ключи — pc.*. Новые строки — сюда, на шести языках сразу.
// Перевод Claude, без вычитки носителем (#1176).
import type { printCenter as RU } from "../ru/print-center";

export const printCenter: Record<keyof typeof RU, string> = {
  "pc.long": "This book is longer than the package. You do not need to pay extra.",
};
