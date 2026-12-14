// #414 п. 6 (флаг family_review): «семья подтвердила» — одно действие для всего, что семья проверяет без правки.
// Сначала — записи словаря имён («Имя верное» / «Место верное» / «Слово верное»). Волна 5 (чат E, #452, флаг
// book_assembler): то же действие собирает блок «Решения» на странице семьи — новые виды вопроса = новые ветки `type`:
// противоречие между главами, расхождение с анкетой (#548), неразборчивое место (#428), «Рецепт семьи», показ главы.
// Без server-only: подписи и тип нужны и клиентской кнопке (components/decisions/ConfirmButton.tsx).
import type { FamilyEntityKind } from "@/lib/types";

/**
 * Виды вопросов блока «Решения» (family_decisions.kind; chapter хранится в book_chapters.review).
 * asr (чат C, флаг asr_review) — «Проверьте слово»: сомнительное место расшифровки; payload — выбранное слово.
 * recipe_v2 (Д8b, флаг family_recipe_v2) — данные блока «Рецепт семьи» (key = <рассказчик>:<n>), не вопрос семье.
 */
export const DECISION_KINDS = ["conflict", "profile", "unclear", "recipe", "chapter", "asr", "recipe_v2"] as const;
export type DecisionKind = (typeof DECISION_KINDS)[number];

/** Что решает семья. Новый вид решения — новый вариант union. */
export type DecisionRef = { type: "entity"; id: string } | { type: DecisionKind; id: string };

/**
 * Что семья может ответить. keep — «оставить как есть» (вопрос закрыт без правки); reopen — вернуть вопрос;
 * show / hide — «Рецепт семьи» в книге; stories / chapter / reset — показ главы (lib/book/level/review.ts);
 * story — «Как в рассказе» (U1, страница «Решения»): анкета рассказчика берёт значение из рассказа;
 * word — «Проверьте слово» (флаг asr_review): слово выбрано (вариант, как услышали или своё — в payload.word).
 */
export const DECISION_CHOICES = ["keep", "reopen", "show", "hide", "stories", "chapter", "reset", "story", "word"] as const;
export type DecisionChoice = (typeof DECISION_CHOICES)[number];

/** Какие ответы допустимы у вида вопроса. */
export const CHOICES_BY_KIND: Readonly<Record<DecisionKind, readonly DecisionChoice[]>> = {
  conflict: ["keep", "reopen"],
  // U1 (#770, флаг book_nav): story — «Как в рассказе»: анкету поправить по рассказу (год / место рождения)
  profile: ["keep", "reopen", "story"],
  unclear: ["keep", "reopen"],
  recipe: ["show", "hide"],
  chapter: ["stories", "chapter", "reset"],
  // чат C (флаг asr_review): «Проверьте слово» — только своим действием (lib/decisions/words-db.ts), не decideByFamily
  asr: ["word"],
  // Д8b (флаг family_recipe_v2): служебная строка блока «Рецепт семьи» (начат, пропущенные вопросы, карточка после ИИ) —
  // семья её не решает; «Не печатать» записанного рецепта — kind = recipe, как у прежнего
  recipe_v2: [],
};

export const isDecisionKind = (s: string): s is DecisionKind => (DECISION_KINDS as readonly string[]).includes(s);
export const isDecisionChoice = (s: string): s is DecisionChoice => (DECISION_CHOICES as readonly string[]).includes(s);

/** Подпись кнопки подтверждения записи словаря по её виду. */
export const ENTITY_CONFIRM_LABEL: Readonly<Record<FamilyEntityKind, string>> = {
  person: "Имя верное",
  place: "Место верное",
  word: "Слово верное",
};

/** Метка после подтверждения (и после правки семьи) — та же, что в словаре с #104. */
export const CONFIRMED_LABEL = "✓ проверено семьёй";

/** Кто решил — пишется рядом с решением о показе главы (book_chapters.review.by). */
export const FAMILY_BY = "семья";

/** Тело POST /api/families/<токен>/decisions. */
export function decisionBody(ref: DecisionRef): { action: "confirm" } & DecisionRef {
  return { action: "confirm", ...ref };
}
