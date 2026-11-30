import "server-only";
// #414 п. 6 (флаг family_review): «семья подтвердила» на сервере. Один вход для всех видов решений — блок «Решения»
// (волна 3e) добавит свои виды сюда, кнопка и ручка останутся прежними.
import { entityService } from "@/lib/entities";
import type { DecisionRef } from "./shared";

export type { DecisionRef } from "./shared";
export { CONFIRMED_LABEL, ENTITY_CONFIRM_LABEL } from "./shared";

export interface Confirmed {
  ref: DecisionRef;
  /** Подтверждённое — как его теперь показывать (запись словаря и т. п.) */
  value: unknown;
}

/** Семья подтвердила: отметить «проверено семьёй» без правки. Повтор — без ошибки (уже подтверждено). */
export async function confirmByFamily(familyId: string, ref: DecisionRef): Promise<Confirmed> {
  switch (ref.type) {
    case "entity":
      return { ref, value: await entityService().confirm(familyId, ref.id) };
  }
}
