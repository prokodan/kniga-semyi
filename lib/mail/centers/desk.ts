// Письма центров: ответ на обращение, статус печати. Файл ведёт Ц8 (docs/v3/CENTERS.md §14.1), Ц2 положил его пустым.
// Новое письмо — ключ и тексты на 6 языках, как в ./team.ts. Порт, превью в админке и проверки подхватят его сами.
import type { CenterText } from "./types";

export const DESK = {} as const satisfies Record<string, CenterText>;
