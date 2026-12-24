"use client";
import type { BookPlan } from "@/lib/types";

// Ц2: пустое место на планшете. Шаги «Кому книга» → «Согласие на запись» → «Показ сотрудникам» → «Общий экран» пишет Ц5
// (docs/v3/CENTERS.md §4.3, §4.6, §12.3); Ц4 только ставит блок по имени. Имя, путь и пропсы не трогаем.
export interface StartFlowProps {
  /** Имя рассказчика — для вопросов на экране */
  elderName: string;
  /** Книга создана на сервере вместе с ответами: дальше экран записи */
  onReady: (book: { familyId: string; plan: BookPlan }) => void;
  /** «Нет» на вопрос о записи или «Назад»: книга не создана */
  onCancel: () => void;
}

export function StartFlow({ elderName, onReady, onCancel }: StartFlowProps) {
  void [elderName, onReady, onCancel];
  return null;
}
