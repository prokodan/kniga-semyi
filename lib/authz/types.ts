// S1в (ADR 0003 §2 и §4, AUTH.md §7): кто пришёл (Actor) и что он хочет сделать (Need). Чистые типы — без окружения.
//
// Сегодня роли берутся так (путь к аккаунтам — docs/AUTHZ.md §5):
//   link        — ссылка семьи с токеном (families / family_tokens). Т9 (решение Данила 11.12, флаг accounts_v1): у книги с
//                 владельцем ссылка — роль «рассказчик» (narrator: чтение, запись, правки); у книги без владельца — как раньше,
//                 права редактора (Р7, переходный период — пока книгу не привяжут к аккаунту);
//   member      — аккаунт в семье (family_members, S1б, флаг accounts_v1); fresh — код не старше 10 минут;
//   center      — CENTER_PIN → администратор центра; KIOSK_PIN → волонтёр (одна организация — АКНЦ);
//   operator    — сотрудник поддержки: staff.role = support (А5-1, флаг staff_v1, вход кодом на почту);
//   lab         — сотрудник «Лаборатории»: staff.role = lab (А5-1) — обезличенные панели и инструменты команды, без семей;
//   superadmin  — ADMIN_PIN (запасной вход) или staff.role = superadmin (А5-1); grants — семьи, открытые по break-glass:
//                 без staff_v1 — cookie ks_reveal (А1е, 15 мин), с staff_v1 — подтверждённые гранты break_glass_grants (60 мин);
//   relative    — В2b (#1485, флаг book_editions): родной по ссылке «Расскажите о…» (voice_links) — только записать свой голос
//                 (relative_actions); к книге, историям, оплате и всему остальному семьи — нет;
//   system      — фоновые задачи (CRON_SECRET, служебный токен) — в таблице прав, ручки пока проверяют секрет сами;
//   kin         — В2a (#1487, флаг book_editions): ссылка для родных (kin_links, свой токен хэшем). scope ask — только
//                 «задать вопрос рассказчику» (kin_ask): ни рассказов, ни книги, ни оплаты.

export type FamilyRole = "owner" | "editor" | "viewer";
export const FAMILY_ROLES: readonly FamilyRole[] = ["owner", "editor", "viewer"];

export type OrgRole = "org_admin" | "volunteer";

/** Организация «центр» — пока одна, зашита константой (ADR 0003 §1); после А5 — orgs.id. */
export const CENTER_ORG = "aknc";

export type Actor =
  | { kind: "link"; familyId: string; narrator?: boolean }
  | { kind: "member"; familyId: string; role: FamilyRole; accountId: string; fresh: boolean }
  | { kind: "center"; orgId: string; role: OrgRole; via: "pin" | "staff"; volunteerId?: string | null }
  | { kind: "operator"; staffId: string; via: "pin" | "staff" }
  | { kind: "lab"; staffId: string; via: "staff" }
  | { kind: "superadmin"; staffId: string; via: "pin" | "staff"; grants: readonly string[] }
  | { kind: "relative"; familyId: string; linkId: string }
  | { kind: "system"; job: string }
  | { kind: "kin"; familyId: string; scope: KinScope };

/** В2a: что даёт ссылка родных. ask — задать вопрос рассказчику. */
export type KinScope = "ask";

export type ActorKind = Actor["kind"];

/** Действия над одной семьёй. */
export const FAMILY_ACTIONS = [
  "read", // книга, голос, PDF
  "record", // запись, интервью
  "edit", // правки текста, имена, решения
  "pay", // оплата, допы
  "settings", // настройки книги (не опасные)
  "manage_links", // перевыпуск ссылки семьи
  "manage_members", // участники и роли
  "transfer_owner", // смена владельца
  "export", // выгрузка книги и голоса
  "delete", // удаление книги
  "move", // перенос в другой регион
  "view_access_log", // журнал доступа семьи
  "kin_ask", // В2a: задать вопрос рассказчику по ссылке родных (только она)
  "kin_manage", // В2a: ссылка родных и модерация их вопросов (владелец книги; у книги без владельца — ссылка семьи)
  "tree_family", // Р3б: слой «семья» — древо из книг владельца (какие книги с именами, решает lib/tree/family-layer.ts)
  "rod_read", // Р5б: слой «Род» этой книги — владелец и соавтор; читателю, рассказчику и ссылкам — ни имён, ни числа
  "rod_manage", // Р5б: пригласить, подтвердить, исключить, выйти, сменить режим показа (опасное: владелец со свежим кодом)
] as const;
export type FamilyAction = (typeof FAMILY_ACTIONS)[number];

/** Действия внутри организации (кабинет центра, киоск). */
export const ORG_ACTIONS = [
  "org_view", // кабинет: сводка, семьи, очередь
  "org_archive", // архив (только семьи с archive_consent — фильтр в данных)
  "org_manage", // волонтёры, настройки организации
  "kiosk", // работа на планшете: новые семьи, очередь дня, сессия записи
] as const;
export type OrgAction = (typeof ORG_ACTIONS)[number];

/** Действия сервиса (админка). Содержимого семей не дают — для него read с грантом break-glass. */
export const SERVICE_ACTIONS = [
  "service_view", // обезличенные панели: ИИ, расходы, качество, семьи по коротким id
  "service_manage", // настройки ИИ, голос, проверки качества, отзывы, пересборка глав
  "refund", // возврат заказа
  "open_grant", // break-glass: раскрыть одну семью
  "lab", // Ф2: «Лаборатория» админки — главы сборщика, качество, носители, ИИ, голос, сказки (инструменты команды)
  "approve_grant", // А5-1: подтвердить break-glass другого суперадмина (или свой — если суперадмин один, через 10 мин)
  "staff_manage", // А5-1: сотрудники и роли
  "platform_manage", // А5-1: провайдеры (ИИ, оплата, почта) и регион по умолчанию по стране
] as const;
export type ServiceAction = (typeof SERVICE_ACTIONS)[number];

/**
 * В2b: действия родного по ссылке «Расскажите о…» — отдельный список, а не столбец FAMILY_ACTIONS: ни одна роль семьи их не
 * получает «по наследству», а родной не получает ни одного действия семьи.
 */
export const RELATIVE_ACTIONS = [
  "voice_add", // записать свой голос в главу «Голоса семьи» (и удалить свою запись — по ключу записи)
] as const;
export type RelativeAction = (typeof RELATIVE_ACTIONS)[number];

export type Action = FamilyAction | OrgAction | ServiceAction | RelativeAction;

/** Семья как ресурс: orgId и archiveConsent нужны только центру, narratorTree (families.narrator_tree_by) — рассказчику по ссылке. */
export type FamilyRef = { id: string; orgId?: string | null; archiveConsent?: boolean; narratorTree?: boolean };

export type Need =
  | { action: FamilyAction; family: FamilyRef }
  | { action: RelativeAction; family: FamilyRef }
  | { action: OrgAction; org: string }
  | { action: ServiceAction };

/**
 * ok — можно; need_owner — нужен вход владельца книги; need_reauth — владелец, но нужен код ещё раз (10 мин);
 * need_grant — суперадмину нужен открытый break-glass на эту семью; forbidden — роли не хватает.
 */
export type Verdict = "ok" | "need_owner" | "need_reauth" | "need_grant" | "forbidden";
