// П7: все письма печати одним списком — их подхватывает lib/mail/centers/index.ts: предпросмотр и проверки языков те же, что у писем центров.
import { PRINT_FAMILY } from "./family";
import { PRINT_INVITE } from "./invite";
import { PRINT_ORDERS } from "./orders";

export const PRINT_MAIL = { ...PRINT_INVITE, ...PRINT_ORDERS, ...PRINT_FAMILY } as const;
