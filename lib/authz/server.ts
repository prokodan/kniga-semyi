import "server-only";
// S1в: вход в ручку (ADR 0003 §4, слой 1) — кто пришёл (requireActor) и можно ли ему (authorize → can()).
// Ручки семьи зовут requireFamily(token, action) из app/api/_family/http.ts — тонкую обёртку над requireFamilyActor.
// Опасные действия семьи (удаление, экспорт, смена владельца, перевыпуск ссылки, участники, переезд) — requireFamilyDanger:
// ссылки мало, нужен аккаунт-владелец и код не старше 10 минут (S1б, Р6).
import { cookies } from "next/headers";
import { ADMIN_COOKIE } from "@/app/admin/ai/_lib/pin";
import { CENTER_COOKIE, centerPin } from "@/app/api/center/_lib/pin";
import { KIOSK_COOKIE, KIOSK_VOLUNTEER_COOKIE } from "@/app/api/kiosk/_lib/pin";
import { accountsOn, authService, currentAccount } from "@/lib/auth/server";
import { akncMoved, newRules } from "@/lib/centers/old-cabinet";
import { ORG_COOKIE } from "@/lib/centers/cookies";
import { AKNC } from "@/lib/centers/ids";
import { kioskByCenters } from "@/lib/centers/kiosk/tablet";
import { centersOn } from "@/lib/centers/on";
import { centersForMe } from "@/lib/centers/shown";
import { AccessError, familyIdByToken, getFamilyStore, linkByToken, type FamilyView } from "@/lib/db/access";
import { centerStore } from "@/lib/db/centers";
import { linkStore } from "@/lib/db/links";
import type { OrgRow } from "@/lib/types";
import { env } from "@/lib/env";
import { printPeople } from "@/lib/db/print/people";
import { flag } from "@/lib/flags";
import { printPartnersOn } from "@/lib/print/on";
import type { PrintPartner } from "@/lib/print/partners";
import { rodForMe } from "@/lib/rod/shown";
import { REVEAL_COOKIE } from "@/lib/privacy/reveal";
import { assertFamilyWritable } from "@/lib/regions/move/lock";
import { currentStaff, pinFallbackOn, staffGrants, staffHasSuperadmin, staffOn } from "@/lib/staff/server";
import { staffActor, staffCenterActor } from "@/lib/staff/types";
import { centerActorFrom, kioskActorFrom, pinActorUnderStaff, staffActorFrom } from "./actor";
import { can, VERDICT_MESSAGE } from "./can";
import { centerRealmActor, kioskRealmActor } from "./center-actor";
import { printRealmActor } from "./print-actor";
import { CENTER_ORG, type Actor, type FamilyAction, type FamilyRef, type Need, type OrgAction, type PartnerAction, type Verdict } from "./types";

export type Realm = "staff" | "center" | "kiosk" | "print";

/** Отказ authz: no_actor — никто не вошёл в этот раздел; остальное — вердикт can(). */
export class AuthzError extends Error {
  constructor(
    /** no_actor — никто не вошёл; off — раздела ещё нет (выключен centers_v1 или print_partners_v1), как несуществующая страница */
    readonly verdict: Exclude<Verdict, "ok"> | "no_actor" | "off",
    message: string = verdict === "no_actor" ? "Нужно войти." : verdict === "off" ? "Такой страницы нет." : VERDICT_MESSAGE[verdict],
  ) {
    super(message);
    this.name = "AuthzError";
  }
}

/** HTTP-код отказа: не вошёл или нужен код ещё раз — 401, центров нет — 404, остальное — 403. */
export function authzStatus(e: AuthzError): number {
  if (e.verdict === "off") return 404;
  return e.verdict === "no_actor" || e.verdict === "need_reauth" ? 401 : 403;
}

/**
 * Кто пришёл в раздел сотрудников / центра / киоска (или null).
 * А5-1 (staff_v1): сначала сотрудник, вошедший кодом на почту (staff), потом PIN как запасной вход (ADMIN_PIN_FALLBACK=off
 * снимает). Как только в staff есть активный суперадмин, PIN содержимого семей не открывает — только break-glass сотрудника
 * (гранты из break_glass_grants); пока суперадминов нет — PIN как раньше (иначе суперадминку не завести).
 */
