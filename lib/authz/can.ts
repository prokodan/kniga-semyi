// S1в: одна чистая функция прав can(actor, need) — ADR 0003 §4, AUTH.md §7. Покрыта таблицей «роль × действие»
// (can.test.ts). Новое действие — docs/AUTHZ.md §4: строка в types.ts, правило здесь, столбец в таблице тестов.
import {
  FAMILY_ACTIONS,
  ORG_ACTIONS,
  PARTNER_ACTIONS,
  RELATIVE_ACTIONS,
  SERVICE_ACTIONS,
  type Actor,
  type FamilyAction,
  type FamilyRef,
  type FamilyRole,
  type Need,
  type OrgAction,
  type OrgNeed,
  type PartnerAction,
  type PartnerActorRole,
  type RelativeAction,
  type ServiceAction,
  type Verdict,
} from "./types";
import type { PartnerStatus } from "@/lib/print/types";
import type { OrgStatus } from "@/lib/types";

/** Опасные действия (Р6): только владелец-аккаунт и код не старше 10 минут; оператор — по обращению. */
export const DANGEROUS: ReadonlySet<FamilyAction> = new Set<FamilyAction>([
  "manage_links",
  "manage_members",
  "transfer_owner",
  "export",
  "delete",
  "move",
  "rod_manage",
]);

/** Ссылка семьи у книги без владельца — переходный период (Р7): права как раньше, включая оплату. */
const LINK_LEGACY: ReadonlySet<FamilyAction> = new Set<FamilyAction>(["read", "record", "edit", "pay", "kin_manage"]);
/**
 * Т9 (решение Данила 11.12): ссылка семьи у книги с владельцем — роль «рассказчик»: запись, чтение, правка своих историй и
 * написания имён. Оплата, приглашения, новая ссылка, удаление, экспорт — аккаунт (владелец; соавтор — без оплаты и удаления).
 */
const NARRATOR: ReadonlySet<FamilyAction> = new Set<FamilyAction>(["read", "record", "edit"]);
/** Соавтор (family_members.role = editor): всё рассказчика + опасные приглашения, новая ссылка, экспорт (со свежим кодом); видит Род этой книги. */
const COAUTHOR: ReadonlySet<FamilyAction> = new Set<FamilyAction>(["read", "record", "edit", "manage_links", "manage_members", "export", "tree_family", "rod_read"]);
/** Читатель: книга и древо семьи — из тех книг, куда он приглашён (Р3б). Рода читатель не видит (решение Данила 22.12). */
const VIEWER: ReadonlySet<FamilyAction> = new Set<FamilyAction>(["read", "tree_family"]);
/** Что может только владелец (без опасных): решает «войдите как владелец», а не «роли не хватает». */
const OWNER_ONLY: ReadonlySet<FamilyAction> = new Set<FamilyAction>(["settings", "view_access_log", "kin_manage", ...DANGEROUS]);

/** Оператор поддержки: действия без содержимого (ADR 0003 §2, AUTH.md §6–§7). */
const OPERATOR_FAMILY: ReadonlySet<FamilyAction> = new Set<FamilyAction>(["manage_links", "transfer_owner", "delete"]);
const OPERATOR_SERVICE: ReadonlySet<ServiceAction> = new Set<ServiceAction>(["service_view", "service_manage", "refund", "orgs_view", "orgs_manage", "orgs_help", "print_orders"]);
/** А5-1: сотрудник «Лаборатории» — обезличенные панели и инструменты команды; семей, денег и break-glass нет. */
const LAB_SERVICE: ReadonlySet<ServiceAction> = new Set<ServiceAction>(["service_view", "lab"]);

/**
 * П0 (docs/v3/PRINT.md §5): кто что может в кабинете типографии. Сотрудник ведёт заказы, руководитель — ещё тариф, взаиморасчёты и людей,
 * наш сотрудник только смотрит: файла книги, адреса получателя и кнопок у него нет.
 */
const PARTNER_ROLE_ALLOWS: Readonly<Record<PartnerActorRole, ReadonlySet<PartnerAction>>> = {
  print_manager: new Set<PartnerAction>(PARTNER_ACTIONS),
  print_staff: new Set<PartnerAction>(["print_view", "print_accept", "print_work", "print_file", "print_delivery", "print_chat"]),
  print_view: new Set<PartnerAction>(["print_view", "print_tariff", "print_settle"]),
};
/** Состояние партнёра — сверх роли. На паузе новых заказов не берут, начатые доводят; закрыт — только посмотреть и сверить деньги. */
export const PARTNER_STATUS_ALLOWS: Readonly<Record<PartnerStatus, ReadonlySet<PartnerAction>>> = {
  draft: new Set<PartnerAction>(["print_view", "print_tariff", "print_offer", "print_people"]),
  active: new Set<PartnerAction>(PARTNER_ACTIONS),
  paused: new Set<PartnerAction>(PARTNER_ACTIONS.filter((a) => a !== "print_accept")),
  closed: new Set<PartnerAction>(["print_view", "print_settle"]),
};

