// S2d: подписи кабинета книги — чистые функции (тест — labels.test.ts). Журнал доступа семья видит так: кто — роль, не имя
// сотрудника; когда; что сделал; причина. Коды, которых здесь нет, показываются нейтрально («действие сервиса»).
import { REASON_RU, type ReasonCode } from "@/lib/privacy/config";
import { READ_PAGE_RU, READ_PAGES, type ReadPage } from "@/lib/privacy/reads";
import { REFUND_REASON_RU, type RefundReason } from "@/app/admin/families/_lib/refund";
import type { RefundRequestReason } from "@/lib/db/cabinet/sql";
import { PRINT_STATUS_RU } from "@/lib/payments/print";

export const ACTOR_RU: Record<string, string> = {
  operator: "Сотрудник поддержки",
  superadmin: "Администратор сервиса",
  // Т10 (#1099): приглашения и снятие доступа — действия участников книги (кто именно — не показываем)
  family: "Участник книги",
};

export const LOG_ACTION_RU: Record<string, string> = {
  reveal: "открыл данные книги (имена, ссылки, тексты) на 15 минут",
  refund: "оформил возврат денег",
  print_stage: "отметил печать книги",
  reissue: "выпустил новую ссылку на книгу",
  // Т7а: так пишет действие «Перевыпустить ссылку» в /admin/families (REISSUE_ACTION) — раньше в журнале было «действие сервиса»
  reissue_link: "выпустил новую ссылку на книгу",
  manage_links: "выпустил новую ссылку на книгу",
  delete_request: "запустил удаление книги по обращению",
  delete_cancel: "отменил удаление книги",
  export: "собрал архив книги",
  open_grant: "открыл данные книги",
  // А5-1 (staff_v1): break-glass — запрос, открытие на 60 минут после подтверждения, закрытие; переезд в другой регион
  grant_request: "запросил доступ к данным книги",
  grant_open: "открыл данные книги (имена, ссылки, тексты) на 60 минут — с подтверждением",
  grant_close: "закрыл доступ к данным книги",
  grant_cancel: "запрос доступа отменён — данные не открывались",
  move_request: "запустил переезд книги в другой регион хранения",
  // А5-2 (#1120): сотрудник смотрел данные книги в админке, пока доступ был открыт (одна запись на показ раздела)
  read: "просмотрел данные книги в админке при открытом доступе",
  move_rollback: "отменил переезд книги — она возвращается в прежний регион",
  // Т10 (#1099): журнал приглашений и доступа
  invite: "отправил приглашение в книгу",
  invite_accept: "принял приглашение в книгу",
  invite_revoke: "отменил приглашение в книгу",
  member_remove: "снял доступ к книге",
  member_leave: "вышел из книги",
  // А5-2 (#1112): владелец сменил роль участника без снятия доступа и нового приглашения
  member_role: "сменил роль участника книги",
};

/** Причины удаления по обращению (оператор в /admin) — коды access_log.reason_code. */
export const DELETE_REASONS = ["family_request", "consent_withdrawn", "legal"] as const;
export type DeleteReason = (typeof DELETE_REASONS)[number];
export const DELETE_REASON_RU: Record<DeleteReason, string> = {
  family_request: "просьба семьи",
  consent_withdrawn: "отзыв согласия",
  legal: "запрос по закону",
};

export const REFUND_REQUEST_RU: Record<RefundRequestReason, string> = {
  changed_mind: "передумали",
  not_as_expected: "книга получилась не такой, как ждали",
  duplicate: "оплатили дважды",
  other: "другое — расскажем в письме",
};

export function reasonRu(code: string | null): string | null {
  if (!code) return null;
  return (
    REASON_RU[code as ReasonCode] ??
    REFUND_REASON_RU[code as RefundReason] ??
    DELETE_REASON_RU[code as DeleteReason] ??
    REFUND_REQUEST_RU[code as RefundRequestReason] ??
    (code === "sent_to_print" || code === "shipped" ? PRINT_STATUS_RU[code] : undefined) ??
    code
  );
}

/** Что затронуто — без внутренних путей: заказ № N, книга целиком. */
export function resourceRu(resource: string | null): string | null {
  if (!resource) return null;
  const order = /^order:(\d+)$/.exec(resource);
  if (order) return `заказ № ${order[1]}`;
  if (resource === "family") return "книга целиком";
  // Т10 (#1099): роль в приглашении и в снятии доступа
  const role = /^(?:invite|member):(editor|viewer)$/.exec(resource);
  if (role) return role[1] === "viewer" ? "читатель" : "соавтор";
  // А5-2 (#1112): смена роли — «соавтор → читатель»
  const change = /^role:(editor|viewer)->(editor|viewer)$/.exec(resource);
  if (change) return `${change[1] === "viewer" ? "читатель" : "соавтор"} → ${change[2] === "viewer" ? "читатель" : "соавтор"}`;
  // А5-2 (#1120): раздел админки, который сотрудник открыл (page:chapters)
  const page = /^page:([a-z]+)$/.exec(resource);
  if (page && (READ_PAGES as readonly string[]).includes(page[1]!)) return `раздел «${READ_PAGE_RU[page[1] as ReadPage]}»`;
  if (resource.startsWith("admin:") || resource.startsWith("break-glass:")) return "имена, ссылки и тексты книги";
  const move = /^region:([a-z0-9]+)->([a-z0-9]+)$/.exec(resource);
  if (move) return `регион хранения ${move[1]} → ${move[2]}`;
  return null;
}

export const ORDER_STATUS_RU: Record<string, string> = {
  paid: "оплачен",
  partially_refunded: "возвращена часть денег",
  refunded: "деньги возвращены",
  pending: "ждёт оплаты",
};

export function orderTitle(items: { title?: string }[]): string {
  const titles = items.map((i) => i.title?.trim()).filter(Boolean) as string[];
  return titles.length ? titles.join(", ") : "Заказ";
}

export const dayRu = (iso: string | Date) =>
  new Intl.DateTimeFormat("ru-RU", { timeZone: "Asia/Almaty", day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));

export const dateTimeRu = (iso: string) =>
  new Intl.DateTimeFormat("ru-RU", { timeZone: "Asia/Almaty", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
