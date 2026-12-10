import "server-only";
// S1в: вход в ручку (ADR 0003 §4, слой 1) — кто пришёл (requireActor) и можно ли ему (authorize → can()).
// Ручки семьи зовут requireFamily(token, action) из app/api/_family/http.ts — тонкую обёртку над requireFamilyActor.
// Опасные действия семьи (удаление, экспорт, смена владельца, перевыпуск ссылки, участники, переезд) — requireFamilyDanger:
// ссылки мало, нужен аккаунт-владелец и код не старше 10 минут (S1б, Р6).
import { cookies } from "next/headers";
import { ADMIN_COOKIE } from "@/app/admin/ai/_lib/pin";
import { CENTER_COOKIE, centerPin } from "@/app/api/center/_lib/pin";
import { KIOSK_COOKIE, KIOSK_VOLUNTEER_COOKIE } from "@/app/api/kiosk/_lib/pin";
import { currentAccount } from "@/lib/auth/server";
import { AccessError, getFamilyStore, type FamilyView } from "@/lib/db/access";
import { env } from "@/lib/env";
import { REVEAL_COOKIE } from "@/lib/privacy/reveal";
import { centerActorFrom, kioskActorFrom, staffActorFrom } from "./actor";
import { can, VERDICT_MESSAGE } from "./can";
import { CENTER_ORG, type Actor, type FamilyAction, type Need, type Verdict } from "./types";

export type Realm = "staff" | "center" | "kiosk";

/** Отказ authz: no_actor — никто не вошёл в этот раздел; остальное — вердикт can(). */
export class AuthzError extends Error {
  constructor(
    readonly verdict: Exclude<Verdict, "ok"> | "no_actor",
    message: string = verdict === "no_actor" ? "Нужно войти." : VERDICT_MESSAGE[verdict],
  ) {
    super(message);
    this.name = "AuthzError";
  }
}

/** HTTP-код отказа: не вошёл или нужен код ещё раз — 401, остальное — 403. */
export function authzStatus(e: AuthzError): number {
  return e.verdict === "no_actor" || e.verdict === "need_reauth" ? 401 : 403;
}

/** Кто пришёл в раздел сотрудников / центра / киоска (или null). */
export async function actorFor(realm: Realm): Promise<Actor | null> {
  const jar = await cookies();
  if (realm === "staff") {
    return staffActorFrom({ adminPin: env.adminPin(), session: jar.get(ADMIN_COOKIE)?.value, reveal: jar.get(REVEAL_COOKIE)?.value });
  }
  if (realm === "center") return centerActorFrom({ centerPin: centerPin(), session: jar.get(CENTER_COOKIE)?.value });
  return kioskActorFrom({ kioskPin: env.kioskPin(), session: jar.get(KIOSK_COOKIE)?.value, volunteerId: jar.get(KIOSK_VOLUNTEER_COOKIE)?.value });
}

/** Бросает AuthzError, если нельзя. */
export function authorize(actor: Actor | null, need: Need): Actor {
  if (!actor) throw new AuthzError("no_actor");
  const v = can(actor, need);
  if (v !== "ok") throw new AuthzError(v);
  return actor;
}

/** Не бросает: true — можно. */
export async function allowed(realm: Realm, need: Need): Promise<boolean> {
  const actor = await actorFor(realm);
  return actor !== null && can(actor, need) === "ok";
}

/** Кто пришёл + можно ли ему need. Бросает AuthzError. */
export async function requireActor(realm: Realm, need: Need): Promise<Actor> {
  return authorize(await actorFor(realm), need);
}

/** Нужды разделов по умолчанию — чтобы страницы и ручки не собирали Need руками. */
export const STAFF_VIEW: Need = { action: "service_view" };
export const CENTER_VIEW: Need = { action: "org_view", org: CENTER_ORG };
export const KIOSK_WORK: Need = { action: "kiosk", org: CENTER_ORG };

// ── семья ──

/** Гость по ссылке семьи. Тексты и коды ошибок — прежние (AccessError forbidden → 403), тест-сторож — http.test.ts. */
export async function familyByLink(token: string | undefined): Promise<{ actor: Actor; view: FamilyView }> {
  if (!token) throw new AccessError("forbidden", "Нужна ссылка семьи");
  const view = await getFamilyStore().getFamilyByToken(token);
  if (!view) throw new AccessError("forbidden", "Ссылка семьи не подходит. Откройте её ещё раз из сообщения.");
  return { actor: { kind: "link", familyId: view.family.id }, view };
}

/** Ссылка семьи + право на действие. Ссылка = права редактора (Р7): read / record / edit / pay. */
export async function requireFamilyActor(token: string | undefined, action: FamilyAction): Promise<{ actor: Actor; view: FamilyView }> {
  const found = await familyByLink(token);
  const v = can(found.actor, { action, family: { id: found.view.family.id } });
  if (v !== "ok") throw new AuthzError(v);
  return found;
}

/**
 * S3a: то же для server actions и страниц семьи, которые отвечают своим текстом, а не HTTP-кодом: семья по ссылке, если у
 * ссылки есть право на действие; нет ссылки, ссылка неверная / перевыпущена / книга удаляется, права нет — null.
 */
export async function familyForAction(token: string | null | undefined, action: FamilyAction): Promise<FamilyView | null> {
  try {
    return (await requireFamilyActor(token ? String(token) : undefined, action)).view;
  } catch (e) {
    if (e instanceof AccessError || e instanceof AuthzError) return null;
    throw e;
  }
}

/**
 * Аккаунт в семье (флаг accounts_v1): участник с ролью или null. Флаг выключен, вход не настроен, не вошёл, не участник — null.
 */
export async function memberActor(familyId: string): Promise<Actor | null> {
  const s = await currentAccount();
  if (!s) return null;
  const role = await s.service.role(familyId, s.accountId).catch(() => null);
  return role ? { kind: "member", familyId, role, accountId: s.accountId, fresh: s.fresh } : null;
}

/**
 * Опасное действие семьи (#978): нужен владелец-аккаунт и свежий код. Ссылки мало — без аккаунта need_owner (403),
 * владелец с кодом старше 10 минут — need_reauth (401: экран «подтвердите кодом», purpose reauth в /api/auth/code).
 * Вызывать вместо requireFamily в ручках удаления, экспорта, смены владельца, перевыпуска ссылки владельцем (S2d, S4a).
 */
export async function requireFamilyDanger(token: string | undefined, action: FamilyAction): Promise<{ actor: Actor; view: FamilyView }> {
  const { actor: link, view } = await familyByLink(token);
  const actor = (await memberActor(view.family.id)) ?? link;
  const v = can(actor, { action, family: { id: view.family.id } });
  if (v !== "ok") throw new AuthzError(v);
  return { actor, view };
}

/** То же по id семьи — для кабинета аккаунта (/account), где ссылки нет. */
export async function requireMemberAction(familyId: string, action: FamilyAction): Promise<Actor> {
  return authorize(await memberActor(familyId), { action, family: { id: familyId } });
}
