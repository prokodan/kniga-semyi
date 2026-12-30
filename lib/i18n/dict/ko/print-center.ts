// П0 (30.12), дальше П6: печать у центра в пакете (docs/v3/PRINT.md §7). Ключи — pc.*. Новые строки — сюда, на шести языках сразу.
// Перевод Claude, без вычитки носителем (#1176).
import type { printCenter as RU } from "../ru/print-center";

export const printCenter: Record<keyof typeof RU, string> = {
  "pc.long": "패키지보다 긴 책입니다. 추가로 결제하지 않으셔도 됩니다.",
};
