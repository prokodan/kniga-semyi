import "server-only";
// #577: согласие галочкой (чат 2C-1, 07.12: голосового согласия в пути нет, флага нет). Здесь — то, что зовут страницы и ручки:
//  - recordingAllowed — сервер проверяет согласие перед приёмом записи (POST /api/stories), с флагом и без;
//  - needsConsentScreen — показать запасной экран перед страницей семьи / записью;
//  - giveConsent — записать галочку (/start или запасной экран).
import type { FamilyView } from "@/lib/db/access";
import type { Storyteller } from "@/lib/types";
import { legalVersions } from "./docs";
import { hasRecordingConsent, type ConsentMethod, type FamilyConsent } from "./rules";
import { getConsentStore } from "./store";

export { agreesWord, CONSENT_UI, consentCheckbox, hasRecordingConsent, isAgreed, type ConsentGender, type ConsentMethod, type FamilyConsent } from "./rules";

/**
 * Согласие галочкой у семьи — теперь всегда (флаг consent_v2 снят в 2C-1). Функция оставлена, пока на неё ссылаются
 * запись, страница семьи и киоск (2C-2, 2C-4, 2C-5): они уберут вызовы — и функцию можно удалить.
 * @deprecated всегда true
 */
export function consentV2(_family?: { id: string; labs?: string[] | null }): boolean {
  return true;
}

/**
 * Согласия-галочки семьи. Таблицы может ещё не быть (выкладка раньше миграции) или база не ответила — считаем,
 * что галочек нет: семья увидит запасной экран.
 */
export async function familyConsents(familyId: string): Promise<FamilyConsent[]> {
  try {
    return await getConsentStore().list(familyId);
  } catch (e) {
    console.error("[consent]", e instanceof Error ? e.message : e);
    return [];
  }
}

/**
 * Можно ли принять запись рассказчика: согласие любого вида — галочка или прежнее голосовое (семьи, созданные до 07.12,
 * и киоск, пока 2C-5 не уберёт его голосовой путь).
 */
export async function recordingAllowed(view: FamilyView, st: Pick<Storyteller, "id" | "consent_at">): Promise<boolean> {
  if (st.consent_at) return true;
  return hasRecordingConsent(st, await familyConsents(view.family.id));
}

/** У рассказчика семьи нет согласия → запасной экран /consent/<токен> перед страницей семьи и записью. */
export async function needsConsentScreen(view: FamilyView): Promise<boolean> {
  if (!view.storyteller) return false;
  return !(await recordingAllowed(view, view.storyteller));
}

/** Записать галочку согласия с текущими версиями документов. */
export async function giveConsent(familyId: string, storytellerId: string | null, method: ConsentMethod): Promise<FamilyConsent> {
  return getConsentStore().add({ family_id: familyId, storyteller_id: storytellerId, method, ...legalVersions() });
}
