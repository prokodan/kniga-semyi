// Ц1 (docs/v3/CENTERS.md §3, §11): центры — значения колонок и строки таблиц org_*. Одни на базу, права, экраны и задания Ц2–Ц9.
// Списки совпадают с check в миграции 20261224010000_centers.sql (сторож — lib/db/centers/centers.test.ts). Время — строка ISO.
import type { IsoDateTime, Uuid } from "./index";

export const ORG_KINDS = ["culture", "community", "museum", "other"] as const;
export type OrgKind = (typeof ORG_KINDS)[number];

export const ORG_STATUSES = ["draft", "review", "active", "leaving", "closed", "declined"] as const;
export type OrgStatus = (typeof ORG_STATUSES)[number];

/** balance — книги с баланса; free — без баланса (АКНЦ, РД-11). */
export const ORG_BILLINGS = ["balance", "free"] as const;
export type OrgBilling = (typeof ORG_BILLINGS)[number];

export const ORG_COLORS = ["walnut", "copper", "jade", "sea", "plum", "graphite"] as const;
export type OrgColor = (typeof ORG_COLORS)[number];

export const ORG_IDLES = ["covers", "logo"] as const;
export type OrgIdle = (typeof ORG_IDLES)[number];

export const MEMBER_ROLES = ["manager", "staff"] as const;
export type MemberRole = (typeof MEMBER_ROLES)[number];

export const TABLET_MODES = ["work", "show", "read"] as const;
export type TabletMode = (typeof TABLET_MODES)[number];

export const DAY_CLOSERS = ["volunteer", "night", "cabinet", "switch"] as const;
export type DayCloser = (typeof DAY_CLOSERS)[number];

export const BOOK_ORIGINS = ["kiosk", "gift", "community", "second", "legacy"] as const;
export type BookOrigin = (typeof BOOK_ORIGINS)[number];

/** Кому книга (§4.3): семье сейчас, семье позже, пока в центре. */
export const BOOK_PLANS = ["now", "later", "center"] as const;
export type BookPlan = (typeof BOOK_PLANS)[number];

/** У кого книга (§4.1). */
export const CUSTODIES = ["center", "family", "detached", "closed"] as const;
export type Custody = (typeof CUSTODIES)[number];

export const BOOK_PAIDS = ["none", "held", "spent", "legacy"] as const;
export type BookPaid = (typeof BOOK_PAIDS)[number];

export const CONSENT_BY = ["narrator", "owner", "center_off", "handover", "closing"] as const;
export type ShowConsentBy = (typeof CONSENT_BY)[number];

export const HANDOVER_KINDS = ["tablet", "card", "link"] as const;
export type HandoverKind = (typeof HANDOVER_KINDS)[number];
export const HANDOVER_STATUSES = ["open", "waiting", "done", "revoked", "expired"] as const;
export type HandoverStatus = (typeof HANDOVER_STATUSES)[number];

export const ELDER_STATUSES = ["waiting", "recorded", "missed", "cancelled"] as const;
export type ElderStatus = (typeof ELDER_STATUSES)[number];

export const ORG_LINK_KINDS = ["gift", "community"] as const;
export type OrgLinkKind = (typeof ORG_LINK_KINDS)[number];
export const ORG_LINK_STATUSES = ["created", "opened", "started", "spent", "revoked"] as const;
export type OrgLinkStatus = (typeof ORG_LINK_STATUSES)[number];

export const BALANCE_UNITS = ["book", "print", "audio", "tale", "lang"] as const;
export type BalanceUnit = (typeof BALANCE_UNITS)[number];
export const BALANCE_KINDS = ["purchase", "hold", "release", "spend", "grant", "correct"] as const;
export type BalanceKind = (typeof BALANCE_KINDS)[number];

export const INVOICE_STATUSES = ["issued", "paid", "cancelled"] as const;
export type InvoiceStatus = (typeof INVOICE_STATUSES)[number];
export const PRINT_STATUSES = ["new", "printing", "sent", "handed", "cancelled"] as const;
export type PrintStatus = (typeof PRINT_STATUSES)[number];

