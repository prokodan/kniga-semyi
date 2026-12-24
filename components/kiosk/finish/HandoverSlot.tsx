"use client";
import type { BookPlan } from "@/lib/types";

// Ц2: пустое место на экране «Готово» планшета. Код для семьи пишет Ц6 (docs/v3/CENTERS.md §7, §12.3); экран «Готово» — Ц4, он ставит
// блок по имени. Имя, путь и пропсы не трогаем.
export interface HandoverSlotProps {
  /** Книга, которую только что записывали. Ссылку семьи (/f/…) сюда не передаём: планшету она не нужна */
  familyId: string;
  /** «Семье сейчас» — код показывается сразу; иначе — по кнопке */
  plan: BookPlan;
  /** Экран закрывается сам, код гаснет вместе с ним */
  onDone: () => void;
}

export function HandoverSlot({ familyId, plan, onDone }: HandoverSlotProps) {
  void [familyId, plan, onDone];
  return null;
}
