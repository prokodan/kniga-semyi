// S1в: одна чистая функция прав can(actor, need) — ADR 0003 §4, AUTH.md §7. Покрыта таблицей «роль × действие»
// (can.test.ts). Новое действие — docs/AUTHZ.md §4: строка в types.ts, правило здесь, столбец в таблице тестов.
import {
  FAMILY_ACTIONS,
  ORG_ACTIONS,
  RELATIVE_ACTIONS,
  SERVICE_ACTIONS,
  type Actor,
  type FamilyAction,
  type FamilyRef,
  type FamilyRole,
  type Need,
  type OrgAction,
  type RelativeAction,
  type ServiceAction,
  type Verdict,
} from "./types";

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
const OPERATOR_SERVICE: ReadonlySet<ServiceAction> = new Set<ServiceAction>(["service_view", "service_manage", "refund"]);
/** А5-1: сотрудник «Лаборатории» — обезличенные панели и инструменты команды; семей, денег и break-glass нет. */
const LAB_SERVICE: ReadonlySet<ServiceAction> = new Set<ServiceAction>(["service_view", "lab"]);

/** Фоновые задачи: конвейер, сборщик, удаление, переезд. */
const SYSTEM_FAMILY: ReadonlySet<FamilyAction> = new Set<FamilyAction>(["read", "record", "edit", "delete", "move"]);

const ORG_ADMIN: ReadonlySet<OrgAction> = new Set<OrgAction>(["org_view", "org_archive", "org_manage"]);
// Волонтёр с KIOSK_PIN сегодня открывает и архив киоска (/kiosk/archive). ADR 0003 §2 говорит «архив — нет»;
// поведение не меняем в рефакторинге — сужение в А5 за флагом (docs/AUTHZ.md §6).
const VOLUNTEER: ReadonlySet<OrgAction> = new Set<OrgAction>(["kiosk", "org_archive"]);

const isFamilyAction = (a: string): a is FamilyAction => (FAMILY_ACTIONS as readonly string[]).includes(a);
const isOrgAction = (a: string): a is OrgAction => (ORG_ACTIONS as readonly string[]).includes(a);
const isRelativeAction = (a: string): a is RelativeAction => (RELATIVE_ACTIONS as readonly string[]).includes(a);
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

function onFamily(actor: Actor, action: FamilyAction, family: FamilyRef): Verdict {
  switch (actor.kind) {
    case "link":
      return actor.familyId === family.id ? familyVerdict({ via: "link", narrator: actor.narrator === true, tree: family.narratorTree === true }, action) : "forbidden";
    case "member":
      return actor.familyId === family.id ? familyVerdict({ via: "account", role: actor.role, fresh: actor.fresh }, action) : "forbidden";
    case "center": {
      const own = Boolean(family.orgId) && family.orgId === actor.orgId;
      if (!own) return "forbidden";
      if (actor.role === "org_admin") return action === "read" && family.archiveConsent === true ? "ok" : "forbidden";
      return action === "read" || action === "record" ? "ok" : "forbidden";
    }
    case "operator":
      return OPERATOR_FAMILY.has(action) ? "ok" : "forbidden";
    case "lab":
      return "forbidden";
    case "superadmin":
      if (OPERATOR_FAMILY.has(action)) return "ok";
      // А5-1: «Перевезти семью» — суперадмин с причиной (содержимого не открывает; копирует задача system, А6)
      if (action === "move") return "ok";
      if (action === "read") return actor.grants.includes(family.id.toLowerCase()) ? "ok" : "need_grant";
      return "forbidden";
    case "relative":
      return "forbidden"; // В2b: родной по ссылке «Расскажите о…» — ни одного действия семьи
    case "system":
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

function onOrg(actor: Actor, action: OrgAction, org: string): Verdict {
  if (actor.kind !== "center" || actor.orgId !== org) return "forbidden";
  return (actor.role === "org_admin" ? ORG_ADMIN : VOLUNTEER).has(action) ? "ok" : "forbidden";
}

function onService(actor: Actor, action: ServiceAction): Verdict {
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
  if (!("family" in need) && !("org" in need) && isServiceAction(action)) return onService(actor, action);
  return "forbidden";
}

/** Тексты отказа для ответа ручки (на «вы», без технических слов). */
export const VERDICT_MESSAGE: Record<Exclude<Verdict, "ok">, string> = {
  need_owner: "Это может сделать только владелец книги. Войдите в аккаунт владельца.",
  need_reauth: "Для этого действия подтвердите вход: мы отправим код ещё раз.",
  need_grant: "Данные семьи скрыты. Откройте доступ с причиной — запись попадёт в журнал.",
  forbidden: "У вашей роли нет прав на это действие.",
};
