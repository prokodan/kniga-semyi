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
import { crossBorderState, CROSS_BORDER_VERSION, crossBorderVersionOk, type CrossBorderState } from "./cross-border";
import { getVercelEnv } from "@/lib/env";
import { needsCrossBorder } from "@/lib/ai/region-policy";
import { DEFAULT_DATA_REGION, REGIONS } from "@/lib/regions";
import { flagFor } from "@/lib/source-flag";
import type { Family } from "@/lib/types";

export { agreesWord, CONSENT_UI, consentCheckbox, hasRecordingConsent, isAgreed, type ConsentGender, type ConsentMethod, type FamilyConsent } from "./rules";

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

/** Настоящий сайт: черновой текст второго согласия здесь не принимаем и не считаем (./cross-border.ts). */
const realSite = () => getVercelEnv() === "production";

/** #1715: разрешила ли семья передавать данные за рубеж. База не ответила — «нет»: лучше подождать, чем отправить без согласия. */
export async function crossBorderConsent(familyId: string): Promise<CrossBorderState> {
  return crossBorderState(await familyConsents(familyId), realSite());
}

/** Можно ли сейчас показывать и принимать второе согласие: на настоящем сайте — только опубликованный текст. */
export const crossBorderPublished = (): boolean => crossBorderVersionOk(CROSS_BORDER_VERSION, realSite());

/** Записать второе согласие (за всю семью). Текст ещё черновик, а сайт настоящий — отказ: null. */
export async function giveCrossBorder(familyId: string, method: ConsentMethod): Promise<FamilyConsent | null> {
  if (!crossBorderPublished()) return null;
  return getConsentStore().add({ family_id: familyId, storyteller_id: null, kind: "cross_border", method, policy_version: legalVersions().policy_version, consent_version: CROSS_BORDER_VERSION });
}

/** Отозвать второе согласие — новой строкой. Отзыв принимаем всегда, что бы ни было с текстом. */
export async function withdrawCrossBorder(familyId: string, method: ConsentMethod): Promise<FamilyConsent> {
  return getConsentStore().add({ family_id: familyId, storyteller_id: null, kind: "cross_border", action: "withdrawn", method, policy_version: legalVersions().policy_version, consent_version: CROSS_BORDER_VERSION });
}

/**
 * #1715 (флаг consent_v3): спрашивать ли семью о передаче данных за рубеж и что она решила.
 *  must — книга хранится там, где весь ИИ зарубежный (kz1): без согласия запись не открываем;
 *  ask  — книга пока в общем регионе, а страна семьи — из того региона: просим заранее, ничего не закрываем.
 * null — не спрашиваем: флаг выключен, текст ещё черновик на настоящем сайте или семья из другой страны.
 */
export interface CrossBorderAsk {
  need: "must" | "ask";
  state: CrossBorderState;
}

export async function crossBorderAsk(family: Pick<Family, "id" | "labs" | "source" | "region" | "data_region">): Promise<CrossBorderAsk | null> {
  const must = needsCrossBorder(family.data_region ?? DEFAULT_DATA_REGION);
  if (!must && !REGIONS.some((r) => needsCrossBorder(r.id) && r.countries.includes(family.region ?? ""))) return null;
  if (!crossBorderPublished() || !flagFor("consent_v3", { familyId: family.id, labs: family.labs ?? null, source: family.source })) return null;
  return { need: must ? "must" : "ask", state: await crossBorderConsent(family.id) };
}

/** Запись закрыта, пока семья не согласится: книга хранится в Казахстане, а согласия нет или его отозвали. */
export const crossBorderBlocks = (a: CrossBorderAsk | null): boolean => a?.need === "must" && a.state !== "given";
