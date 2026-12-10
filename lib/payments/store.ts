// S1а (флаг payments_v2): контракт хранилища заказов и прав + реализация в памяти (локально без базы и тесты).
// Адаптеры базы — lib/db/payments (supabase-js и Kysely, ADR 0001: запросы только в lib/db/**). Один контрактный тест
// на память и Kysely — lib/db/payments/store.test.ts. Без server-only: тесты и чистые модули импортируют типы.
//
// Идемпотентность без транзакций PostgREST (новые rpc запрещены): уникальные ключи (orders.idempotency_key,
// payment_events (provider, event_id), entitlements (order_id, sku)) + смена статуса сравнением-и-заменой
// (update … where status in (…)). Путь Kysely делает «оплачено → права» и «возврат → снять права» одной транзакцией.
import { randomUUID } from "node:crypto";
import type { QuoteLine } from "./pricing";

export type OrderStatus = "created" | "pending" | "paid" | "failed" | "cancelled" | "expired" | "refunded";
export type OrderMode = "demo" | "live";
export type EntitlementSource = "order" | "gift" | "org" | "demo" | "migration";

export type OrderItem = QuoteLine;

export interface OrderRow {
  id: string;
  number: number;
  family_id: string;
  /** Плательщик-аккаунт — с волной входа (S); пока null */
  account_id: string | null;
  org_ref: string | null;
  mode: OrderMode;
  status: OrderStatus;
  items: OrderItem[];
  amount_kzt: number;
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
}

export type NewOrder = Pick<
  OrderRow,
  "family_id" | "mode" | "items" | "amount_kzt" | "discount_kzt" | "price_version" | "discount_rule" | "provider" | "idempotency_key"
> &
  Partial<Pick<OrderRow, "account_id" | "org_ref" | "status" | "paid_at" | "created_at">>;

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
}

export interface PaymentsStore {
  /** Действующие строки прайса региона «*» на момент at (по SKU — последняя valid_from ≤ at). */
  prices(at: string): Promise<PriceRow[]>;
  /** Цены центра на момент at. */
  orgPrices(orgRef: string, at: string): Promise<Record<string, number>>;
  /** Новый заказ; тот же idempotency_key — существующий заказ и created = false. */
  insertOrder(o: NewOrder): Promise<{ order: OrderRow; created: boolean }>;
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
  /** Возврат → снять права заказа (Kysely — одна транзакция). null — статус не из from. */
  markRefunded(id: string, from: readonly OrderStatus[], patch: StatusPatch, reason: string): Promise<OrderRow | null>;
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
}

const now = () => new Date().toISOString();

export class MemoryPaymentsStore implements PaymentsStore {
  priceRows: PriceRow[] = [];
  orgRows: { org_ref: string; sku: string; amount_kzt: number; valid_from: string }[] = [];
  orders: OrderRow[] = [];
  events: (PaymentEventRow & { received_at: string })[] = [];
  entitlements: EntitlementRow[] = [];
  legacy: (LegacyOrder & { is_demo?: boolean })[] = [];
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

  async markRefunded(id: string, from: readonly OrderStatus[], patch: StatusPatch, reason: string) {
    const row = await this.setStatus(id, from, patch);
    const cur = await this.getOrder(id);
    if (cur?.status === "refunded") await this.revokeOrder(id, patch.refunded_at ?? now(), reason);
    return row;
  }

  async recordEvent(e: PaymentEventRow) {
    if (this.events.some((x) => x.provider === e.provider && x.event_id === e.event_id)) return false;
    this.events.push({ ...e, received_at: now() });
    return true;
  }

  async grant(rows: readonly NewEntitlement[]) {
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
}
