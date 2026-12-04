import "server-only";
// #577 (флаг consent_v2): согласие галочкой. Здесь — то, что зовут страницы и ручки:
//  - recordingAllowed — сервер проверяет согласие перед приёмом записи (POST /api/stories), с флагом и без;
//  - needsConsentScreen — показать запасной экран перед страницей семьи / записью (только с флагом);
//  - giveConsent — записать галочку (/start или запасной экран).
import type { FamilyView } from "@/lib/db/access";
import type { Storyteller } from "@/lib/types";
import { flag } from "@/lib/flags";
import { legalVersions } from "./docs";
import { hasRecordingConsent, type ConsentMethod, type FamilyConsent } from "./rules";
import { getConsentStore } from "./store";

export { agreesWord, CONSENT_UI, consentCheckbox, hasRecordingConsent, isAgreed, type ConsentGender, type ConsentMethod, type FamilyConsent } from "./rules";

/** Флаг consent_v2 у семьи. */
export function consentV2(family: { id: string; labs?: string[] | null }): boolean {
  return flag("consent_v2", { familyId: family.id, labs: family.labs ?? null });
}

/**
 * Согласия-галочки семьи. Таблицы может ещё не быть (выкладка раньше миграции) или база не ответила — считаем,
 * что галочек нет: без флага это ничего не меняет (их и не было), с флагом — семья увидит запасной экран.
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
 * Можно ли принять запись рассказчика: согласие любого вида — голосовое или галочка. Не зависит от флага: галочки
 * пишутся только с флагом, поэтому без флага правило прежнее (нужно голосовое); семья с галочкой не теряет запись,
 * если флаг ей выключат.
 */
export async function recordingAllowed(view: FamilyView, st: Pick<Storyteller, "id" | "consent_at">): Promise<boolean> {
  if (st.consent_at) return true;
  return hasRecordingConsent(st, await familyConsents(view.family.id));
}

/** С флагом: у рассказчика семьи нет согласия → запасной экран /consent/<токен> перед страницей семьи и записью. */
export async function needsConsentScreen(view: FamilyView): Promise<boolean> {
  if (!view.storyteller || !consentV2(view.family)) return false;
  return !(await recordingAllowed(view, view.storyteller));
}

/** Записать галочку согласия с текущими версиями документов. */
export async function giveConsent(familyId: string, storytellerId: string | null, method: ConsentMethod): Promise<FamilyConsent> {
  return getConsentStore().add({ family_id: familyId, storyteller_id: storytellerId, method, ...legalVersions() });
}
