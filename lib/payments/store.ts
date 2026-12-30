// S1а (флаг payments_v2): контракт хранилища заказов и прав + реализация в памяти (локально без базы и тесты).
// Адаптеры базы — lib/db/payments (supabase-js и Kysely, ADR 0001: запросы только в lib/db/**). Один контрактный тест
// на память и Kysely — lib/db/payments/store.test.ts. Без server-only: тесты и чистые модули импортируют типы.
//
// Идемпотентность без транзакций PostgREST (новые rpc запрещены): уникальные ключи (orders.idempotency_key,
// payment_events (provider, event_id), entitlements (order_id, sku)) + смена статуса сравнением-и-заменой
// (update … where status in (…)). Путь Kysely делает «оплачено → права» и «возврат → снять права» одной транзакцией.
import { randomUUID } from "node:crypto";
import type { QuoteLine } from "./pricing";

export type OrderStatus = "created" | "pending" | "paid" | "failed" | "cancelled" | "expired" | "refunded" | "partially_refunded";
/** Л1f: promo — заказ на 0 ₸ по промокоду, без провайдера (тем же путём, что оплата: заказ, права, чек). */
export type OrderMode = "demo" | "live" | "promo";
export type EntitlementSource = "order" | "gift" | "org" | "demo" | "migration";
/** S3d (#1015): что сделал оператор с оплаченной печатью. null — ещё ничего (статус печати «оплачено»). */
export type PrintStage = "sent_to_print" | "shipped";
/**
 * Т12 (#1126): оплата действует — «оплачен» и «возвращён частично» (права остаются). Всюду, где раньше было status === "paid"
 * в смысле «семья заплатила и не получила деньги обратно целиком», — этот набор; полный возврат (refunded) его покидает.
 */
export const PAID_STATUSES: readonly OrderStatus[] = ["paid", "partially_refunded"];
export const isPaidStatus = (s: OrderStatus): boolean => s === "paid" || s === "partially_refunded";
/**
 * П2 (#1055): код возврата «первая книга за вычетом скидки второй» (refunds.reason_code). Такой возврат закрывает заказ, хотя вернули
 * меньше уплаченного: права сняты, refunded_kzt — сколько вернули на самом деле, разница удержана (может вернуться позже).
 */
export const NET_REFUND = "net_second_book";
/** П2 (#1055): удержанное вернули — вторую книгу тоже возвратили. */
export const HELD_REFUND = "held_second_book";
/** Открытые заказы: на (семья, товар) — не больше одного (orders.open_key, #1013). */
export const OPEN_STATUSES: readonly OrderStatus[] = ["created", "pending"];

export type OrderItem = QuoteLine;

export interface OrderRow {
  id: string;
  number: number;
  /** А6-2 (#1114 п. 3): регион, выдавший номер (префикс KZ1-…); null / нет — eu до А6-2 или флаг regions_v1 выключен. */
  number_region?: string | null;
  family_id: string;
  /** Плательщик-аккаунт — с волной входа (S); пока null */
  account_id: string | null;
  org_ref: string | null;
  mode: OrderMode;
  status: OrderStatus;
  items: OrderItem[];
  amount_kzt: number;
  /** Т12 (#1126): сумма завершённых возвратов (refunds.status = done); 0 — не возвращали, = amount_kzt — возвращён целиком */
  refunded_kzt: number;
  discount_kzt: number;
  currency: string;
  price_version: string;
  discount_rule: string | null;
  provider: string;
  provider_ref: string | null;
  idempotency_key: string;
  created_at: string;
  updated_at: string;
  paid_at: string | null;
  refunded_at: string | null;
  /** S3d (#1013): ключ товара, пока заказ открыт (created / pending): «book:main», «extra.tale2», «extra.lang.kk». Старые — null */
  open_key: string | null;
  /** S3d (#1015): печать передана в типографию / отправлена; null — оператор ещё ничего не отмечал */
  print_stage: PrintStage | null;
  print_stage_at: string | null;
  /** S2d: заявка на возврат (из кабинета или S3d — «двойная оплата», reason duplicate) */
  refund_requested_at: string | null;
  refund_request_reason: string | null;
}

/** Т12 (#1126): сколько по заказу остаётся оплаченным (после частичных возвратов) — основа зачёта и «вторая книга». */
export const netPaidKzt = (o: Pick<OrderRow, "amount_kzt" | "refunded_kzt">): number => Math.max(0, o.amount_kzt - (o.refunded_kzt ?? 0));

