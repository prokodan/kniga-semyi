// Письма центров: счёт, оплата пришла, книг осталось мало. Файл ведёт Ц7 (docs/v3/CENTERS.md §14.1), Ц2 положил его пустым.
// Новое письмо — ключ и тексты на 6 языках, как в ./team.ts. Порт, превью в админке и проверки подхватят его сами.
import type { CenterText } from "./types";

export const MONEY = {} as const satisfies Record<string, CenterText>;
