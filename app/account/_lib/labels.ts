// S2d: подписи кабинета книги — чистые функции (тест — labels.test.ts). Журнал доступа семья видит так: кто — роль, не имя
// сотрудника; когда; что сделал; причина. Коды, которых здесь нет, показываются нейтрально («действие сервиса»).
// Л11c (#1467): тексты — ключами словаря acc.* (lib/i18n/dict/*/acc.ts) на языке интерфейса; русский — дословно прежний
// (тест acc-text.test.ts сверяет его с таблицами lib/*). Таблицы *_RU ниже — для админки (она русская): берутся из ru-словаря.
import { ru } from "@/lib/i18n/dict/ru";
import type { Locale } from "@/lib/i18n/locales";
import type { Key, T } from "@/lib/i18n/translate";
import type { ReasonCode } from "@/lib/privacy/config";
import { READ_PAGES, type ReadPage } from "@/lib/privacy/reads";
import type { RefundReason } from "@/app/admin/families/_lib/refund";
import type { RefundRequestReason } from "@/lib/db/cabinet/sql";
import type { PrintStatus } from "@/lib/payments/print";

/** Кто — роль сотрудника, не имя. Неизвестная роль — «Сервис». */
const ACTOR_KEY: Record<string, Key> = {
  operator: "acc.actor.operator",
  superadmin: "acc.actor.superadmin",
  // Т10 (#1099): приглашения и снятие доступа — действия участников книги (кто именно — не показываем)
  family: "acc.actor.family",
};
export const actorText = (t: T, kind: string): string => t(ACTOR_KEY[kind] ?? "acc.actor.service");

const LOG_ACTION_KEY: Record<string, Key> = {
  reveal: "acc.log.reveal",
  refund: "acc.log.refund",
  print_stage: "acc.log.print_stage",
  // 2А (#1910): сотрудник открыл адрес доставки печатной книги / отметил вручение и стёр адрес
  print_delivery: "acc.log.print_delivery",
  print_delivered: "acc.log.print_delivered",
  reissue: "acc.log.reissue",
  // Т7а: так пишет действие «Перевыпустить ссылку» в /admin/families (REISSUE_ACTION) — раньше в журнале было «действие сервиса»
  reissue_link: "acc.log.reissue",
  manage_links: "acc.log.reissue",
  delete_request: "acc.log.delete_request",
  delete_cancel: "acc.log.delete_cancel",
  export: "acc.log.export",
  open_grant: "acc.log.open_grant",
  // А5-1 (staff_v1): break-glass — запрос, открытие на 60 минут после подтверждения, закрытие; переезд в другой регион
  grant_request: "acc.log.grant_request",
  grant_open: "acc.log.grant_open",
  grant_close: "acc.log.grant_close",
  grant_cancel: "acc.log.grant_cancel",
  move_request: "acc.log.move_request",
  // А5-2 (#1120): сотрудник смотрел данные книги в админке, пока доступ был открыт (одна запись на показ раздела)
  read: "acc.log.read",
  move_rollback: "acc.log.move_rollback",
  // Ф5 (#1717): письмо владельцу перед переездом
  move_notice: "acc.log.move_notice",
  // Т10 (#1099): журнал приглашений и доступа
  invite: "acc.log.invite",
  invite_accept: "acc.log.invite_accept",
  invite_revoke: "acc.log.invite_revoke",
  member_remove: "acc.log.member_remove",
  member_leave: "acc.log.member_leave",
  // А5-2 (#1112): владелец сменил роль участника без снятия доступа и нового приглашения
  member_role: "acc.log.member_role",
  // А2 (#1667, флаг account_nav): передача владения — начата, состоялась, отменена
  owner_transfer_ask: "acc.log.owner_transfer_ask",
  owner_transfer: "acc.log.owner_transfer",
  owner_transfer_cancel: "acc.log.owner_transfer_cancel",
  // Р5е (rod_v1): «уберите меня» — ответили просившему или закрыли просьбу (/admin/rod-requests)
  person_request: "acc.log.person_request",
  // 3А (#2065): суперадмин включил или выключил функцию одной книге (/admin/families)
  family_flag: "acc.log.family_flag",
};
/** Что сделал сотрудник; код, которого здесь нет, — нейтральное «выполнил действие сервиса». */
export const logActionText = (t: T, action: string): string => t(LOG_ACTION_KEY[action] ?? "acc.log.unknown");
/** Есть ли подпись у действия журнала (тесты). */
export const hasLogAction = (action: string): boolean => action in LOG_ACTION_KEY;

/** Причины удаления по обращению (оператор в /admin) — коды access_log.reason_code. */
export const DELETE_REASONS = ["family_request", "consent_withdrawn", "legal"] as const;
export type DeleteReason = (typeof DELETE_REASONS)[number];
const DELETE_REASON_KEY: Record<DeleteReason, Key> = {
  family_request: "acc.delReason.family_request",
  consent_withdrawn: "acc.delReason.consent_withdrawn",
  legal: "acc.delReason.legal",
};
export const DELETE_REASON_RU: Record<DeleteReason, string> = {
  family_request: ru["acc.delReason.family_request"],
  consent_withdrawn: ru["acc.delReason.consent_withdrawn"],
  legal: ru["acc.delReason.legal"],
};

