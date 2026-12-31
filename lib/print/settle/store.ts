// П7 (docs/v3/PRINT.md §7): расчёты с партнёром, доплаты, предупреждения — порт хранилища. Реализация — lib/db/print/settle (память и Kysely).
// Правила месяца — ./month.ts, сроки — ./terms.ts: хранилище их зовёт, а не повторяет.
import type { PrintKind, PrintOrderStatus } from "../types";
import type { SettleMonth, Surcharge } from "./index";

/** Отправленный тираж: за него причитается партнёру. Наших денег, семьи и центра здесь нет. */
export interface SettleLine {
  id: string;
  number: number;
  partnerId: string;
  country: string;
  kind: PrintKind;
  copies: number;
  pages: number | null;
  /** null — заказ отдали без суммы: её надо решить руками */
  sum: number | null;
  currency: string;
  reprints: number;
  status: PrintOrderStatus;
  /** Первая отправка. По ней месяц: перепечатка и повторная отправка второй раз не считаются */
  sentAt: string;
}

/** Наши деньги по заказу — только команде с print_money. */
export interface SaleLine {
  id: string;
  number: number;
  source: "family" | "center";
  kind: PrintKind;
  copies: number;
  status: PrintOrderStatus;
  partnerId: string | null;
  createdAt: string;
  /** null — снимка нет: книга из пакета центра или заказ без расчёта */
  money: { priceKzt: number; discountKzt: number; costKzt: number; profitKzt: number } | null;
  /** Сколько из оплаты вернули семье */
  refundKzt: number;
}

export const WARN_KINDS = ["not_accepted", "late", "no_tracking"] as const;
export type WarnKind = (typeof WARN_KINDS)[number];

export interface DueOrder {
  id: string;
  number: number;
  partnerId: string | null;
  status: PrintOrderStatus;
  assignedAt: string | null;
  readyAt: string | null;
  dueAt: string | null;
}

/** Что случилось с заказом — из истории, без повторов: письма ставит задание. */
export interface FreshEvent {
  orderId: string;
  number: number;
  action: "create" | "assign" | "handover" | "start_print" | "send";
  /** Номер строки истории: у повторной передачи партнёру он другой */
  eventId: number;
  source: "family" | "center";
  familyId: string | null;
  /** Кому отдан заказ в этой строке истории */
  partnerId: string | null;
  at: string;
}

export interface Decided {
  id: string;
  printOrderId: string;
  number: number;
  partnerId: string;
  status: "accepted" | "declined";
}

export interface SettleStore {
  readonly kind: "memory" | "sql";
  lines(partnerId?: string): Promise<SettleLine[]>;
  /** Отмеченные «оплачено» месяцы: строка заморожена, задним числом её ничто не меняет. */
  paid(partnerId?: string): Promise<SettleMonth[]>;
  /** Итог месяца пересчитывается под замком партнёра. false — платить нечего или рано (правило — payable). */
  pay(o: { partnerId: string; month: string; currency: string; by: string; now: Date }): Promise<boolean>;
  /** Новые первыми. partnerId — только просьбы этого партнёра. */
  surcharges(f: { partnerId?: string; printOrderId?: string; status?: Surcharge["status"] }): Promise<Surcharge[]>;
  /** Только до печати, только свой заказ, одна открытая просьба на заказ. Сумма — в валюте заказа. */
  ask(o: { printOrderId: string; partnerId: string; amount: number; reason: string; by: string; now: Date }): Promise<"ok" | "not_allowed">;
  decide(o: { id: string; accept: boolean; by: string; now: Date }): Promise<Decided | null>;
  /** Просьбы по заказам, которые отменили, вернули нам или отдали другому. Сколько сняли. */
  withdrawStale(now: Date): Promise<number>;
  sales(): Promise<SaleLine[]>;
  partners(): Promise<{ id: string; name: string }[]>;
  /** Заказы, у которых ещё идёт какой-то срок. */
  due(): Promise<DueOrder[]>;
  /** Запомнить предупреждение. false — об этом уже предупредили. */
  warn(o: { orderId: string; kind: WarnKind; dueAt: string; now: Date }): Promise<boolean>;
  /** Предупреждение не ушло никому — пусть повторится. */
  unwarn(o: { orderId: string; kind: WarnKind; dueAt: string }): Promise<void>;
  events(since: Date): Promise<FreshEvent[]>;
  /** Решённые доплаты с этого момента. */
  decided(since: Date): Promise<Decided[]>;
  /** Заказы до печати, чью книгу уже удалили. */
  orphans(): Promise<{ id: string; number: number; source: "family" | "center" }[]>;
}

/** Доплату просят до печати: дальше цену тиража не меняем. */
export const SURCHARGE_STATUSES = ["new", "accepted", "file_ok", "file_problem"] as const satisfies readonly PrintOrderStatus[];
export const canAsk = (s: PrintOrderStatus): boolean => (SURCHARGE_STATUSES as readonly string[]).includes(s);
export const REASON_MAX = 500;
/** Больше — это уже опечатка: поле базы вмещает 12 знаков до запятой */
export const AMOUNT_MAX = 99_999_999;

/** Сумма и причина просьбы. null — не подходит. У тенге копеек нет. */
export function askInput(amount: number, reason: string, currency: string): { amount: number; reason: string } | null {
  const text = reason.trim().slice(0, REASON_MAX);
  const sum = currency === "KZT" ? Math.round(amount) : Math.round(amount * 100) / 100;
  return text && Number.isFinite(sum) && sum > 0 && sum <= AMOUNT_MAX ? { amount: sum, reason: text } : null;
}

/** «2 000», «12,50» → число. Буквы, минус и пустое — null. */
export function parseAmount(v: string): number | null {
  const s = v.replace(/[\s\u00a0\u202f]/g, "").replace(",", ".");
  return /^\d{1,9}(\.\d{1,2})?$/.test(s) ? Number(s) : null;
}
