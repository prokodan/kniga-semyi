// П0 (30.12), дальше П4: печать у семьи — цена, макет, статусы, страны (docs/v3/PRINT.md §6). Ключи — pf.*. Новые строки — сюда, на шести языках сразу.
// Перевод Claude, без вычитки носителем (#1176).
import type { printFamily as RU } from "../ru/print-family";

export const printFamily: Record<keyof typeof RU, string> = {
  "pf.state.paid": "Оплачено",
  "pf.state.printing": "Друкується",
  "pf.state.sent": "Надіслано",
  "pf.state.delivered": "Доставлено",
  "pf.review": "Уточнюємо ціну, відповімо за один робочий день.",
  "pf.closed": "Зараз ми не приймаємо замовлення на друк. Електронна книга доступна як завжди.",
  "pf.country.soon": "Друк у вашій країні незабаром",
  "pf.country.notify": "Повідомити мене",
};
