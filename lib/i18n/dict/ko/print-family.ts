// П0 (30.12), дальше П4: печать у семьи — цена, макет, статусы, страны (docs/v3/PRINT.md §6). Ключи — pf.*. Новые строки — сюда, на шести языках сразу.
// Перевод Claude, без вычитки носителем (#1176).
import type { printFamily as RU } from "../ru/print-family";

export const printFamily: Record<keyof typeof RU, string> = {
  "pf.state.paid": "결제 완료",
  "pf.state.printing": "인쇄 중",
  "pf.state.sent": "발송됨",
  "pf.state.delivered": "배송 완료",
  "pf.review": "가격을 확인하고 있습니다. 영업일 기준 하루 안에 답변드리겠습니다.",
  "pf.closed": "지금은 인쇄 주문을 받지 않습니다. 전자책은 평소처럼 이용하실 수 있습니다.",
  "pf.country.soon": "계신 나라의 인쇄 서비스를 준비하고 있습니다",
  "pf.country.notify": "알림 받기",
};
