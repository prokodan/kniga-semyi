// Ц7 (флаг centers_v1): баланс, счета, подарки, община, допы. Ключи — cm.*, те же, что в ru.
import type { centersMoney as RU } from "../ru/centers-money";

export const centersMoney: Record<keyof typeof RU, string> = {};