/** Фоновые задачи: конвейер, сборщик, удаление, переезд. */
const SYSTEM_FAMILY: ReadonlySet<FamilyAction> = new Set<FamilyAction>(["read", "record", "edit", "delete", "move"]);

type CenterActor = Extract<Actor, { kind: "center" }>;

/** Прежний администратор АКНЦ (CENTER_PIN, staff center): ровно то, что у него было, — новые разделы только у аккаунтов. */
const ORG_ADMIN: ReadonlySet<OrgAction> = new Set<OrgAction>(["org_view", "org_archive", "org_manage"]);
// Волонтёр с KIOSK_PIN сегодня открывает и архив киоска (/kiosk/archive): для АКНЦ так и остаётся (docs/v3/CENTERS.md §5.3).
const PIN_VOLUNTEER: ReadonlySet<OrgAction> = new Set<OrgAction>(["kiosk", "org_archive", "kiosk_show"]);
/** Ц1: волонтёр на планшете — запись и общий экран; архива с текстами нет. */
const TABLET_VOLUNTEER: ReadonlySet<OrgAction> = new Set<OrgAction>(["kiosk", "kiosk_show"]);
const TABLET: ReadonlySet<OrgAction> = new Set<OrgAction>(["kiosk_show"]);
const ORG_STAFF: ReadonlySet<OrgAction> = new Set<OrgAction>(["org_view", "org_archive", "org_manage", "org_books", "org_elders", "org_stats", "org_help"]);
/** РД-05, РД-14: деньги, ссылки, оформление, планшеты и люди — руководитель. Записывать может только планшет (kiosk — нет). */
const ORG_MANAGER: ReadonlySet<OrgAction> = new Set<OrgAction>([
  ...ORG_STAFF,
  "org_links",
  "org_money",
  "org_brand",
  "org_tablets",
  "org_people",
  "org_erase",
  "org_leave",
]);
/**
 * Админский режим команды: настроить центр; имён, книг, денег и обращений центра он не видит. org_people — только суперадмину со свежим
 * кодом (А2, #1870; правило — в onOrg): иначе оператор позвал бы вторую свою почту и вошёл бы уже сотрудником.
 */
const ORG_SUPPORT: ReadonlySet<OrgAction> = new Set<OrgAction>(["org_view", "org_manage", "org_stats", "org_brand", "org_tablets", "org_people"]);
/** Опасные действия руководителя и команды в админском режиме — код не старше 10 минут, как опасные действия семьи (Р6). */
export const ORG_DANGEROUS: ReadonlySet<OrgAction> = new Set<OrgAction>(["org_people", "org_erase", "org_leave"]);

/**
 * Ц1 (§5.5): что можно в центре по его состоянию — сверх роли. leaving: смотреть, править, передавать, выгружать, обращаться и
 * дописывать начатое; новые книги (lib/centers/create.ts требует active), ссылки, счета, планшеты и старейшины закрыты.
 */
export const ORG_STATUS_ALLOWS: Readonly<Record<OrgStatus, ReadonlySet<OrgAction>>> = {
  draft: new Set<OrgAction>(["org_view", "org_brand", "org_help"]),
  review: new Set<OrgAction>(["org_view", "org_brand", "org_help"]),
  declined: new Set<OrgAction>(["org_view", "org_help"]),
  active: new Set<OrgAction>(ORG_ACTIONS),
  // планшеты: отключить потерянный можно, пока он работает; новый не даёт завести хранилище (центр должен быть active)
  leaving: new Set<OrgAction>(["org_view", "org_archive", "org_manage", "org_books", "org_stats", "org_help", "org_people", "org_tablets", "org_erase", "org_leave", "kiosk", "kiosk_show"]),
  closed: new Set<OrgAction>(["org_view", "org_help"]),
};

function orgActions(actor: CenterActor): ReadonlySet<OrgAction> {
  switch (actor.role) {
    case "org_admin":
      return ORG_ADMIN;
    case "volunteer":
      return actor.via === "tablet" ? TABLET_VOLUNTEER : PIN_VOLUNTEER;
    case "org_tablet":
      return TABLET;
    case "org_staff":
      return ORG_STAFF;
    case "org_manager":
      return ORG_MANAGER;
    case "org_support":
      return ORG_SUPPORT;
  }
}

