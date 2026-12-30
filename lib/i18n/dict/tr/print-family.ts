// П0 (30.12), дальше П4: печать у семьи — цена, макет, статусы, страны (docs/v3/PRINT.md §6). Ключи — pf.*. Новые строки — сюда, на шести языках сразу.
// Перевод Claude, без вычитки носителем (#1176).
import type { printFamily as RU } from "../ru/print-family";

export const printFamily: Record<keyof typeof RU, string> = {
  "pf.state.paid": "Ödendi",
  "pf.state.printing": "Baskıda",
  "pf.state.sent": "Gönderildi",
  "pf.state.delivered": "Teslim edildi",
  "pf.review": "Fiyatı netleştiriyoruz, bir iş günü içinde yanıt vereceğiz.",
  "pf.closed": "Şu anda baskı siparişi almıyoruz. Dijital kitabınız her zamanki gibi açık.",
  "pf.country.soon": "Ülkenizde baskı yakında",
  "pf.country.notify": "Bana haber verin",
};
