// П0 (30.12), дальше П4: печать у семьи — цена, макет, статусы, страны (docs/v3/PRINT.md §6). Ключи — pf.*. Новые строки — сюда, на шести языках сразу.
// Перевод Claude, без вычитки носителем (#1176).
import type { printFamily as RU } from "../ru/print-family";

export const printFamily: Record<keyof typeof RU, string> = {
  "pf.state.paid": "Төленді",
  "pf.state.printing": "Басып шығарылуда",
  "pf.state.sent": "Жіберілді",
  "pf.state.delivered": "Жеткізілді",
  "pf.review": "Бағаны нақтылап жатырмыз, бір жұмыс күні ішінде жауап береміз.",
  "pf.closed": "Қазір біз басып шығаруға тапсырыс қабылдамаймыз. Электрондық кітап әдеттегідей қолжетімді.",
  "pf.country.soon": "Сіздің еліңізде басып шығару жақында",
  "pf.country.notify": "Маған хабарлау",
};
