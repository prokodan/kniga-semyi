// Письма центров: передача книги семье, напоминания, закрытие центра. Файл ведёт Ц6 (docs/v3/CENTERS.md §14.1), Ц2 положил его пустым.
// Новое письмо — ключ и тексты на 6 языках, как в ./team.ts. Порт, превью в админке и проверки подхватят его сами.
import type { CenterText } from "./types";

export const HANDOVER = {} as const satisfies Record<string, CenterText>;