/** Т12 (#1126): строка возврата. requested — начат, сумма зарезервирована; done — деньги ушли; failed — провайдер отказал. */
export type RefundStatus = "requested" | "done" | "failed";
export interface RefundRow {
  id: string;
  order_id: string;
  amount_kzt: number;
  /** Код причины (REFUND_REASONS админки; «provider» — возврат, о котором сообщил банк) — без свободного текста */
  reason_code: string;
  status: RefundStatus;
  provider_refund_id: string | null;
  /** Кто: «actor_kind:actor_id», как в access_log */
  requested_by: string;
  created_at: string;
  done_at: string | null;
}
export type NewRefund = Pick<RefundRow, "order_id" | "amount_kzt" | "reason_code" | "requested_by"> & Partial<Pick<RefundRow, "status" | "provider_refund_id">>;

/** А6-2 (#1114 п. 3): номер заказа для людей — с префиксом региона, если он есть («KZ1-42»), иначе как раньше («42»). */
export function orderNumberLabel(o: Pick<OrderRow, "number" | "number_region">): string {
  return o.number_region ? `${o.number_region.toUpperCase()}-${o.number}` : String(o.number);
}

export type NewOrder = Pick<
  OrderRow,
  "family_id" | "mode" | "items" | "amount_kzt" | "discount_kzt" | "price_version" | "discount_rule" | "provider" | "idempotency_key"
> &
  Partial<Pick<OrderRow, "account_id" | "org_ref" | "status" | "paid_at" | "created_at" | "open_key">>;

export interface EntitlementRow {
  id: string;
  family_id: string;
  sku: string;
  source: EntitlementSource;
  order_id: string | null;
  granted_at: string;
  ends_at: string | null;
  revoked_at: string | null;
  revoke_reason: string | null;
}

export type NewEntitlement = Pick<EntitlementRow, "family_id" | "sku" | "source" | "order_id"> & Partial<Pick<EntitlementRow, "granted_at" | "ends_at">>;

export interface PriceRow {
  sku: string;
  kind: string;
  amount_kzt: number;
  active: boolean;
  version: string;
  valid_from: string;
}

export interface PaymentEventRow {
  provider: string;
  event_id: string;
  order_id: string | null;
  kind: "paid" | "failed" | "refunded";
  amount_kzt: number | null;
  body_hash: string;
}

/** Старый демо-заказ (demo_orders, paid_demo) — только чтение для совместимости и переноса. */
export interface LegacyOrder {
  id: string;
  family_id: string;
  product: string;
  extras: string[];
  amount_kzt: number;
  paid_at: string | null;
  created_at: string;
}

export interface StatusPatch {
  status: OrderStatus;
  provider_ref?: string | null;
  paid_at?: string | null;
  refunded_at?: string | null;
  refunded_kzt?: number;
  /** S3d: лишняя оплата — заявка на возврат «duplicate» (оператор видит её в «Заявках из кабинета») */
  refund_requested_at?: string | null;
  refund_request_reason?: string | null;
}

/** S3d: сколько оплачено за окно — по режиму (живые деньги и демо отдельно), только числа. */
export interface PaidTotals {
  live: { orders: number; kzt: number };
  demo: { orders: number; kzt: number };
}

/** #2035: orders.refund_request_reason — оплата пришла, когда семьи уже нет: прав нет, деньги вернуть (заявка в админке). */
export const FAMILY_DELETED = "family_deleted";
/** #2052: оплачен, но книгу по нему не печатаем — только вернуть деньги: семьи нет (#2035) или заказ оплачен вторым разом (S3d). */
export const NO_PRINT_REASONS = ["duplicate", FAMILY_DELETED] as const;
export const refundOnly = (o: { refund_request_reason?: string | null }): boolean => (NO_PRINT_REASONS as readonly string[]).includes(o.refund_request_reason ?? "");

