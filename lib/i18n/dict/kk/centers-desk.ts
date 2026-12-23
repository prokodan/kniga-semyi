// Ц8 (флаг centers_v1): админка центров, обращения, статистика. Ключи — cd.*, те же, что в ru.
import type { centersDesk as RU } from "../ru/centers-desk";

export const centersDesk: Record<keyof typeof RU, string> = {};
