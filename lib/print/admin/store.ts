// П3 (docs/v3/PRINT.md §5, #2163): порт админки печати — партнёры, страны и приоритет, журнал, задачи «уточняем цену», корзины. Реализация —
// lib/db/print/admin. Тарифы и правила цены — порты П1 (lib/print/price/settings), заказы — lib/db/print/orders: здесь их нет.
import type { PrintPartner } from "../partners";
import type { PartnerRole, PartnerStatus, PrintFileSpec, PrintKind } from "../types";

export interface PartnerCountry {
  country: string;
  kind: PrintKind;
  /** Меньше — раньше: заказ получает партнёр с наименьшим числом */
  priority: number;
  active: boolean;
}

export interface PartnerCard {
  partner: PrintPartner;
  createdAt: string;
  countries: PartnerCountry[];
  /** Кто работает в кабинете сейчас. Почты и имён здесь нет */
  members: Readonly<Record<PartnerRole, number>>;
  /** Приглашения, по которым ещё можно войти */
  invites: number;
  /** Заказы, которые партнёр ещё не закончил */
  openOrders: number;
  /** Есть хотя бы одна версия тарифа: валюту больше не меняем */
  hasTariffs: boolean;
}

/** Журнал print_log: что сделали не с заказом. Слова — lib/print/admin/words. */
export const LOG_ACTIONS = [
  "partner_created",
  "partner_saved",
  "partner_status",
  "partner_country",
  "partner_invited",
  "cabinet_opened",
  "cabinet_left",
  "price_rule",
  "price_revert",
  "price_recalc",
  "rate_set",
  "tariff_proposed",
  "tariff_accepted",
  "tariff_declined",
  "tariff_countered",
  "tariff_withdrawn",
] as const;
export type LogAction = (typeof LOG_ACTIONS)[number];

export interface LogInput {
  partnerId: string | null;
  actor: string | null;
  action: LogAction;
  /** До 120 знаков: страна, вид, числа. Без имён, почты и адресов */
  ref?: string | null;
}
export interface LogLine {
  id: number;
  partnerId: string | null;
  side: "us" | "partner" | "system";
  actor: string | null;
  action: string;
  ref: string | null;
  at: string;
}

/** Семья ждёт цену: последний расчёт ушёл в «уточняем». */
export interface ReviewTask {
  id: string;
  familyId: string;
  country: string;
  zone: string;
  kind: PrintKind;
  copies: number;
  fileId: string | null;
  reason: string;
  totalKzt: number | null;
  partnerId: string | null;
  createdAt: string;
}

export type StatusResult = "ok" | "not_found" | "same" | "open_orders" | "not_allowed";

export interface PrintAdminStore {
  readonly kind: "memory" | "sql";
  partners(): Promise<PartnerCard[]>;
  card(id: string): Promise<PartnerCard | null>;
  /** id — ключ формы: второе нажатие вернёт того же партнёра. */
  create(o: { id: string; name: string; currency: string; by: string }): Promise<{ id: string; created: boolean }>;
  save(id: string, o: { name: string; currency: string; spec: PrintFileSpec; fileNote: string | null }, by: string): Promise<boolean>;
  /** Закрыть партнёра с незаконченными заказами нельзя. Пауза — с причиной. */
  setStatus(id: string, to: PartnerStatus, reason: string | null, by: string): Promise<StatusResult>;
  setCountry(id: string, c: PartnerCountry, by: string): Promise<boolean>;
  log(l: LogInput): Promise<void>;
  journal(f: { partnerId?: string; limit: number }): Promise<LogLine[]>;
  /** Старые первыми. Есть расчёт новее по той же стране и виду — задачи уже нет. */
  reviews(limit: number): Promise<ReviewTask[]>;
  review(id: string): Promise<ReviewTask | null>;
  /** Семьи с действующей ценой, которые ещё не заплатили. */
  carts(country: string, kind: PrintKind, now?: Date): Promise<number>;
  /** «Сообщить мне»: только число по странам. */
  interest(): Promise<{ country: string; families: number }[]>;
  /** Кто открыл файл заказа. Не записалось — файл не отдаём. */
  logAccess(o: { orderId: string; actor: string; what: "block" | "cover" }): Promise<void>;
}

/** Куда партнёра можно перевести из этого состояния. */
export const STATUS_MOVES: Readonly<Record<PartnerStatus, readonly PartnerStatus[]>> = {
  draft: ["active", "closed"],
  active: ["paused", "closed"],
  paused: ["active", "closed"],
  closed: ["paused"],
};