const isFamilyAction = (a: string): a is FamilyAction => (FAMILY_ACTIONS as readonly string[]).includes(a);
const isOrgAction = (a: string): a is OrgAction => (ORG_ACTIONS as readonly string[]).includes(a);
const isRelativeAction = (a: string): a is RelativeAction => (RELATIVE_ACTIONS as readonly string[]).includes(a);
const isPartnerAction = (a: string): a is PartnerAction => (PARTNER_ACTIONS as readonly string[]).includes(a);
const isServiceAction = (a: string): a is ServiceAction => (SERVICE_ACTIONS as readonly string[]).includes(a);

/**
 * Права внутри семьи — для ссылки и участника (то же, что can() S1б в lib/auth/roles.ts). narrator — у книги есть владелец
 * (флаг accounts_v1): ссылка = рассказчик; без него — переходный период, ссылка = прежние права редактора. tree — владелец
 * включил «показывать рассказчику древо семьи» (Р3б).
 */
export type FamilyAccess = { via: "link"; narrator?: boolean; tree?: boolean } | { via: "account"; role: FamilyRole; fresh: boolean };

export function familyVerdict(a: FamilyAccess, action: FamilyAction): Verdict {
  if (action === "kin_ask") return "forbidden"; // В2a: вопрос родных — только по ссылке родных (actor kin)
  // Р3б: древо семьи по ссылке — только у книги с владельцем и только если он включил; книги без владельца семьёй не бывают
  if (a.via === "link" && action === "tree_family") return a.narrator && a.tree ? "ok" : "need_owner";
  if (a.via === "link") return (a.narrator ? NARRATOR : LINK_LEGACY).has(action) ? "ok" : "need_owner";
  if (a.role === "owner") return DANGEROUS.has(action) && !a.fresh ? "need_reauth" : "ok";
  const allowed = a.role === "editor" ? COAUTHOR : VIEWER;
  if (allowed.has(action)) return DANGEROUS.has(action) && !a.fresh ? "need_reauth" : "ok";
  // оплата — владелец (соавтор и читатель: «войдите как владелец», а не «роли не хватает»)
  return OWNER_ONLY.has(action) || action === "pay" ? "need_owner" : "forbidden";
}

/** Книга у центра (или в его закрытом хранении): владельца-аккаунта нет. Владелец главнее строки центра (§3.4). */
const heldByCenter = (f: FamilyRef): boolean => !f.ownerId && (f.center?.custody === "center" || f.center?.custody === "closed");
const linkLocked = (f: FamilyRef): boolean => heldByCenter(f) && (f.center!.custody === "closed" || !f.center!.linkOpen);

/**
 * Ц1 (§5.2): роль центра × книга. Чужой центр, отвязанная и закрытая книга — нет. Род, родня, участники, древо, выгрузка, перенос и
 * удаление книги — только семье: сюда они не попадают ни у одной роли.
 */
function onCenterBook(actor: CenterActor, action: FamilyAction, family: FamilyRef): Verdict {
  const c = family.center;
  if (!c || c.orgId !== actor.orgId) return "forbidden";
  const custody = family.ownerId ? "family" : c.custody;
  if (custody !== "center" && custody !== "family") return "forbidden";
  const yes = (v: boolean): Verdict => (v ? "ok" : "forbidden");
  switch (actor.role) {
    case "org_admin":
      return yes(action === "read" && c.showStaff);
    case "org_manager":
    case "org_staff":
      // у центра — читать и править, у семьи — только читать; и то и другое — пока разрешён показ сотрудникам
      return yes(c.showStaff && (action === "read" || (action === "edit" && custody === "center")));
    case "volunteer":
      if (custody !== "center" || (action !== "read" && action !== "record")) return "forbidden"; // РД-07
      return yes(actor.via !== "tablet" || (Boolean(actor.bookId) && actor.bookId === family.id));
    case "org_tablet": // общий экран идёт своим путём (kiosk_show)
    case "org_support":
      return "forbidden";
  }
}

function onFamily(actor: Actor, action: FamilyAction, family: FamilyRef): Verdict {
  switch (actor.kind) {
    case "link":
      // Ц1 (§5.6): книга у центра с закрытой ссылкой и книга в закрытом хранении по ссылке семьи не открываются
      if (family.center && linkLocked(family)) return "forbidden";
      return actor.familyId === family.id ? familyVerdict({ via: "link", narrator: actor.narrator === true, tree: family.narratorTree === true }, action) : "forbidden";
    case "member":
      return actor.familyId === family.id ? familyVerdict({ via: "account", role: actor.role, fresh: actor.fresh }, action) : "forbidden";
    case "center":
      return onCenterBook(actor, action, family);
    case "operator":
      return OPERATOR_FAMILY.has(action) ? "ok" : "forbidden";
    case "lab":
      return "forbidden";
    case "superadmin":
      if (OPERATOR_FAMILY.has(action)) return "ok";
      // А5-1: «Перевезти семью» — суперадмин с причиной (содержимого не открывает; копирует задача system, А6)
      // Ц1 (§3.9): книга центра живёт в регионе центра — по одной её не возим
      if (action === "move") return heldByCenter(family) ? "forbidden" : "ok";
      if (action === "read") return actor.grants.includes(family.id.toLowerCase()) ? "ok" : "need_grant";
      return "forbidden";
    case "relative":
      return "forbidden"; // В2b: родной по ссылке «Расскажите о…» — ни одного действия семьи
    case "partner":
      return "forbidden"; // П0: типография печатает файл, а не открывает книгу семьи
    case "system":
      if (action === "move" && heldByCenter(family)) return "forbidden";
      return SYSTEM_FAMILY.has(action) ? "ok" : "forbidden";
    case "kin":
      // В2a: ссылка родных — одно право своей семьи; рассказов, книги, оплаты нет
      return actor.familyId === family.id && actor.scope === "ask" && action === "kin_ask" ? "ok" : "forbidden";
  }
}