export const TICKET_TOPICS = ["pay", "kiosk", "book", "other"] as const;
export type TicketTopic = (typeof TICKET_TOPICS)[number];
export const TICKET_STATUSES = ["new", "answered", "closed"] as const;
export type TicketStatus = (typeof TICKET_STATUSES)[number];

export const ORG_ACTOR_KINDS = ["manager", "staff", "volunteer", "tablet", "pin", "support", "family", "job"] as const;
export type OrgActorKind = (typeof ORG_ACTOR_KINDS)[number];

// ---------------- строки таблиц ----------------

export interface OrgRow {
  id: string;
  name: string;
  kind: OrgKind;
  country: string;
  city: string | null;
  status: OrgStatus;
  /** Имя и телефон контактного лица, JSON — шифртекст (AAD org:orgs:<id>:contact) */
  contact_enc: string | null;
  data_region: string;
  tz: string;
  billing: OrgBilling;
  /** Общий PIN центра и киоска действует (только АКНЦ) */
  pin_login: boolean;
  book_seq: number;
  setup_step: number;
  created_by: Uuid | null;
  created_at: IsoDateTime;
  submitted_at: IsoDateTime | null;
  active_at: IsoDateTime | null;
  leaving_at: IsoDateTime | null;
  closed_at: IsoDateTime | null;
  decline_reason: string | null;
}

export interface OrgBrandRow {
  org_id: string;
  logo_path: string | null;
  color: OrgColor;
  /** Приветствие по языкам: код → до 120 знаков */
  greeting: Record<string, string>;
  langs: string[];
  packs: string[];
  idle: OrgIdle;
  updated_at: IsoDateTime;
}

export interface OrgMemberRow {
  org_id: string;
  account_id: Uuid;
  role: MemberRole;
  title: string | null;
  added_by: Uuid | null;
  created_at: IsoDateTime;
  removed_at: IsoDateTime | null;
}

/** Волонтёр центра без кода: хэш кода из базы не выходит. orgId — центр (null в базе = aknc). */
export interface OrgVolunteer {
  id: Uuid;
  orgId: string;
  name: string;
  active: boolean;
  hasCode: boolean;
  created_at: IsoDateTime;
}

export interface OrgTabletRow {
  id: Uuid;
  org_id: string;
  name: string;
  mode: TabletMode;
  day_id: Uuid | null;
  /** Книга, которую записывают сейчас */
  family_id: Uuid | null;
  bad_codes: number;
  paused_until: IsoDateTime | null;
  paired_by: Uuid | null;
  paired_at: IsoDateTime;
  last_seen_at: IsoDateTime | null;
  revoked_at: IsoDateTime | null;
}

export interface OrgDayRow {
  id: Uuid;
  org_id: string;
  tablet_id: Uuid;
  volunteer_id: Uuid | null;
  opened_at: IsoDateTime;
  closes_at: IsoDateTime;
  closed_at: IsoDateTime | null;
  closed_by: DayCloser | null;
}

export interface OrgBookRow {
  id: Uuid;
  org_id: string;
  /** № внутри центра: «Книга № 12» */
  number: number;
  /** null — книга отвязана или удалена */
  family_id: Uuid | null;
  origin: BookOrigin;
  plan: BookPlan;
  custody: Custody;
  link_open: boolean;
  show_staff: boolean;
  show_screen: boolean;
  paid: BookPaid;
  parent_id: Uuid | null;
  parent_person: Uuid | null;
  volunteer_id: Uuid | null;
  asked_at: IsoDateTime | null;
  created_at: IsoDateTime;
  first_chapter_at: IsoDateTime | null;
  handed_at: IsoDateTime | null;
  detached_at: IsoDateTime | null;
  closed_at: IsoDateTime | null;
}

export interface OrgHandoverRow {
  id: Uuid;
  org_id: string;
  kind: HandoverKind;
  status: HandoverStatus;
  claimed_account: Uuid | null;
  claimed_name_enc: string | null;
  created_by: Uuid | null;
  created_at: IsoDateTime;
  opened_at: IsoDateTime | null;
  claimed_at: IsoDateTime | null;
  confirmed_by: Uuid | null;
  confirmed_at: IsoDateTime | null;
  expires_at: IsoDateTime;
  revoked_at: IsoDateTime | null;
}

