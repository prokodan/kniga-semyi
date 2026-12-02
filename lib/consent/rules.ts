// #577 (флаг consent_v2): согласие галочкой вместо голосового — чистые правила (без server-only: их зовут и тесты, и клиент).
// Запись рассказчика разрешена, если есть согласие любого вида: прежнее голосовое (storytellers.consent_at) или галочка
// (строка family_consents — за этого рассказчика или за всю семью, storyteller_id = null).

/** Где дано согласие: start — галочка при создании книги на /start; screen — запасной экран перед страницей семьи / записью. */
export const CONSENT_METHODS = ["start", "screen"] as const;
export type ConsentMethod = (typeof CONSENT_METHODS)[number];

/** Вид согласия: recording — «рассказчик знает, что рассказ записывается для семейной книги, и согласен» + обработка ПД. */
export type ConsentKind = "recording";

/** Строка `family_consents` (миграция 20261202110000). */
export interface FamilyConsent {
  id: string;
  family_id: string;
  storyteller_id: string | null;
  kind: ConsentKind;
  policy_version: string;
  consent_version: string;
  method: ConsentMethod;
  created_at: string;
}

export function isConsentMethod(v: unknown): v is ConsentMethod {
  return typeof v === "string" && (CONSENT_METHODS as readonly string[]).includes(v);
}

/** Есть ли у рассказчика согласие любого вида: голосовое или галочка (за него или за всю семью). */
export function hasRecordingConsent(
  storyteller: { id: string; consent_at: string | null } | null | undefined,
  consents: readonly Pick<FamilyConsent, "storyteller_id" | "kind">[],
): boolean {
  if (storyteller?.consent_at) return true;
  return consents.some((c) => c.kind === "recording" && (c.storyteller_id === null || c.storyteller_id === storyteller?.id));
}

/** Галочка на /start пришла в форме: «1» / «on» / «true». */
export function isAgreed(v: unknown): boolean {
  return typeof v === "string" && ["1", "on", "true", "yes"].includes(v.trim().toLowerCase());
}

/** Тексты галочки и подписи — одни на /start и на запасном экране. */
export const CONSENT_UI = {
  checkbox: "Рассказчик знает, что его рассказ записывается для семейной книги, и согласен",
  /** «Создавая книгу, вы соглашаетесь с [Политикой конфиденциальности] и обработкой данных» */
  noteBefore: "Создавая книгу, вы соглашаетесь с",
  noteLink: "Политикой конфиденциальности",
  /** то же на запасном экране — книга уже создана */
  screenBefore: "Продолжая, вы соглашаетесь с",
  hint: "Поставьте галочку согласия — тогда можно будет создать книгу.",
  screenHint: "Поставьте галочку согласия — тогда можно будет продолжить.",
} as const;