export async function actorFor(realm: Realm): Promise<Actor | null> {
  const jar = await cookies();
  if (realm === "staff") {
    const st = await currentStaff();
    if (st) {
      const a = staffActor(st.row, st.row.role === "superadmin" ? await staffGrants(st.row.id) : []);
      if (a) return a.kind === "superadmin" ? { ...a, fresh: st.fresh } : a; // fresh — для orgs_paid (Ц1, §5.4)
    }
    if (!pinFallbackOn()) return null;
    const pin = staffActorFrom({ adminPin: env.adminPin(), session: jar.get(ADMIN_COOKIE)?.value, reveal: jar.get(REVEAL_COOKIE)?.value });
    if (!staffOn() || !pin) return pin;
    return (await staffHasSuperadmin()) ? pinActorUnderStaff(pin) : pin;
  }
  if (realm === "center") {
    if (centersOn()) {
      const a = await centerRealmActor(jar, () => actorFor("staff"));
      if (a) return a;
      const st = await currentStaff();
      return st ? staffCenterActor(st.row) : null;
    }
    const pin = centerActorFrom({ centerPin: centerPin(), session: jar.get(CENTER_COOKIE)?.value });
    if (pin) return pin;
    const st = await currentStaff();
    return st ? staffCenterActor(st.row) : null;
  }
  if (realm === "print") return printPartnersOn() ? printRealmActor(jar, () => actorFor("staff")) : null;
  if (centersOn()) return kioskRealmActor(jar);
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

// ── центры (Ц2, флаг centers_v1, docs/v3/CENTERS.md §5) ──

export type CenterRoleActor = Extract<Actor, { kind: "center" }>;

/** Кто открыл кабинет или планшет и какой это центр. org — строка центра: её состояние уже учтено в правах. */
export interface OrgEntry {
  actor: CenterRoleActor;
  org: OrgRow;
}

/**
 * Ф3 (закрытый показ, lib/centers/shown.ts): какой кабинет или киоск перед этим человеком — новый (on) или прежний АКНЦ, как с выключенным
 * флагом. Вошёл кто-то — решает его центр; никто не вошёл — новый вход видит только тот, кому открыты центры, а кто последним выбирал АКНЦ
 * (cookie ks_org), пока его не перевели, — прежний.
 */
export async function centerSide(realm: "center" | "kiosk"): Promise<{ on: boolean; actor: Actor | null }> {
  const actor = await actorFor(realm);
  if (!centersOn()) return { on: false, actor };
  if (realm === "kiosk") return { on: await kioskByCenters(), actor };
  if (actor) return { on: actor.kind === "center" && (await newRules(true, actor.orgId)), actor };
  if (await akncMoved().catch(() => false)) return { on: true, actor };
  return { on: (await cookies()).get(ORG_COOKIE)?.value !== AKNC && (await centersForMe()), actor };
}

/** Кто пришёл и пускают ли его: для экранов, которым нужен сам отказ (войти, подтвердить кодом, «нет такой страницы»). */
export async function orgVisit(realm: "center" | "kiosk", action: OrgAction): Promise<{ entry: OrgEntry | null; verdict: Verdict | "no_actor" | "off" }> {
  const { on, actor } = await centerSide(realm);
  if (!on) return { entry: null, verdict: "off" };
  if (actor?.kind !== "center") return { entry: null, verdict: "no_actor" };
  const org = await centerStore()?.org(actor.orgId);
  if (!org) return { entry: null, verdict: "forbidden" };
  return { entry: { actor, org }, verdict: can(actor, { action, org: { id: org.id, status: org.status } }) };
}

async function orgEntry(realm: "center" | "kiosk", action: OrgAction): Promise<OrgEntry> {
  const { entry, verdict } = await orgVisit(realm, action);
  if (verdict !== "ok") throw new AuthzError(verdict);
  return entry!;
}

/** Кабинет центра: страница или ручка новых разделов. Центр — всегда тот, где человек работает; чужого id здесь передать некуда. */
export const requireOrg = (action: OrgAction): Promise<OrgEntry> => orgEntry("center", action);

/** Планшет центра (или общий PIN киоска, пока он действует). */
export const requireTablet = (action: OrgAction): Promise<OrgEntry> => orgEntry("kiosk", action);

/** Команда: админка центров. orgs_paid — только со свежим кодом. */
export async function requireOrgsStaff(action: "orgs_view" | "orgs_manage" | "orgs_help" | "orgs_paid"): Promise<Extract<Actor, { staffId: string }>> {
  if (!centersOn()) throw new AuthzError("off");
  return (await requireActor("staff", { action })) as Extract<Actor, { staffId: string }>;
}

// ── типография (П0, флаг print_partners_v1, docs/v3/PRINT.md §5) ──

export interface PartnerEntry {
  actor: Extract<Actor, { kind: "partner" }>;
  partner: PrintPartner;
}

/** Кто пришёл в кабинет типографии и пускают ли его. Партнёр — всегда тот, где человек работает; чужого id здесь передать некуда. */
export async function printVisit(action: PartnerAction): Promise<{ entry: PartnerEntry | null; verdict: Verdict | "no_actor" | "off" }> {
  if (!printPartnersOn()) return { entry: null, verdict: "off" };
  const actor = await actorFor("print");
  if (actor?.kind !== "partner") return { entry: null, verdict: "no_actor" };
  const partner = await printPeople()?.partner(actor.partnerId);
  if (!partner) return { entry: null, verdict: "forbidden" };
  return { entry: { actor, partner }, verdict: can(actor, { action, partner: { id: partner.id, status: partner.status } }) };
}

/** Кабинет типографии: действие или ручка. Заказ дальше читают только с entry.partner.id — чужой вернёт null, ответ 404. */
export async function requirePartner(action: PartnerAction): Promise<PartnerEntry> {
  const { entry, verdict } = await printVisit(action);
  if (verdict !== "ok") throw new AuthzError(verdict);
  return entry!;
}

export type PrintStaffAction = "print_orders" | "print_partners" | "print_money" | "print_prices";

/** Команда: админка печати. print_prices — только суперадмин со свежим кодом. */
export async function requirePrintStaff(action: PrintStaffAction): Promise<Extract<Actor, { staffId: string }>> {
  if (!printPartnersOn()) throw new AuthzError("off");
  return (await requireActor("staff", { action })) as Extract<Actor, { staffId: string }>;
}

/**
 * Прежние экраны кабинета и киоска: чей это центр и можно ли action. Флаг выключен или АКНЦ не переведён (centerSide) — АКНЦ по PIN, как
 * раньше; иначе — центр того, кто вошёл. Хранилища центров нет (supabase-js без DATABASE_URL) — остаётся только общий PIN.
 */
export async function legacyOrg(realm: "center" | "kiosk", action: OrgAction): Promise<{ orgId: string } | { refused: AuthzError }> {
  const { on, actor } = centersOn() && centerStore() ? await centerSide(realm) : { on: false, actor: await actorFor(realm) };
  if (!on) {
    return actor && can(actor, { action, org: CENTER_ORG }) === "ok" ? { orgId: CENTER_ORG } : { refused: new AuthzError("no_actor") };
  }
  try {
    return { orgId: (await orgEntry(realm, action)).org.id };
  } catch (e) {
    if (e instanceof AuthzError) return { refused: e };
    throw e;
  }
}

// ── семья ──

const LINK_GONE = "Ссылка семьи не подходит. Откройте её ещё раз из сообщения.";

/**
 * Т9 (решение Данила 11.12, флаг accounts_v1): кто пришёл по ссылке — по членству, а не по ссылке.
 *   • личная ссылка участника (kind member, кабинет → «Открыть книгу») — роль этого участника; участника убрали — ссылка не подходит;
 *   • вошёл аккаунт-участник книги — его роль (владелец по ссылке семьи — владелец, соавтор — соавтор);
 *   • иначе ссылка семьи: у книги есть владелец — рассказчик (narrator), нет — переходный период, прежние права (Р7).
 * Флаг выключен или вход не настроен — ссылка, как до Т9. Сбой при проверке владельца — рассказчик (закрыто по умолчанию).
 * read есть у каждой роли, до которой можно дойти по действующей ссылке, — для него аккаунт не читаем (лёгкие ручки опроса).
 */
async function actorForLink(token: string, familyId: string, action: FamilyAction): Promise<Actor> {
  const link: Actor = { kind: "link", familyId };
  if (action === "read" || !accountsOn()) return link;
  const auth = authService();
  if (!auth.ok) return link;
  const info = await linkByToken(token).catch(() => null); // сбой — как ссылка семьи (дальше рассказчик / переходный)
  if (info?.kind === "member" && info.accountId) {
    const role = await auth.service.role(familyId, info.accountId).catch(() => null);
    if (!role) throw new AccessError("forbidden", LINK_GONE);
    const s = await currentAccount();
    return { kind: "member", familyId, role, accountId: info.accountId, fresh: Boolean(s && s.accountId === info.accountId && s.fresh) };
  }
  const member = await memberActor(familyId);
  if (member) return member;
  const owned = await auth.service.hasOwner(familyId).catch(() => true);
  return owned ? { ...link, narrator: true } : link;
}

/**
 * Кто и можно ли ему action по этой ссылке. Ц2 (centers_v1, §5.2): книгу за замком центра ссылка открыла не семье, а сотруднику, планшету или
 * общему PIN — и права у него свои: сотрудник читает и правит, планшет читает и пишет; оплаты, выгрузки и ссылок нет ни у кого из них.
 */
async function linkVerdict(token: string, familyId: string, action: FamilyAction): Promise<{ actor: Actor; verdict: Verdict; atCenter: boolean }> {
  const lock = centersOn() ? await centerStore()?.lockOf(familyId) : null;
  if (lock && (await newRules(true, lock.orgId))) {
    const { doorVisit } = await import("./center-door");
    const { actors, family } = await doorVisit(lock.orgId, familyId);
    if (!actors.length) throw new AccessError("forbidden", LINK_GONE);
    const actor = actors.find((a) => can(a, { action, family }) === "ok") ?? actors[0]!;
    return { actor, verdict: can(actor, { action, family }), atCenter: true };
  }
  const actor = await actorForLink(token, familyId, action);
  return { actor, verdict: can(actor, { action, family: { id: familyId } }), atCenter: false };
}

/** Ссылка семьи (без права). Тексты и коды ошибок — прежние (AccessError forbidden → 403), тест-сторож — server.test.ts. */
export async function familyByLink(token: string | undefined): Promise<{ actor: Actor; view: FamilyView }> {
  if (!token) throw new AccessError("forbidden", "Нужна ссылка семьи");
  const view = await getFamilyStore().getFamilyByToken(token);
  if (!view) throw new AccessError("forbidden", LINK_GONE);
  return { actor: { kind: "link", familyId: view.family.id }, view };
}

/** Ссылка + право на действие: семья целиком (страницы, ручки, которым нужны рассказчики и истории). */
export async function requireFamilyActor(token: string | undefined, action: FamilyAction): Promise<{ actor: Actor; view: FamilyView }> {
  const { view } = await familyByLink(token);
  const { actor, verdict } = await linkVerdict(token!, view.family.id, action);
  if (verdict !== "ok") throw new AuthzError(verdict);
  await assertFamilyWritable(view.family.id, action); // А6-1: идёт переезд — запись закрыта (423), чтение открыто
  return { actor, view };
}

/**
 * #1016 п. 6: то же без чтения семьи — только id (ручки интервью, конвейера, голоса, опроса главы: их домен сам читает своё).
 * Нет / неверная / отозванная ссылка, книга удаляется — AccessError forbidden с прежним текстом.
 */
export async function requireFamilyLink(token: string | null | undefined, action: FamilyAction): Promise<{ actor: Actor; familyId: string }> {
  if (!token) throw new AccessError("forbidden", "Нужна ссылка семьи");
  const familyId = await familyIdByToken(token);
  if (!familyId) throw new AccessError("forbidden", LINK_GONE);
  const { actor, verdict } = await linkVerdict(token, familyId, action);
  if (verdict !== "ok") throw new AuthzError(verdict);
  await assertFamilyWritable(familyId, action); // А6-1
  return { actor, familyId };
}

/**
 * В2a (#1487): ссылка родных «Задайте вопрос» — семья и право только задать вопрос (kin_ask). Книгу, рассказы и рассказчиков
 * эта ссылка не открывает: её токен живёт в своей таблице (kin_links), family_tokens его не знает. Нет / неверная / отозванная
 * ссылка — AccessError forbidden.
 */
export async function requireKinLink(token: string | null | undefined): Promise<{ actor: Actor; familyId: string }> {
  const { kinFamilyByToken } = await import("@/lib/db/kin");
  const hit = await kinFamilyByToken(token ?? null);
  if (!hit) throw new AccessError("forbidden", "Ссылка для вопросов не подходит. Попросите у семьи новую.");
  const actor: Actor = { kind: "kin", familyId: hit.familyId, scope: "ask" };
  const v = can(actor, { action: "kin_ask", family: { id: hit.familyId } });
  if (v !== "ok") throw new AuthzError(v);
  await assertFamilyWritable(hit.familyId, "kin_ask"); // А6-1: идёт переезд — вопрос не принимаем
  return { actor, familyId: hit.familyId };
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
 * Т10 (#1098, флаг accounts_v1): что показывать на экранах оплаты и покупок (тариф, оплата, допы, добавить язык).
 * ok — кнопки как раньше (флаг выключен, книга без владельца — переходный период, владелец вошёл); иначе — тёплый текст
 * «оплату делает владелец книги — <маска почты>» без кнопок и цен «купить» (рассказчик по ссылке, читатель, соавтор).
 * Сервер и так отвечает 403 need_owner на оплату по такой ссылке — это только честный экран до нажатия, не защита.
 * Сбой проверки — ok: кнопки как раньше, а отказ даст сервер.
 */
export type PayGate = { ok: true } | { ok: false; masked: string | null };

export async function payGate(token: string, familyId: string): Promise<PayGate> {
  if (!accountsOn()) return { ok: true };
  const auth = authService();
  if (!auth.ok) return { ok: true };
  try {
    const { verdict, atCenter } = await linkVerdict(token, familyId, "pay");
    if (atCenter && verdict !== "ok") return { ok: false, masked: null };
    if (verdict !== "need_owner") return { ok: true };
    const n = await auth.service.ownerNotice(familyId).catch(() => null);
    return { ok: false, masked: n?.masked ?? null };
  } catch (e) {
    if (!(e instanceof AccessError)) console.error("[authz] экран оплаты:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return { ok: true };
  }
}

/**
 * Т10 (#1099): может ли открывшая ссылку роль записывать и править книгу. false — «читатель» (личная ссылка участника или
 * вход читателя): хаб и запись показывают спокойный режим «читаю и слушаю». Флаг выключен, сбой — true (как до Т10).
 */
export async function canWriteHere(token: string, familyId: string): Promise<boolean> {
  if (!accountsOn()) return true;
  const auth = authService();
  if (!auth.ok) return true;
  try {
    return (await linkVerdict(token, familyId, "record")).verdict === "ok";
  } catch {
    return true;
  }
}

/**
 * Р3б (флаг family_tree, ROD.md §4): кто по этой ссылке видит древо семьи. null — никто: слой не собираем.
 *   • вошёл участник книги — его роль (владелец, соавтор, читатель); переключатель рассказчика ему ничего не прибавляет;
 *   • не участник, ссылка семьи — рассказчик: только если владелец ЭТОЙ книги включил «показывать рассказчику древо семьи»;
 *   • личная ссылка участника без его входа и ссылка центра (kiosk) — никто: переключатель — только про ссылку семьи;
 *   • книга без владельца, вход выключен, флаг выключен, любой сбой — никто.
 */
export async function treeFamilyActor(token: string | null | undefined): Promise<{ familyId: string; actor: Actor } | null> {
  if (!token || !accountsOn() || !flag("family_tree")) return null;
  try {
    const familyId = await familyIdByToken(token);
    const auth = authService();
    if (!familyId || !auth.ok) return null;
    const member = await memberActor(familyId);
    if (member) return can(member, { action: "tree_family", family: { id: familyId } }) === "ok" ? { familyId, actor: member } : null;
    if ((await linkByToken(token))?.kind !== "family") return null;
    const [owner, by] = [await auth.service.bookOwner(familyId), await linkStore()?.narratorTreeBy(familyId)];
    const actor: Actor = { kind: "link", familyId, narrator: Boolean(owner) };
    return can(actor, { action: "tree_family", family: { id: familyId, narratorTree: Boolean(owner && by === owner) } }) === "ok" ? { familyId, actor } : null;
  } catch (e) {
    if (!(e instanceof AccessError)) console.error("[authz] древо семьи:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return null;
  }
}

/**
 * Р5б (флаг rod_v1, ROD.md §4): кто по этой ссылке видит Род книги. Только вошедший владелец или соавтор этой книги: сама ссылка (семьи,
 * личная, центра) права не даёт и переключателя не имеет. Читатель, рассказчик, флаг или вход выключены, любой сбой — null.
 */
export async function rodActor(token: string | null | undefined): Promise<{ familyId: string; actor: Actor } | null> {
  if (!token || !accountsOn() || !(await rodForMe())) return null;
  try {
    const familyId = await familyIdByToken(token);
    const member = familyId ? await memberActor(familyId) : null;
    return familyId && member && can(member, { action: "rod_read", family: { id: familyId } }) === "ok" ? { familyId, actor: member } : null;
  } catch (e) {
    if (!(e instanceof AccessError)) console.error("[authz] древо Рода:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return null;
  }
}

/**
 * Опасное действие семьи (#978): нужен владелец-аккаунт и свежий код. Ссылки мало — без аккаунта need_owner (403),
 * владелец с кодом старше 10 минут — need_reauth (401: экран «подтвердите кодом», purpose reauth в /api/auth/code).
 * Вызывать вместо requireFamily в ручках удаления, экспорта, смены владельца, перевыпуска ссылки владельцем (S2d, S4a).
 */
export async function requireFamilyDanger(token: string | undefined, action: FamilyAction): Promise<{ actor: Actor; view: FamilyView }> {
  const { actor: link, view } = await familyByLink(token);
  // без флага accounts_v1 actorForLink — ссылка; с ним — тот же разбор, что у requireFamilyActor (Т9)
  const member = (await memberActor(view.family.id)) ?? (action === "read" ? link : null);
  const { actor, verdict } = member
    ? { actor: member, verdict: can(member, { action, family: { id: view.family.id } }) }
    : await linkVerdict(token!, view.family.id, action);
  if (verdict !== "ok") throw new AuthzError(verdict);
  await assertFamilyWritable(view.family.id, action); // А6-1
  return { actor, view };
}

/** То же по id семьи — для кабинета аккаунта (/account), где ссылки нет. */
export async function requireMemberAction(familyId: string, action: FamilyAction): Promise<Actor> {
  const actor = authorize(await memberActor(familyId), { action, family: { id: familyId } });
  await assertFamilyWritable(familyId, action); // А6-1
  return actor;
}

/**
 * В2b (#1485, флаг book_editions): родной по ссылке «Расскажите о…» (voice_links, свой токен — не ссылка семьи). Право одно —
 * voice_add («записать свой голос»); книга, истории, оплата по этой ссылке закрыты (can: relative). Ссылка отозвана / неверная —
 * AccessError; книга переезжает — запись закрыта, как у ссылки семьи (А6-1). Флаг проверяет ручка: ей нужна семья.
 */
export async function requireVoiceLink(token: string | null | undefined): Promise<{ actor: Actor; familyId: string; linkId: string }> {
  const { resolveVoiceLink } = await import("@/lib/voices/server");
  const link = await resolveVoiceLink(token ? String(token) : null);
  if (!link) throw new AccessError("forbidden", LINK_GONE);
  const actor: Actor = { kind: "relative", familyId: link.familyId, linkId: link.linkId };
  const v = can(actor, { action: "voice_add", family: { id: link.familyId } });
  if (v !== "ok") throw new AuthzError(v);
  await assertFamilyWritable(link.familyId, "record");
  return { actor, familyId: link.familyId, linkId: link.linkId };
}
