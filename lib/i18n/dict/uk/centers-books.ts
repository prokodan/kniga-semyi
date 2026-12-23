// Ц5 (флаг centers_v1): книги центра, согласия, старейшины. Ключи — cb.*, те же, что в ru.
import type { centersBooks as RU } from "../ru/centers-books";

export const centersBooks: Record<keyof typeof RU, string> = {};