export interface PaymentsStore {
  /** Действующие строки прайса региона «*» на момент at (по SKU — последняя valid_from ≤ at). */
  prices(at: string): Promise<PriceRow[]>;
  /** Цены центра на момент at. */
  orgPrices(orgRef: string, at: string): Promise<Record<string, number>>;
  /**
   * Новый заказ; тот же idempotency_key — существующий заказ и created = false. S3d (#1013): у семьи уже есть ОТКРЫТЫЙ заказ
   * с тем же open_key (параллельный вызов успел первым) — тот открытый заказ и created = false.
   */
  insertOrder(o: NewOrder): Promise<{ order: OrderRow; created: boolean }>;
  /** S3d (#1013): открытый (created / pending) заказ семьи на товар openKey или null. */
  openOrder(familyId: string, openKey: string): Promise<OrderRow | null>;
  /**
   * S3d (#1015): отметить печать оплаченного заказа — сравнением-и-заменой: сейчас print_stage один из from (null — не отмечено).
   * null — заказ не оплачен или отметка уже другая.
   */
  setPrintStage(id: string, from: readonly (PrintStage | null)[], to: PrintStage, at: string): Promise<OrderRow | null>;
  /** S3d (#1015): оплаченные заказы печати, где оператору есть что отметить (не отправленные), старые первыми — админка. #2052: без NO_PRINT_REASONS. */
  printQueue(limit: number): Promise<OrderRow[]>;
  getOrder(id: string): Promise<OrderRow | null>;
  orderByProviderRef(provider: string, ref: string): Promise<OrderRow | null>;
  /** Заказы семьи, новые первыми (до 100). */
  ordersOf(familyId: string): Promise<OrderRow[]>;
  /** Последние заказы всех семей — админка (до limit). */
  recentOrders(limit: number): Promise<OrderRow[]>;
  /** Сменить статус, если сейчас он один из from. null — статус уже другой (параллельный вызов успел). */
  setStatus(id: string, from: readonly OrderStatus[], patch: StatusPatch): Promise<OrderRow | null>;
  /** Оплачено → права (Kysely — одна транзакция). null — статус не из from; права всё равно дописываются, если заказ paid. */
  markPaid(id: string, from: readonly OrderStatus[], patch: StatusPatch, grants: readonly NewEntitlement[]): Promise<OrderRow | null>;
  /**
   * Т7а (#1041): оплаченный заказ оказался лишним в гонке двух уведомлений — заявка на возврат «duplicate» и снять права
   * (Kysely — одна транзакция). Сравнение-и-замена: только paid и ещё не «duplicate»; null — не тот статус или другой
   * обработчик успел первым (возврат у провайдера делает только тот, кто получил строку).
   */
  markDuplicate(id: string, at: string): Promise<OrderRow | null>;
  /**
   * Т7а (#1041): выполнить fn под замком до конца транзакции по ключу (advisory xact lock; «проверка перекрытия → оплачено»
   * не перемешиваются у двух уведомлений). Только Kysely; без метода — сервис полагается на повторную проверку после оплаты.
   */
  serialize?<T>(key: string, fn: (store: PaymentsStore) => Promise<T>): Promise<T>;
  /** Возврат → снять права заказа (Kysely — одна транзакция). null — статус не из from. */
  markRefunded(id: string, from: readonly OrderStatus[], patch: StatusPatch, reason: string): Promise<OrderRow | null>;
  /** Т12 (#1126): возвраты заказа, старые первыми. */
  refundsOf(orderId: string): Promise<RefundRow[]>;
  /**
   * Т12 (#1126): начать возврат — строка requested (сумма «зарезервирована» до ответа провайдера). Уже есть открытый (requested)
   * возврат того же заказа на ту же сумму и причину — он же и created = false: оборванный вызов доводится тем же ключом
   * провайдера (id строки), а не вторым возвратом. Проверку «сумма ≤ остатка» делает сервис (под serialize, если есть).
   */
  openRefund(r: NewRefund): Promise<{ refund: RefundRow; created: boolean }>;
  /**
   * Т12 (#1126): возврат прошёл (status done) → пересчёт заказа по сумме всех done-возвратов: refunded_kzt; статус
   * partially_refunded (права остаются) или refunded (= сумма заказа, права сняты, refunded_at). Идемпотентно и «самолечится»:
   * повтор на уже завершённом возврате только пересчитывает заказ. null — заказ не в paid / partially_refunded.
   */
  settleRefund(refundId: string, providerRefundId: string, at: string, reason: string): Promise<OrderRow | null>;
  /** Т12 (#1126): провайдер отказал — requested → failed (сумма освобождается). */
  failRefund(refundId: string, at: string): Promise<void>;
  /** Уведомление провайдера: true — новое, false — уже было (provider, event_id). */
  recordEvent(e: PaymentEventRow): Promise<boolean>;
  /** Выдать права; повтор (order_id, sku) — без изменений. */
  grant(rows: readonly NewEntitlement[]): Promise<void>;
  /** Снять права заказа. Сколько снято. */
  revokeOrder(orderId: string, at: string, reason: string): Promise<number>;
  entitlementsOf(familyId: string): Promise<EntitlementRow[]>;
  /** Оплаченные (демо) заказы старого пути семьи. */
  legacyOrders(familyId: string): Promise<LegacyOrder[]>;
  /** Все оплаченные (демо) заказы старого пути + is_demo семьи — для переноса (scripts/payments-backfill.ts). */
  legacyAll(): Promise<(LegacyOrder & { is_demo: boolean })[]>;
  /** Т3: заказы в одном из статусов, созданные раньше before (ISO), старые первыми — сверка зависших и тревога бота. */
  staleOrders(statuses: readonly OrderStatus[], before: string, limit: number): Promise<OrderRow[]>;
  /**
   * Т3: оплаченные с момента since заказы без единой строки права (оборванный шаг «оплачено → права»), старые первыми.
   * #1896: только заказы живых семей — заказ удалённой остаётся (Р16), но права ей записать уже некуда.
   */
  paidWithoutRights(since: string, limit: number): Promise<OrderRow[]>;
  /** #2035: семья ещё есть. Заказ удаление переживает (Р16), права без семьи записать нельзя. */
  familyExists(familyId: string): Promise<boolean>;
  /**
   * Т3, метрики бота: сколько семей (не демо), созданных в [from, to), владеют оплаченной книгой — действующее право
   * book.* из заказа или переноса demo_orders (источники order и migration; подарок, центр и демо-семьи — нет).
   * S3d (#1000): mode — только живые деньги (live: заказ mode = live) или только демо (demo: заказ mode = demo и перенос
   * demo_orders — там денег не было); без mode — все вместе.
   */
  paidBookFamilies(from: string, to: string, mode?: OrderMode): Promise<number>;
  /** Т3, метрики бота: позиции книг (без id семей) в заказах, оплаченных в [from, to), — цена и зачёт; до limit. S3d: mode — только этот режим. */
  paidBookLines(from: string, to: string, limit: number, mode?: OrderMode): Promise<PaidBookLine[]>;
  /** S3d (#985): оплаченные в [from, to) заказы — число и сумма по режиму (живые / демо). */
  paidTotals(from: string, to: string): Promise<PaidTotals>;
  /**
   * #997 (вторая книга −20 %): запомнить, что семья familyId — книга «для ещё одного родственника» плательщика payerFamilyId.
   * Одна связь на семью: повтор не меняет первую. false — связь не создана (сама на себя).
   */
  linkPayer(familyId: string, payerFamilyId: string): Promise<boolean>;
  /**
   * #997: семьи, чьи книги входят в «вторую книгу» этой семьи: плательщик (первым) и другие семьи того же плательщика (сама семья — нет).
   * Нет связи — пусто.
   */
  payerGroup(familyId: string): Promise<string[]>;
  /** Р2а: семьи, чей плательщик — payerFamilyId (сам плательщик — нет): что войдёт в «вторую книгу» ещё не начатой книги. */
  payerFamilies(payerFamilyId: string): Promise<string[]>;
}

