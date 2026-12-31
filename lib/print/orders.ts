// П0 (docs/v3/PRINT.md §6–§7): заказ печати — строка, вид для партнёра и порт хранилища. Реализация — lib/db/print/orders.
import type { PrintMove } from "./flow";
import type { PrintKind, PrintOrderStatus, PrintSide } from "./types";

export interface PrintOrderRow {
  id: string;
  number: number;
  source: "family" | "center";
  order_id: string | null;
  org_print_id: string | null;
  family_id: string | null;
  org_ref: string | null;
  demo: boolean;
  country: string;
  zone: string;
  kind: PrintKind;
  copies: number;
  file_id: string | null;
  pages: number | null;
  pages_bw: number | null;
  pages_color: number | null;
  pages_photo: number | null;
  partner_id: string | null;
  tariff_id: string | null;
  /** Сколько причитается партнёру за тираж, в его валюте */
  partner_sum: number | null;
  partner_currency: string | null;
  lead_days: number | null;
  status: PrintOrderStatus;
  rev: number;
  reprints: number;
  over_package: boolean;
  tracking: string | null;
  carrier: string | null;
  due_at: string | null;
  created_at: string;
  assigned_at: string | null;
  accepted_at: string | null;
  printing_at: string | null;
  ready_at: string | null;
  sent_at: string | null;
  delivered_at: string | null;
  changed_at: string;
}

/** Наши деньги заказа (print_order_money). Партнёру не отдаются ни экраном, ни ответом, ни файлом. */
export interface PrintOrderMoney {
  quoteId: string | null;
  tariffId: string | null;
  ruleId: string | null;
  priceKzt: number;
  discountKzt: number;
  creditKzt: number;
  paidKzt: number;
  costKzt: number;
  profitKzt: number;
  snapshot: Record<string, unknown>;
}

/** Кому отдаём тираж: партнёр и его условия на этот заказ. */
export interface PrintAssignee {
  partnerId: string;
  tariffId: string | null;
  sum: number | null;
  currency: string | null;
  leadDays: number | null;
}

export type NewPrintOrder = {
  demo?: boolean;
  country: string;
  zone?: string;
  kind: PrintKind;
  copies: number;
  familyId: string | null;
  file?: { id: string; pages: number; bw: number; color: number; photo: number } | null;
  overPackage?: boolean;
  /** null — партнёра нет: заказ остаётся «Оплачен» в нашей очереди */
  assign?: PrintAssignee | null;
  money?: PrintOrderMoney | null;
} & ({ source: "family"; orderId: string } | { source: "center"; orgPrintId: string; orgRef: string });

export interface PrintMoveInput {
  id: string;
  move: PrintMove;
  side: PrintSide;
  /** Ключ повтора из формы: то же нажатие второй раз — тот же ответ, без второй строки истории */
  key: string;
  /** Чей кабинет: заказ другого партнёра — not_found, а не «нельзя» */
  partnerId?: string;
  /** Какую версию строки видел человек; не совпала — stale */
  rev?: number;
  actor?: string | null;
  reason?: string | null;
  tracking?: string | null;
  carrier?: string | null;
  /** assign, handover */
  assign?: PrintAssignee;
  /** file_fixed: новый файл */
  file?: NewPrintOrder["file"];
  now?: Date;
}

export type PrintMoveRefusal =
  | "not_found"
  | "not_allowed" // из этого состояния или этой стороне нельзя
  | "stale" // пока смотрели, заказ изменился
  | "need_reason"
  | "need_tracking"
  | "need_partner"
  | "order_closed"; // семья уже вернула или возвращает деньги: печатать нельзя

export type PrintMoveResult = { ok: true; order: PrintOrderRow; repeated: boolean } | { ok: false; code: PrintMoveRefusal };

export interface PrintOrderEvent {
  action: string;
  from: PrintOrderStatus | null;
  to: PrintOrderStatus;
  side: PrintSide;
  actor: string | null;
  partnerId: string | null;
  reason: string | null;
  at: string;
}

