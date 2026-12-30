// #1819 (docs/v3/CENTERS.md §3.9): центр переезжает в другой регион целиком — какие таблицы и в каком порядке (родители раньше детей).
// Чистый модуль, как ./tables.ts для книги. Сторож — center-tables.test.ts: каждая таблица orgs / org_* либо здесь, либо в CENTER_STAYS с причиной,
// каждая ссылка на аккаунт и каждый шифртекст названы. Новая таблица центра без строки здесь ломает тест.

import { emailAad } from "@/lib/auth/crypto";

/** Как выбрать строки центра: по коду центра или через строку-родителя. */
export type CenterSelect = { kind: "org"; column: string } | { kind: "via"; column: string; parent: string };

export interface CenterTable {
  name: string;
  key: readonly string[];
  select: CenterSelect;
  /** Счётчик-id: в приёмнике свой, строки встают в том же порядке. */
  dropId?: boolean;
  /** Номер, единый на весь регион (счета, обращения): остаётся прежним, а если занят — берётся следующий. */
  number?: string;
  /** Шифртексты ключа ACCOUNT_KEY региона: колонка → подпись (AAD) строки. */
  enc?: Readonly<Record<string, (row: Row) => string>>;
  /** Ссылки на семью: её в приёмнике может не быть (книга у семьи и осталась в прежнем регионе) — тогда null. */
  families?: readonly string[];
  /** Ссылки на аккаунт: у человека в приёмнике уже есть аккаунт с этой почтой — ссылка переписывается на него. */
  accounts?: readonly string[];
  /** Строка уже может быть в приёмнике (заготовка центра, посев АКНЦ): остальные таблицы там обязаны быть пустыми. */
  replace?: boolean;
}

export type Row = Record<string, unknown>;

const org = { kind: "org", column: "org_id" } as const;
const via = (column: string, parent: string) => ({ kind: "via", column, parent }) as const;
const aad = (table: string, field: string) => (r: Row) => `org:${table}:${String(r.id)}:${field}`;

export const CENTER_TABLES: readonly CenterTable[] = [
  { name: "orgs", key: ["id"], select: { kind: "org", column: "id" }, enc: { contact_enc: aad("orgs", "contact") }, accounts: ["created_by"], replace: true },
  { name: "org_brand", key: ["org_id"], select: org, replace: true },
  { name: "org_members", key: ["org_id", "account_id"], select: org, accounts: ["account_id", "added_by"] },
  { name: "org_invites", key: ["id"], select: org, enc: { email_enc: (r) => emailAad(String(r.email_hmac)) }, accounts: ["created_by"] },
  { name: "kiosk_volunteers", key: ["id"], select: org, replace: true },
  { name: "org_tablet_codes", key: ["id"], select: org, accounts: ["created_by"] },
  { name: "org_tablets", key: ["id"], select: org, families: ["family_id"], accounts: ["paired_by", "revoked_by"] },
  { name: "org_days", key: ["id"], select: org },
  { name: "org_books", key: ["id"], select: org, families: ["family_id", "charge_family_id"], replace: true },
  { name: "org_show_consents", key: ["id"], select: via("org_book_id", "org_books"), dropId: true },
  { name: "org_access_requests", key: ["id"], select: via("org_book_id", "org_books"), accounts: ["asked_by", "answered_by"] },
  { name: "org_handovers", key: ["id"], select: org, enc: { claimed_name_enc: aad("org_handovers", "name") }, accounts: ["claimed_account", "created_by", "confirmed_by"] },
  { name: "org_handover_books", key: ["handover_id", "org_book_id"], select: via("handover_id", "org_handovers") },
  { name: "org_elders", key: ["id"], select: org, enc: { name_enc: aad("org_elders", "name"), phone_enc: aad("org_elders", "phone") }, accounts: ["agreed_by", "created_by"] },
  { name: "org_links", key: ["id"], select: org, enc: { recipient_enc: aad("org_links", "recipient") }, accounts: ["created_by"] },
  { name: "org_balance", key: ["org_id", "unit"], select: org },
  { name: "org_invoices", key: ["id"], select: org, number: "number", accounts: ["created_by", "paid_by"] },
  { name: "org_balance_log", key: ["id"], select: org, dropId: true },
  { name: "org_prints", key: ["id"], select: org, enc: { delivery_enc: aad("org_prints", "delivery") }, accounts: ["created_by"] },
  { name: "org_tickets", key: ["id"], select: org, number: "number", accounts: ["created_by"] },
  { name: "org_ticket_messages", key: ["id"], select: via("ticket_id", "org_tickets"), enc: { body_enc: aad("org_ticket_messages", "body") } },
  { name: "org_events", key: ["id"], select: org, dropId: true },
];

/** Таблицы центра, которые с ним не едут. */
export const CENTER_STAYS: Readonly<Record<string, string>> = {
  org_families: "метка семьи «пришла по ссылке общины» — строка семьи: едет вместе с книгой (MOVE_TABLES)",
  org_prices: "цены — справочник региона; особая цена центра переносится отдельно, если в приёмнике её нет",
};

/** uuid-колонки таблиц центра, которые ссылаются не на аккаунт. */
export const NOT_ACCOUNTS: readonly string[] = ["id", "tablet_id", "day_id", "volunteer_id", "family_id", "charge_family_id", "org_book_id", "parent_id", "parent_person", "handover_id", "link_id", "invoice_id", "ticket_id"];
