// Ц4 (флаг centers_v1): киоск и «Показ». Ключи — ki.*, те же, что в ru.
import type { centersKiosk as RU } from "../ru/centers-kiosk";

export const centersKiosk: Record<keyof typeof RU, string> = {};