/** Позиция книги из оплаченного заказа: только SKU и суммы. */
export interface PaidBookLine {
  sku: string;
  totalKzt: number;
  /** Зачтено уже уплаченное (доплата за повышение, печать после цифры) — такая строка не «цена книги» */
  creditKzt: number;
}

/** Позиции книг из jsonb items заказа: только SKU и суммы (без названий и мета). */
export function linesOf(items: unknown): PaidBookLine[] {
  if (!Array.isArray(items)) return [];
  return (items as { sku?: unknown; totalKzt?: unknown; creditKzt?: unknown }[])
    .filter((l) => typeof l.sku === "string" && l.sku.startsWith("book."))
    .map((l) => ({ sku: String(l.sku), totalKzt: Number(l.totalKzt) || 0, creditKzt: Number(l.creditKzt) || 0 }));
}

const now = () => new Date().toISOString();

export class MemoryPaymentsStore implements PaymentsStore {
  priceRows: PriceRow[] = [];
  orgRows: { org_ref: string; sku: string; amount_kzt: number; valid_from: string }[] = [];
  orders: OrderRow[] = [];
  events: (PaymentEventRow & { received_at: string })[] = [];
  entitlements: EntitlementRow[] = [];
  refunds: RefundRow[] = [];
  legacy: (LegacyOrder & { is_demo?: boolean })[] = [];
  /** #997: связи «семья → плательщик» (в базе — family_payers) */
  payerLinks = new Map<string, string>();
  /** Семьи для метрик бота (в базе — таблица families): без них paidBookFamilies считает 0. */
  families: { id: string; created_at: string; is_demo: boolean }[] = [];
  /** #1896: удалённые семьи — права им не записать (в базе — внешний ключ entitlements → families). */
  readonly goneFamilies = new Set<string>();
  private seq = 0;