/** В2b: «записать свой голос» — только ссылка родных этой семьи; ссылка семьи, аккаунты и сотрудники — нет. */
function onRelative(actor: Actor, _action: RelativeAction, family: FamilyRef): Verdict {
  return actor.kind === "relative" && actor.familyId === family.id ? "ok" : "forbidden";
}

function onOrg(actor: Actor, action: OrgAction, org: OrgNeed): Verdict {
  const id = typeof org === "string" ? org : org.id;
  if (actor.kind !== "center" || !id || actor.orgId !== id) return "forbidden";
  if (!orgActions(actor).has(action) || (actor.role === "org_support" && action === "org_people" && !actor.superadmin)) return "forbidden";
  // состояние центра знать обязаны все, кроме прежних входов АКНЦ (PIN и staff center): без него — закрыто
  if (typeof org === "string") return actor.via === "pin" || actor.via === "staff" ? "ok" : "forbidden";
  if (!ORG_STATUS_ALLOWS[org.status]?.has(action)) return "org_not_active";
  return (actor.role === "org_manager" || actor.role === "org_support") && ORG_DANGEROUS.has(action) && !actor.fresh ? "need_reauth" : "ok";
}

/** П0: свой партнёр × роль × состояние. Чужой — «нельзя», ручка отвечает 404. */
function onPartner(actor: Actor, action: PartnerAction, partner: { id: string; status: PartnerStatus }): Verdict {
  if (actor.kind !== "partner" || !partner.id || actor.partnerId !== partner.id) return "forbidden";
  if (!PARTNER_ROLE_ALLOWS[actor.role]?.has(action) || !PARTNER_STATUS_ALLOWS[partner.status]?.has(action)) return "forbidden";
  return action === "print_people" && !actor.fresh ? "need_reauth" : "ok";
}

function onService(actor: Actor, action: ServiceAction): Verdict {
  // Ц1 (§5.4), П0: «Оплачено» и цены печати — только сотрудник, вошедший кодом; запасной PIN не подходит
  if (action === "orgs_paid" || action === "print_prices") {
    if (actor.kind !== "superadmin" || actor.via !== "staff") return "forbidden";
    return actor.fresh ? "ok" : "need_reauth";
  }
  if (actor.kind === "superadmin") return "ok";
  if (actor.kind === "operator") return OPERATOR_SERVICE.has(action) ? "ok" : "forbidden";
  if (actor.kind === "lab") return LAB_SERVICE.has(action) ? "ok" : "forbidden";
  return "forbidden";
}

/** Можно ли actor сделать need. Неизвестное действие — forbidden (закрыто по умолчанию). */
export function can(actor: Actor, need: Need): Verdict {
  const { action } = need;
  if ("family" in need && isFamilyAction(action)) return onFamily(actor, action, need.family);
  if ("family" in need && isRelativeAction(action)) return onRelative(actor, action, need.family);
  if ("org" in need && isOrgAction(action)) return onOrg(actor, action, need.org);
  if ("partner" in need && isPartnerAction(action)) return onPartner(actor, action, need.partner);
  if (!("family" in need) && !("org" in need) && !("partner" in need) && isServiceAction(action)) return onService(actor, action);
  return "forbidden";
}

/** Тексты отказа для ответа ручки (на «вы», без технических слов). */
export const VERDICT_MESSAGE: Record<Exclude<Verdict, "ok">, string> = {
  need_owner: "Это может сделать только владелец книги. Войдите в аккаунт владельца.",
  need_reauth: "Для этого действия подтвердите вход: мы отправим код ещё раз.",
  need_grant: "Данные семьи скрыты. Откройте доступ с причиной — запись попадёт в журнал.",
  org_not_active: "Сейчас это действие для центра закрыто: центр ещё не подтверждён или закрывается.",
  forbidden: "У вашей роли нет прав на это действие.",
};
