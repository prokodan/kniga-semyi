// П0 (30.12), дальше П4: печать у семьи — цена, макет, статусы, страны (docs/v3/PRINT.md §6). Ключи — pf.*. Новые строки — сюда, на шести языках сразу.
// Перевод Claude, без вычитки носителем (#1176).
import type { printFamily as RU } from "../ru/print-family";

export const printFamily: Record<keyof typeof RU, string> = {
  "pf.state.paid": "Paid",
  "pf.state.printing": "Printing",
  "pf.state.sent": "Sent",
  "pf.state.delivered": "Delivered",
  "pf.review": "We are checking the price and will reply within one working day.",
  "pf.closed": "We are not taking print orders right now. Your digital book is available as usual.",
  "pf.country.soon": "Printing in your country is coming soon",
  "pf.country.notify": "Let me know",
};
