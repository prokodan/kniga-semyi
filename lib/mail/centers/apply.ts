// Письма центров: заявка принята, центр подтверждён, заявку отклонили. Файл ведёт Ц3 (docs/v3/CENTERS.md §14.1), Ц2 положил его пустым.
// Новое письмо — ключ и тексты на 6 языках, как в ./team.ts. Порт, превью в админке и проверки подхватят его сами.
import type { CenterText } from "./types";

export const APPLY = {} as const satisfies Record<string, CenterText>;