  async prices(at: string) {
    const best = new Map<string, PriceRow>();
    for (const p of this.priceRows) {
      if (p.valid_from > at) continue;
      const cur = best.get(p.sku);
      if (!cur || p.valid_from > cur.valid_from) best.set(p.sku, p);
    }
    return structuredClone([...best.values()]);
  }

  async orgPrices(orgRef: string, at: string) {
    const out: Record<string, number> = {};
    const from: Record<string, string> = {};
    for (const p of this.orgRows) {
      if (p.org_ref !== orgRef || p.valid_from > at) continue;
      if (!from[p.sku] || p.valid_from > from[p.sku]!) {
        out[p.sku] = p.amount_kzt;
        from[p.sku] = p.valid_from;
      }
    }
    return out;
  }

  async insertOrder(o: NewOrder) {
    const prev = this.orders.find((x) => x.idempotency_key === o.idempotency_key);
    if (prev) return { order: structuredClone(prev), created: false };
    // как частичный уникальный индекс orders_open_key: проверка и вставка — без await между ними (атомарно в памяти)
    const open = o.open_key ? this.orders.find((x) => x.family_id === o.family_id && x.open_key === o.open_key && OPEN_STATUSES.includes(x.status)) : undefined;
    if (open) return { order: structuredClone(open), created: false };
    const t = now();
    const order: OrderRow = {
      id: randomUUID(),
      number: ++this.seq,
      account_id: null,
      org_ref: null,
      status: "created",
      currency: "KZT",
      provider_ref: null,
      created_at: t,
      updated_at: t,
      paid_at: null,
      refunded_at: null,
      refunded_kzt: 0,
      open_key: null,
      print_stage: null,
      print_stage_at: null,
      refund_requested_at: null,
      refund_request_reason: null,
      ...structuredClone(o),
    };
    this.orders.push(order);
    return { order: structuredClone(order), created: true };
  }

  async getOrder(id: string) {
    const o = this.orders.find((x) => x.id === id);
    return o ? structuredClone(o) : null;
  }

  async orderByProviderRef(provider: string, ref: string) {
    const o = this.orders.find((x) => x.provider === provider && x.provider_ref === ref);
    return o ? structuredClone(o) : null;
  }

  async openOrder(familyId: string, openKey: string) {
    const o = this.orders.find((x) => x.family_id === familyId && x.open_key === openKey && OPEN_STATUSES.includes(x.status));
    return o ? structuredClone(o) : null;
  }

  async setPrintStage(id: string, from: readonly (PrintStage | null)[], to: PrintStage, at: string) {
    const o = this.orders.find((x) => x.id === id);
    if (!o || !isPaidStatus(o.status) || !from.includes(o.print_stage ?? null)) return null;
    Object.assign(o, { print_stage: to, print_stage_at: at, updated_at: now() });
    return structuredClone(o);
  }

  async printQueue(limit: number) {
    return structuredClone(
      this.orders
        .filter((o) => isPaidStatus(o.status) && o.print_stage !== "shipped" && !refundOnly(o) && o.items.some((l) => l.sku.startsWith("book.print.")))
        .sort((a, b) => ((a.paid_at ?? a.created_at) < (b.paid_at ?? b.created_at) ? -1 : 1))
        .slice(0, limit),
    );
  }

  async ordersOf(familyId: string) {
    return structuredClone(this.orders.filter((o) => o.family_id === familyId).reverse().slice(0, 100));
  }

