// #577 (флаг consent_v2): согласие галочкой вместо голосового — чистые правила (без server-only: их зовут и тесты, и клиент).
// Запись рассказчика разрешена, если есть согласие любого вида: прежнее голосовое (storytellers.consent_at) или галочка
// (строка family_consents — за этого рассказчика или за всю семью, storyteller_id = null).

/** Где дано согласие: start — галочка при создании книги на /start; screen — запасной экран перед страницей семьи / записью;
 * cabinet — экран второго согласия и отзыва из кабинета семьи (#1715). */
export const CONSENT_METHODS = ["start", "screen", "cabinet"] as const;
export type ConsentMethod = (typeof CONSENT_METHODS)[number];

/** Вид согласия: recording — «рассказчик знает, что рассказ записывается для семейной книги, и согласен» + обработка ПД;
 * cross_border — передача за рубеж (#1715, ./cross-border.ts). */
export type ConsentKind = "recording" | "cross_border";
/** given — дано; withdrawn — отозвано (только cross_border). */
export type ConsentAction = "given" | "withdrawn";

/** Строка `family_consents` (миграции 20261202110000, 20261226010000). */
export interface FamilyConsent {
  id: string;
  family_id: string;
  storyteller_id: string | null;
  kind: ConsentKind;
  policy_version: string;
  consent_version: string;
  method: ConsentMethod;
  action: ConsentAction;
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

/** Пол рассказчика (`storytellers.gender`, флаг storyteller_gender): f | m; не указан — null / undefined / "". */
export type ConsentGender = "f" | "m" | "" | null | undefined;

/**
 * Текст галочки согласия по роду рассказчика (аудит 04.12 п. 3.3): рассказчица — «её… согласна», рассказчик — «его…
 * согласен», пол не указан — оба варианта в скобках.
 */
export function consentCheckbox(gender?: ConsentGender): string {
  if (gender === "f") return "Рассказчица знает, что её рассказ записывается для семейной книги, и согласна";
  if (gender === "m") return "Рассказчик знает, что его рассказ записывается для семейной книги, и согласен";
  return "Рассказчик (рассказчица) знает, что его (её) рассказ записывается для семейной книги, и согласен (согласна)";
}

/** «согласен ли Иван» / «согласна ли Анна» / «согласен (согласна) ли …» — подсказка волонтёру киоска. */
export function agreesWord(gender?: ConsentGender): string {
  return gender === "f" ? "согласна" : gender === "m" ? "согласен" : "согласен (согласна)";
}

/** Тексты подписи — одни на /start и на запасном экране; галочка — consentCheckbox(пол). */
export const CONSENT_UI = {
  /** «Создавая книгу, вы соглашаетесь с [Политикой конфиденциальности] и обработкой данных» */
  noteBefore: "Создавая книгу, вы соглашаетесь с",
  noteLink: "Политикой конфиденциальности",
  /** то же на запасном экране — книга уже создана */
  screenBefore: "Продолжая, вы соглашаетесь с",
} as const;
