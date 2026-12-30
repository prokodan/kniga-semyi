// П0 (30.12), дальше П2: кабинет типографии /print (docs/v3/PRINT.md §5). Ключи — pp.*. Новые строки — сюда, на шести языках сразу.
// Перевод Claude, без вычитки носителем (#1176).
import type { printPartner as RU } from "../ru/print-partner";

export const printPartner: Record<keyof typeof RU, string> = {
  "pp.title": "인쇄소 관리 화면",
  "pp.nav.orders": "주문",
  "pp.nav.tariff": "단가표",
  "pp.nav.money": "정산",
  "pp.nav.people": "직원",
  "pp.login.text": "초대 메일을 받은 이메일로 로그인하세요. 인증 코드를 보내 드립니다.",
  "pp.login.btn": "로그인",
  "pp.noseat": "이 이메일은 인쇄소 직원 목록에 없습니다. 책임자에게 초대를 요청하세요.",
  "pp.view": "파트너 화면을 보는 중입니다. 파일, 주소, 작업은 여기에서 열리지 않습니다.",
  "pp.empty": "아직 아무것도 없습니다.",
};
