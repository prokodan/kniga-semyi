// S1в (ADR 0003 §2 и §4, AUTH.md §7): кто пришёл (Actor) и что он хочет сделать (Need). Чистые типы — без окружения.
//
// Сегодня роли берутся так (путь к аккаунтам — docs/AUTHZ.md §5):
//   link        — ссылка семьи с токеном (families / family_tokens). Т9 (решение Данила 11.12, флаг accounts_v1): у книги с
//                 владельцем ссылка — роль «рассказчик» (narrator: чтение, запись, правки); у книги без владельца — как раньше,
//                 права редактора (Р7, переходный период — пока книгу не привяжут к аккаунту);
//   member      — аккаунт в семье (family_members, S1б, флаг accounts_v1); fresh — код не старше 10 минут;
//   center      — центр (Ц1, docs/v3/CENTERS.md §5): руководитель и сотрудник — аккаунт из org_members; планшет и волонтёр — cookie
//                 планшета и открытый день; админский режим — сотрудник команды; CENTER_PIN / KIOSK_PIN — только АКНЦ, как раньше;
//   operator    — сотрудник поддержки: staff.role = support (А5-1, флаг staff_v1, вход кодом на почту);
//   lab         — сотрудник «Лаборатории»: staff.role = lab (А5-1) — обезличенные панели и инструменты команды, без семей;
//   superadmin  — ADMIN_PIN (запасной вход) или staff.role = superadmin (А5-1); grants — семьи, открытые по break-glass:
//                 без staff_v1 — cookie ks_reveal (А1е, 15 мин), с staff_v1 — подтверждённые гранты break_glass_grants (60 мин);
//   relative    — В2b (#1485, флаг book_editions): родной по ссылке «Расскажите о…» (voice_links) — только записать свой голос
//                 (relative_actions); к книге, историям, оплате и всему остальному семьи — нет;
//   system      — фоновые задачи (CRON_SECRET, служебный токен) — в таблице прав, ручки пока проверяют секрет сами;
//   kin         — В2a (#1487, флаг book_editions): ссылка для родных (kin_links, свой токен хэшем). scope ask — только
//                 «задать вопрос рассказчику» (kin_ask): ни рассказов, ни книги, ни оплаты;
//   partner     — П0 (docs/v3/PRINT.md §5, флаг print_partners_v1): человек типографии (print_members) — только заказы печати своего
//                 партнёра; к семьям, книгам, центрам и админке — ничего. print_view — наш сотрудник смотрит кабинет без кнопок.

import type { PartnerStatus } from "@/lib/print/types";
import type { CenterRef, OrgStatus } from "@/lib/types";

export type FamilyRole = "owner" | "editor" | "viewer";
export const FAMILY_ROLES: readonly FamilyRole[] = ["owner", "editor", "viewer"];

/**
 * Роли в центре. org_admin и volunteer (via pin / staff) — прежние входы АКНЦ; Ц1: org_manager и org_staff — аккаунт из org_members,
 * volunteer (via tablet) — планшет с открытым днём, org_tablet — планшет без кода, org_support — админский режим команды.
 */
export type OrgRole = "org_admin" | "volunteer" | "org_manager" | "org_staff" | "org_tablet" | "org_support";
export type CenterVia = "pin" | "staff" | "account" | "tablet" | "support";

/** Центр общего PIN (CENTER_PIN, KIOSK_PIN) — АКНЦ. Другие центры по PIN не входят: их центр — в orgId роли. */
export const CENTER_ORG = "aknc";

export type Actor =
  | { kind: "link"; familyId: string; narrator?: boolean }
  | { kind: "member"; familyId: string; role: FamilyRole; accountId: string; fresh: boolean }
  | {
      kind: "center";
      orgId: string;
      role: OrgRole;
      via: CenterVia;
      volunteerId?: string | null;
      accountId?: string;
      /** Код на почту не старше 10 минут (руководитель, сотрудник) */
      fresh?: boolean;
      tabletId?: string;
      /** Книга, которую планшет записывает сейчас (org_tablets.family_id) */
      bookId?: string | null;
      /** Сотрудник команды в админском режиме. Не staffId: по полю staffId админка узнаёт своих сотрудников */
      supportId?: string;
      /** А2 (#1870): в админском режиме — суперадмин, вошедший кодом на почту; fresh — код не старше 10 минут */
      superadmin?: boolean;
    }
  | { kind: "operator"; staffId: string; via: "pin" | "staff" }
  | { kind: "lab"; staffId: string; via: "staff" }
  | { kind: "superadmin"; staffId: string; via: "pin" | "staff"; grants: readonly string[]; /** Ц1: вошёл кодом не раньше 10 минут назад */ fresh?: boolean }
  | { kind: "relative"; familyId: string; linkId: string }
  | { kind: "system"; job: string }
  | { kind: "kin"; familyId: string; scope: KinScope }
  | {
      kind: "partner";
      partnerId: string;
      role: PartnerActorRole;
      accountId?: string;
      /** Код на почту не старше 10 минут */
      fresh?: boolean;
      /** Сотрудник команды в «Открыть кабинет партнёра». Не staffId: по полю staffId админка узнаёт своих сотрудников */
      viewerId?: string;
    };