  async recentOrders(limit: number) {
    return structuredClone([...this.orders].reverse().slice(0, limit));
  }

  async setStatus(id: string, from: readonly OrderStatus[], patch: StatusPatch) {
    const o = this.orders.find((x) => x.id === id);
    if (!o || !from.includes(o.status)) return null;
    Object.assign(o, patch, { updated_at: now() });
    return structuredClone(o);
  }

  async markPaid(id: string, from: readonly OrderStatus[], patch: StatusPatch, grants: readonly NewEntitlement[]) {
    const row = await this.setStatus(id, from, patch);
    const cur = await this.getOrder(id);
    if (cur?.status === "paid") await this.grant(grants);
    return row;
  }

  async markDuplicate(id: string, at: string) {
    const o = this.orders.find((x) => x.id === id);
    if (!o || o.status !== "paid" || o.refund_request_reason === "duplicate") return null;
    Object.assign(o, { refund_requested_at: at, refund_request_reason: "duplicate", updated_at: now() });
    await this.revokeOrder(id, at, "duplicate");
    return structuredClone(o);
  }

  async markRefunded(id: string, from: readonly OrderStatus[], patch: StatusPatch, reason: string) {
    const row = await this.setStatus(id, from, patch);
    const cur = await this.getOrder(id);
    if (cur?.status === "refunded") await this.revokeOrder(id, patch.refunded_at ?? now(), reason);
    return row;
  }

  async refundsOf(orderId: string) {
    return structuredClone(this.refunds.filter((r) => r.order_id === orderId));
  }

  async openRefund(r: NewRefund) {
    const open = this.refunds.find((x) => x.order_id === r.order_id && x.status === "requested" && x.amount_kzt === r.amount_kzt && x.reason_code === r.reason_code);
    if (open) return { refund: structuredClone(open), created: false };
    const row: RefundRow = { id: randomUUID(), status: "requested", provider_refund_id: null, created_at: now(), done_at: null, ...structuredClone(r) };
    this.refunds.push(row);
    return { refund: structuredClone(row), created: true };
  }

  async settleRefund(refundId: string, providerRefundId: string, at: string, reason: string) {
    const r = this.refunds.find((x) => x.id === refundId);
    if (!r) return null;
    if (r.status === "requested") Object.assign(r, { status: "done", provider_refund_id: providerRefundId, done_at: at });
    const o = this.orders.find((x) => x.id === r.order_id);
    const done = this.refunds.filter((x) => x.order_id === o?.id && x.status === "done");
    const sum = done.reduce((a, x) => a + x.amount_kzt, 0);
    const net = done.some((x) => x.reason_code === NET_REFUND);
    // П2 (#1055): по закрытому «за вычетом» заказу вернули удержанное — растёт только сумма возврата
    if (o?.status === "refunded" && net && sum > o.refunded_kzt) {
      Object.assign(o, { refunded_kzt: Math.min(sum, o.amount_kzt), updated_at: now() });
      return structuredClone(o);
    }
    if (!o || !(isPaidStatus(o.status))) return null;
    const full = net || sum >= o.amount_kzt;
    Object.assign(o, { refunded_kzt: Math.max(o.refunded_kzt, Math.min(sum, o.amount_kzt)), status: full ? "refunded" : sum > 0 ? "partially_refunded" : o.status, updated_at: now() });
    if (full) {
      o.refunded_at = at;
      await this.revokeOrder(o.id, at, reason);
    }
    return structuredClone(o);
  }

  async failRefund(refundId: string, at: string) {
    const r = this.refunds.find((x) => x.id === refundId);
    if (r?.status === "requested") Object.assign(r, { status: "failed", done_at: at });
  }

  async recordEvent(e: PaymentEventRow) {
    if (this.events.some((x) => x.provider === e.provider && x.event_id === e.event_id)) return false;
    this.events.push({ ...e, received_at: now() });
    return true;
  }

  async grant(rows: readonly NewEntitlement[]) {
    if (rows.some((r) => this.goneFamilies.has(r.family_id))) throw new Error("entitlements_family_id_fkey");
    for (const r of rows) {
      if (r.order_id && this.entitlements.some((x) => x.order_id === r.order_id && x.sku === r.sku)) continue;
      this.entitlements.push({ id: randomUUID(), granted_at: now(), ends_at: null, revoked_at: null, revoke_reason: null, ...r });
    }
  }

