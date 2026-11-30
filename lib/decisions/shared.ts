// #414 п. 6 (флаг family_review): «семья подтвердила» — одно действие для всего, что семья проверяет без правки.
// Сейчас — записи словаря имён («Имя верное» / «Место верное» / «Слово верное»). Позже то же действие соберёт общий блок
// «Решения» на странице семьи (DECISIONS 01.12: волна 3e — противоречия дат и т. п.): новый вид = новая ветка `type`.
// Без server-only: подписи и тип нужны и клиентской кнопке (components/decisions/ConfirmButton.tsx).
import type { FamilyEntityKind } from "@/lib/types";

/** Что подтверждает семья. Новый вид решения — новый вариант union. */
export type DecisionRef = { type: "entity"; id: string };

/** Подпись кнопки подтверждения записи словаря по её виду. */
export const ENTITY_CONFIRM_LABEL: Readonly<Record<FamilyEntityKind, string>> = {
  person: "Имя верное",
  place: "Место верное",
  word: "Слово верное",
};

/** Метка после подтверждения (и после правки семьи) — та же, что в словаре с #104. */
export const CONFIRMED_LABEL = "✓ проверено семьёй";

/** Тело POST /api/families/<токен>/decisions. */
export function decisionBody(ref: DecisionRef): { action: "confirm" } & DecisionRef {
  return { action: "confirm", ...ref };
}