/** Руководитель и сотрудник типографии (print_members.role) и просмотр командой. */
export type PartnerActorRole = "print_manager" | "print_staff" | "print_view";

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
  // Ц1 (docs/v3/CENTERS.md §5.3)
  "kiosk_show", // «Показ» и «Чтение» на общем экране (только книги с show_screen — фильтр в данных)
  "org_books", // согласия, просьба о доступе, передача семье, «Да, это семья»
  "org_elders", // список старейшин
  "org_stats", // статистика и выгрузка (числа)
  "org_help", // обращения в команду (тема «Оплата» — только руководитель, проверяет ручка)
  "org_links", // подарочные ссылки и ссылка общины
  "org_money", // счета, баланс, допы, печать
  "org_brand", // профиль и оформление
  "org_tablets", // планшеты
  "org_people", // сотрудники
  "org_erase", // удалить книгу по просьбе рассказчика
  "org_leave", // уход центра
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
  // Ц1 (docs/v3/CENTERS.md §5.4): имён, текстов и телефонов не даёт ни одно
  "orgs_view", // заявки и список центров, числа
  "orgs_manage", // подтвердить, отклонить, настроить центр, админский режим, выключить общий PIN
  "orgs_paid", // «Оплачено», исправление баланса: суперадмин, вошедший свежим кодом; запасной PIN не подходит
  "orgs_help", // ответить на обращение, статус печати
  // П0 (docs/v3/PRINT.md §5)
  "print_orders", // заказы печати: очередь, передать, отменить, перепечатать — без цен и денег
  "print_partners", // партнёры: завести, позвать, страны, приоритет, пауза, требования к файлу; просмотр их кабинета
  "print_money", // видеть тарифы, цены, прибыль, выручку и долг партнёру
  "print_prices", // менять их: режим, тариф, прибыль, курс, доплаты, выплаты — суперадмин, вошедший свежим кодом; запасной PIN не подходит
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

/** П0: действия в кабинете типографии (/print). Своего партнёра определяет вход, чужого id передать некуда. */
export const PARTNER_ACTIONS = [
  "print_view", // заказы: список и карточка (номер, вид, страницы, тираж, срок, своя сумма)
  "print_accept", // принять новый заказ (на паузе — нельзя)
  "print_work", // остальные шаги: отказ, файл, печать, готово, отправлен, брак
  "print_file", // открыть файл книги (когда — решает fileOpen, каждое открытие в журнал)
  "print_delivery", // имя, телефон и адрес получателя (с «Готов», каждое открытие в журнал)
  "print_chat", // переписка с нами по заказу, просьба о доплате
  "print_tariff", // смотреть свой тариф и историю
  "print_offer", // предложить тариф, ответить на наш
  "print_settle", // взаиморасчёты: напечатано, к выплате
  "print_people", // сотрудники типографии (опасное: свежий код)
] as const;
export type PartnerAction = (typeof PARTNER_ACTIONS)[number];

export type Action = FamilyAction | OrgAction | ServiceAction | RelativeAction | PartnerAction;

/**
 * Семья как ресурс. center — центр книги (lib/centers/books.ts → centerOf); нет — книга ни одного центра, любой центр получит отказ.
 * ownerId — аккаунт владельца, если известен: владелец главнее строки центра (книга «у семьи», что бы ни стояло в custody).
 * narratorTree (families.narrator_tree_by) — рассказчику по ссылке.
 */
export type FamilyRef = { id: string; center?: CenterRef | null; ownerId?: string | null; narratorTree?: boolean };

/** Центр как ресурс: без состояния (строкой) его спрашивают только прежние входы АКНЦ; ролям Ц1 состояние обязательно. */
export type OrgNeed = string | { id: string; status: OrgStatus };

export type Need =
  | { action: FamilyAction; family: FamilyRef }
  | { action: RelativeAction; family: FamilyRef }
  | { action: OrgAction; org: OrgNeed }
  | { action: PartnerAction; partner: { id: string; status: PartnerStatus } }
  | { action: ServiceAction };

/**
 * ok — можно; need_owner — нужен вход владельца книги; need_reauth — владелец, но нужен код ещё раз (10 мин);
 * need_grant — суперадмину нужен открытый break-glass на эту семью; org_not_active — роль подходит, но центр ещё не подтверждён,
 * закрывается или закрыт; forbidden — роли не хватает.
 */
export type Verdict = "ok" | "need_owner" | "need_reauth" | "need_grant" | "org_not_active" | "forbidden";
