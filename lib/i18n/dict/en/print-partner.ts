// П0 (30.12), дальше П2: кабинет типографии /print (docs/v3/PRINT.md §5). Ключи — pp.*. Новые строки — сюда, на шести языках сразу.
// Перевод Claude, без вычитки носителем (#1176).
import type { printPartner as RU } from "../ru/print-partner";

export const printPartner: Record<keyof typeof RU, string> = {
  "pp.title": "Print partner desk",
  "pp.nav.orders": "Orders",
  "pp.nav.tariff": "Rates",
  "pp.nav.money": "Settlements",
  "pp.nav.people": "Staff",
  "pp.login.text": "Sign in with the email that received the invitation: we will send you a code.",
  "pp.login.btn": "Sign in",
  "pp.noseat": "This email is not on the print partner's staff list. Ask your manager to send an invitation.",
  "pp.view": "You are viewing the partner's desk. Files, addresses and actions are closed here.",
  "pp.empty": "Nothing here yet.",
};
