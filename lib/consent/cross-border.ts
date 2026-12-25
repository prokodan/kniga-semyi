// Ф5 (#1715): второе согласие — передача данных за рубеж. Чистые правила (без server-only: их зовут роутер ИИ, переезд и тесты).
//
// Зачем отдельно: регион kz1 хранит книгу в Казахстане, а весь ИИ — зарубежный. Без этого согласия данные семьи kz1 к нему
// не уходят (lib/ai/region-policy.ts), а книга в kz1 не переезжает.
//
// Решает ПОСЛЕДНЯЯ строка family_consents вида cross_border: дано или отозвано. Согласие действует, только если дано по
// тексту v3 и новее. Текст — ЧЕРНОВИК (docs/legal/consent-v3-draft.md): пока версия кончается на «-draft», на настоящем сайте
// такое согласие не считается — его можно пройти только на превью и в тестах. Публикует текст Данил после ответа юриста.
import type { FamilyConsent } from "./rules";

/** Версия текста второго согласия. «-draft» — юрист не проверил; после публикации — «3.0». */
export const CROSS_BORDER_VERSION: string = "3.0-draft";

export const isDraftVersion = (v: string): boolean => /-draft$/.test(v);

/** Текст этой версии семья могла принять: v3 и новее; черновик — только вне настоящего сайта (prod = false). */
export function crossBorderVersionOk(v: string, prod: boolean): boolean {
  const major = Number.parseInt(v, 10);
  return Number.isInteger(major) && major >= 3 && !(prod && isDraftVersion(v));
}

export type CrossBorderState = "none" | "given" | "withdrawn";

type Row = Pick<FamilyConsent, "kind" | "action" | "consent_version" | "created_at">;

/** Что семья решила о передаче за рубеж. В одну миллисекунду и дали, и отозвали — отозвано. Старый или черновой текст — none. */
export function crossBorderState(consents: readonly Row[], prod: boolean): CrossBorderState {
  let last: Row | null = null;
  for (const c of consents) {
    if (c.kind !== "cross_border") continue;
    const d = last ? Date.parse(c.created_at) - Date.parse(last.created_at) : 1;
    if (d > 0 || (d === 0 && c.action === "withdrawn")) last = c;
  }
  if (!last) return "none";
  if (last.action === "withdrawn") return "withdrawn";
  return crossBorderVersionOk(last.consent_version, prod) ? "given" : "none";
}