export interface PrintOrderFilter {
  partnerId?: string;
  statuses?: readonly PrintOrderStatus[];
  source?: "family" | "center";
  number?: number;
  /** Срок не позже этого момента */
  dueBefore?: string;
  limit?: number;
  offset?: number;
}

export interface PrintOrderStore {
  readonly kind: "memory" | "sql";
  /** Повтор по тому же заказу семьи или заявке центра возвращает прежнюю строку (created = false). */
  create(o: NewPrintOrder, now?: Date): Promise<{ order: PrintOrderRow; created: boolean }>;
  /** partnerId задан — чужой заказ не существует (null). */
  get(id: string, partnerId?: string): Promise<PrintOrderRow | null>;
  byOrder(orderId: string): Promise<PrintOrderRow | null>;
  byOrgPrint(orgPrintId: string): Promise<PrintOrderRow | null>;
  /** Сначала просроченные и ближайшие по сроку, потом без срока — старые первыми. */
  list(f: PrintOrderFilter): Promise<PrintOrderRow[]>;
  count(f: Omit<PrintOrderFilter, "limit" | "offset">): Promise<number>;
  move(i: PrintMoveInput): Promise<PrintMoveResult>;
  /** П6: файл собрался позже заказа — записать его один раз, до печати. false — файл уже есть или поздно. */
  attachFile(id: string, file: NonNullable<NewPrintOrder["file"]>, overPackage: boolean, now?: Date): Promise<boolean>;
  events(id: string): Promise<PrintOrderEvent[]>;
  /** Наши деньги: только админка с правом print_money. */
  money(id: string): Promise<PrintOrderMoney | null>;
}

/**
 * Что партнёр видит о заказе — весь список. Семьи, заказа оплаты, центра и наших денег здесь нет: добавить поле можно только сюда, и
 * сторож orders.test.ts это заметит. Адрес получателя — отдельно и только с «Готов» (права print_delivery, журнал print_access).
 */
export interface PartnerOrder {
  id: string;
  number: number;
  country: string;
  zone: string;
  kind: PrintKind;
  copies: number;
  pages: number | null;
  pagesBw: number | null;
  pagesColor: number | null;
  pagesPhoto: number | null;
  sum: number | null;
  currency: string | null;
  leadDays: number | null;
  status: PrintOrderStatus;
  rev: number;
  reprints: number;
  hasFile: boolean;
  tracking: string | null;
  carrier: string | null;
  dueAt: string | null;
  assignedAt: string | null;
  acceptedAt: string | null;
  printingAt: string | null;
  readyAt: string | null;
  sentAt: string | null;
  deliveredAt: string | null;
}

export const forPartner = (o: PrintOrderRow): PartnerOrder => ({
  id: o.id,
  number: o.number,
  country: o.country,
  zone: o.zone,
  kind: o.kind,
  copies: o.copies,
  pages: o.pages,
  pagesBw: o.pages_bw,
  pagesColor: o.pages_color,
  pagesPhoto: o.pages_photo,
  sum: o.partner_sum,
  currency: o.partner_currency,
  leadDays: o.lead_days,
  status: o.status,
  rev: o.rev,
  reprints: o.reprints,
  hasFile: o.file_id !== null,
  tracking: o.tracking,
  carrier: o.carrier,
  dueAt: o.due_at,
  assignedAt: o.assigned_at,
  acceptedAt: o.accepted_at,
  printingAt: o.printing_at,
  readyAt: o.ready_at,
  sentAt: o.sent_at,
  deliveredAt: o.delivered_at,
});

/** Файл открыт партнёру после «Принят» и до 14 дней после доставки. */
export function fileOpen(o: Pick<PrintOrderRow, "status" | "delivered_at">, now: Date, keepDays: number): boolean {
  if (o.status === "delivered") return o.delivered_at !== null && Date.parse(o.delivered_at) + keepDays * 86_400_000 > now.getTime();
  return ["accepted", "file_ok", "file_problem", "printing", "ready", "sent", "defect"].includes(o.status);
}

/** Имя, телефон и адрес партнёр видит только когда пора отправлять. */
export const deliveryOpen = (s: PrintOrderStatus): boolean => s === "ready" || s === "sent";