const REFUND_REQUEST_KEY: Record<RefundRequestReason, Key> = {
  changed_mind: "acc.refReason.changed_mind",
  not_as_expected: "acc.refReason.not_as_expected",
  duplicate: "acc.refReason.duplicate",
  other: "acc.refReason.other",
};
export const refundRequestText = (t: T, r: RefundRequestReason): string => t(REFUND_REQUEST_KEY[r]);
export const REFUND_REQUEST_RU: Record<RefundRequestReason, string> = {
  changed_mind: ru["acc.refReason.changed_mind"],
  not_as_expected: ru["acc.refReason.not_as_expected"],
  duplicate: ru["acc.refReason.duplicate"],
  other: ru["acc.refReason.other"],
};

/** Причины раскрытия (lib/privacy/config), возврата (/admin) — те же коды, что в журнале. */
const REASON_KEY: Record<ReasonCode, Key> = {
  support_request: "acc.reason.support_request",
  incident: "acc.reason.incident",
  legal: "acc.delReason.legal",
  data_repair: "acc.reason.data_repair",
};
const REFUND_REASON_KEY: Record<RefundReason, Key> = {
  family_request: "acc.delReason.family_request",
  defect: "acc.refReason.defect",
  duplicate: "acc.refReason.dup_payment",
  test: "acc.refReason.test",
};
const PRINT_KEY: Record<string, Key> = { sent_to_print: "acc.print.sent_to_print", shipped: "acc.print.shipped" };

export function reasonText(t: T, code: string | null): string | null {
  if (!code) return null;
  const key =
    REASON_KEY[code as ReasonCode] ??
    REFUND_REASON_KEY[code as RefundReason] ??
    DELETE_REASON_KEY[code as DeleteReason] ??
    REFUND_REQUEST_KEY[code as RefundRequestReason] ??
    PRINT_KEY[code];
  return key ? t(key) : code;
}

/** Что затронуто — без внутренних путей: заказ № N, книга целиком. */
export function resourceText(t: T, resource: string | null): string | null {
  if (!resource) return null;
  const order = /^order:(\d+)$/.exec(resource);
  if (order) return t("acc.res.order", { n: order[1]! });
  if (resource === "family") return t("acc.res.family");
  // Т10 (#1099): роль в приглашении и в снятии доступа
  const role = /^(?:invite|member):(editor|viewer)$/.exec(resource);
  if (role) return t(role[1] === "viewer" ? "account.role.viewer" : "account.role.editor");
  // А5-2 (#1112): смена роли — «соавтор → читатель»
  const change = /^role:(editor|viewer)->(editor|viewer)$/.exec(resource);
  if (change) return `${t(change[1] === "viewer" ? "account.role.viewer" : "account.role.editor")} → ${t(change[2] === "viewer" ? "account.role.viewer" : "account.role.editor")}`;
  // А5-2 (#1120): раздел админки, который сотрудник открыл (page:chapters)
  const page = /^page:([a-z]+)$/.exec(resource);
  if (page && (READ_PAGES as readonly string[]).includes(page[1]!)) return t("acc.res.page", { name: t(`acc.readPage.${page[1] as ReadPage}`) });
  if (resource.startsWith("admin:") || resource.startsWith("break-glass:")) return t("acc.res.admin");
  const move = /^region:([a-z0-9]+)->([a-z0-9]+)$/.exec(resource);
  if (move) return t("acc.res.region", { from: move[1]!, to: move[2]! });
  // А2 (#1667): почему передача отменена — «to:<id>;expired» (короткие id семье не показываем)
  const cancel = /^to:[0-9a-f]{8};(owner|expired|replaced|gone)$/.exec(resource);
  if (cancel) return t(`at.res.cancel.${cancel[1] as "owner" | "expired" | "replaced" | "gone"}`);
  return null;
}

const ORDER_STATUS_KEY: Record<string, Key> = {
  paid: "acc.order.paid",
  partially_refunded: "acc.order.partially_refunded",
  refunded: "acc.order.refunded",
  pending: "acc.order.pending",
};
export const orderStatusText = (t: T, status: string): string => (ORDER_STATUS_KEY[status] ? t(ORDER_STATUS_KEY[status]!) : status);

export function orderTitle(t: T, items: { title?: string }[]): string {
  const titles = items.map((i) => i.title?.trim()).filter(Boolean) as string[];
  return titles.length ? titles.join(", ") : t("acc.order.title");
}

/** Статус печатной книги на языке интерфейса (draft — «ждёт оплаты», как у заказа). */
const PRINT_STATUS_KEY: Record<PrintStatus, Key> = {
  draft: "acc.order.pending",
  paid: "acc.print.paid",
  sent_to_print: "acc.print.sent_to_print",
  shipped: "acc.print.shipped",
};
export const printStatusText = (t: T, s: PrintStatus): string => t(PRINT_STATUS_KEY[s]);

export const ROLE_KEY = { owner: "account.role.owner", editor: "account.role.editor", viewer: "account.role.viewer" } as const satisfies Record<string, Key>;

/** Язык для Intl: ru — как раньше (ru-RU), остальные — свои. */
const INTL: Record<Locale, string> = { ru: "ru-RU", en: "en-GB", kk: "kk-KZ", ko: "ko-KR", uk: "uk-UA", tr: "tr-TR" };
export const intlLocale = (locale: Locale): string => INTL[locale];

export const dayText = (iso: string | Date, locale: Locale = "ru") =>
  new Intl.DateTimeFormat(INTL[locale], { timeZone: "Asia/Almaty", day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));

export const dateTimeText = (iso: string, locale: Locale = "ru") =>
  new Intl.DateTimeFormat(INTL[locale], { timeZone: "Asia/Almaty", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
