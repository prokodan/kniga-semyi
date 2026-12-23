// Ц6 (флаг centers_v1): передача книги семье и отвязка. Ключи — ch.*, те же, что в ru.
import type { centersHandover as RU } from "../ru/centers-handover";

export const centersHandover: Record<keyof typeof RU, string> = {};