  async revokeOrder(orderId: string, at: string, reason: string) {
    let n = 0;
    for (const e of this.entitlements) {
      if (e.order_id === orderId && !e.revoked_at) {
        e.revoked_at = at;
        e.revoke_reason = reason;
        n++;
      }
    }
    return n;
  }

  async entitlementsOf(familyId: string) {
    return structuredClone(this.entitlements.filter((e) => e.family_id === familyId));
  }

  async legacyOrders(familyId: string) {
    return structuredClone(
      this.legacy
        .filter((o) => o.family_id === familyId)
        .map((o) => {
          const row = { ...o };
          delete row.is_demo;
          return row as LegacyOrder;
        }),
    );
  }

  async legacyAll() {
    return structuredClone(this.legacy.map((o) => ({ ...o, is_demo: Boolean(o.is_demo) })));
  }

  async staleOrders(statuses: readonly OrderStatus[], before: string, limit: number) {
    return structuredClone(
      this.orders
        .filter((o) => statuses.includes(o.status) && o.created_at < before)
        .sort((a, b) => (a.created_at < b.created_at ? -1 : a.created_at > b.created_at ? 1 : a.number - b.number))
        .slice(0, limit),
    );
  }

  async familyExists(familyId: string) {
    return !this.goneFamilies.has(familyId);
  }

  async paidWithoutRights(since: string, limit: number) {
    return structuredClone(
      this.orders
        .filter((o) => isPaidStatus(o.status) && o.refund_request_reason !== "duplicate" && (o.paid_at ?? o.created_at) >= since && !this.goneFamilies.has(o.family_id) && !this.entitlements.some((e) => e.order_id === o.id))
        .sort((a, b) => ((a.paid_at ?? a.created_at) < (b.paid_at ?? b.created_at) ? -1 : 1))
        .slice(0, limit),
    );
  }

  async paidBookFamilies(from: string, to: string, mode?: OrderMode) {
    const inWindow = new Set(this.families.filter((f) => !f.is_demo && f.created_at >= from && f.created_at < to).map((f) => f.id));
    const modeOf = (e: EntitlementRow): OrderMode | null => (e.source === "migration" ? "demo" : (this.orders.find((o) => o.id === e.order_id)?.mode ?? null));
    const paid = this.entitlements.filter(
      (e) => e.sku.startsWith("book.") && !e.revoked_at && (e.source === "order" || e.source === "migration") && inWindow.has(e.family_id) && (!mode || modeOf(e) === mode),
    );
    return new Set(paid.map((e) => e.family_id)).size;
  }

  async paidTotals(from: string, to: string) {
    const out: PaidTotals = { live: { orders: 0, kzt: 0 }, demo: { orders: 0, kzt: 0 } };
    for (const o of this.orders) {
      const t = o.paid_at ?? o.created_at;
      if (!isPaidStatus(o.status) || t < from || t >= to || o.mode === "promo") continue;
      out[o.mode].orders++;
      out[o.mode].kzt += netPaidKzt(o); // Т12: частичный возврат уменьшает выручку окна

    }
    return out;
  }

  async linkPayer(familyId: string, payerFamilyId: string) {
    if (familyId === payerFamilyId) return false;
    if (!this.payerLinks.has(familyId)) this.payerLinks.set(familyId, payerFamilyId);
    return true;
  }

  async payerGroup(familyId: string) {
    const payer = this.payerLinks.get(familyId);
    if (!payer) return [];
    const others = [...this.payerLinks].filter(([f, p]) => p === payer && f !== familyId).map(([f]) => f);
    return [payer, ...others];
  }

  async payerFamilies(payerFamilyId: string) {
    return [...this.payerLinks].filter(([, p]) => p === payerFamilyId).map(([f]) => f);
  }

  async paidBookLines(from: string, to: string, limit: number, mode?: OrderMode) {
    return this.orders
      .filter((o) => isPaidStatus(o.status) && (!mode || o.mode === mode) && (o.paid_at ?? o.created_at) >= from && (o.paid_at ?? o.created_at) < to)
      .flatMap((o) => o.items.filter((l) => l.sku.startsWith("book.")).map((l) => ({ sku: l.sku, totalKzt: l.totalKzt, creditKzt: l.creditKzt ?? 0 })))
      .slice(0, limit);
  }
}