export interface OrgElderRow {
  id: Uuid;
  org_id: string;
  name_enc: string;
  phone_enc: string | null;
  visit_on: string | null;
  volunteer_id: Uuid | null;
  status: ElderStatus;
  agreed_at: IsoDateTime;
  org_book_id: Uuid | null;
  delete_after: string;
  created_at: IsoDateTime;
  /** Ц9: записывают из древа — чья это книга и какой человек в ней; обычный гость — null */
  parent_id: Uuid | null;
  parent_person: Uuid | null;
  birth_year: number | null;
}

export interface OrgLinkRow {
  id: Uuid;
  org_id: string;
  kind: OrgLinkKind;
  recipient_enc: string | null;
  status: OrgLinkStatus;
  org_book_id: Uuid | null;
  created_by: Uuid | null;
  created_at: IsoDateTime;
  opened_at: IsoDateTime | null;
  started_at: IsoDateTime | null;
  spent_at: IsoDateTime | null;
  revoked_at: IsoDateTime | null;
}

export interface OrgBalanceRow {
  org_id: string;
  unit: BalanceUnit;
  available: number;
  held: number;
  warned_at: IsoDateTime | null;
}

/** Строка счёта — снимок цены на день выпуска. */
export interface OrgInvoiceLine {
  sku: string;
  title: string;
  qty: number;
  unitKzt: number;
  totalKzt: number;
  /** А2: строка доплаты за печать — к какой книге (org_books.id). Доплата к одной книге — одна. */
  bookId?: Uuid;
}

export interface OrgInvoiceRow {
  id: Uuid;
  org_id: string;
  number: number;
  lines: OrgInvoiceLine[];
  total_kzt: number;
  status: InvoiceStatus;
  demo: boolean;
  created_by: Uuid | null;
  created_at: IsoDateTime;
  paid_by: Uuid | null;
  paid_at: IsoDateTime | null;
  cancelled_at: IsoDateTime | null;
}

/** Ц7: строка журнала баланса. Журнал только пополняется: сумма движений равна остатку. */
export interface OrgBalanceMove {
  id: number;
  org_id: string;
  unit: BalanceUnit;
  kind: BalanceKind;
  d_available: number;
  d_held: number;
  after_available: number;
  after_held: number;
  idem: string;
  org_book_id: Uuid | null;
  link_id: Uuid | null;
  invoice_id: Uuid | null;
  actor: string;
  reason: string | null;
  at: IsoDateTime;
}

/** Ц7: строка прайса центров (org_prices). own — своя цена этого центра, а не общая. */
export interface OrgPriceRow {
  sku: string;
  amountKzt: number;
  /** С какого количества в одном счёте действует */
  minQty: number;
  own: boolean;
}

export interface OrgPrintRow {
  id: Uuid;
  org_id: string;
  org_book_id: Uuid;
  copies: number;
  delivery_enc: string;
  status: PrintStatus;
  created_by: Uuid | null;
  created_at: IsoDateTime;
  changed_at: IsoDateTime;
}

export interface OrgTicketRow {
  id: Uuid;
  org_id: string;
  number: number;
  topic: TicketTopic;
  status: TicketStatus;
  org_book_id: Uuid | null;
  created_by: Uuid | null;
  created_at: IsoDateTime;
  answered_at: IsoDateTime | null;
  closed_at: IsoDateTime | null;
}

/** Журнал центра: ни имён, ни текстов; ref — «вид:id». */
export interface OrgEvent {
  orgId: string;
  actorKind: OrgActorKind;
  actorRef?: string | null;
  action: string;
  ref?: string | null;
}

/**
 * Чей это центр и что ему можно с книгой — итог lib/centers/books.ts → centerOf. Для прав (lib/authz) и экранов.
 * null (нет такого объекта) — книга ни одного центра.
 */
export interface CenterRef {
  orgId: string;
  custody: Custody;
  linkOpen: boolean;
  showStaff: boolean;
  showScreen: boolean;
  paid: BookPaid;
}
