// S1а: хранилище заказов и прав на Kysely + pg (каркас А3в, docs/REPOSITORY.md). Тот же контракт PaymentsStore, что у
// памяти и supabase-js — один контрактный тест (lib/db/payments/store.test.ts, PGlite). Отличие: «оплачено → права» и
// «возврат → снять права» — одной транзакцией (withTx), а не двумя шагами.
import { linesOf, NET_REFUND, NO_PRINT_REASONS, OPEN_STATUSES, PAID_STATUSES } from "@/lib/payments/store";
import type {
  EntitlementRow,
  LegacyOrder,
  NewEntitlement,
  NewOrder,
  OrderMode,
  OrderRow,
  OrderStatus,
  PaidBookLine,
  PaidTotals,
  PaymentEventRow,
  PaymentsStore,
  PrintStage,
  NewRefund,
  RefundRow,
  StatusPatch,
} from "@/lib/payments/store";
import { json, jsonArrayHasPrefix, withTx, xactLock, type DbOrTx } from "@/lib/db/sql/core";

async function tagged<T>(table: string, run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (e) {
    throw new Error(`${table}: ${e instanceof Error ? e.message.slice(0, 160) : "ошибка базы"}`);
  }
}

const ORDER_COLS = [
  "id",
  "number",
  "family_id",
  "account_id",
  "org_ref",
  "mode",
  "status",
  "items",
  "amount_kzt",
  "discount_kzt",
  "currency",
  "price_version",
  "discount_rule",
  "provider",
  "provider_ref",
  "idempotency_key",
  "created_at",
  "updated_at",
  "paid_at",
  "refunded_at",
  "refunded_kzt",
  "open_key",
  "print_stage",
  "print_stage_at",
  "refund_requested_at",
  "refund_request_reason",
] as const;
/** А6-2 (#1114 п. 3): с флагом regions_v1 — ещё регион номера (колонка появляется миграцией 20261213090000; без флага не читаем). */
const ORDER_COLS_REGION = [...ORDER_COLS, "number_region"] as const;
type OrderCols = typeof ORDER_COLS | typeof ORDER_COLS_REGION;

/** А6-2: numberRegion — регион этой базы: новый заказ получает префикс номера (KZ1-…); null — как до А6-2. */
export interface SqlPaymentsOpts {
  numberRegion?: string | null;
}

const REFUND_COLS = ["id", "order_id", "amount_kzt", "reason_code", "status", "provider_refund_id", "requested_by", "created_at", "done_at"] as const;
const ENT_COLS = ["id", "family_id", "sku", "source", "order_id", "granted_at", "ends_at", "revoked_at", "revoke_reason"] as const;
const LEGACY_COLS = ["id", "family_id", "product", "extras", "amount_kzt", "paid_at", "created_at"] as const;

const asOrder = (r: unknown): OrderRow => {
  const o = r as OrderRow;
  return { ...o, items: Array.isArray(o.items) ? o.items : [] };
};
const asLegacy = (r: { extras: unknown; amount_kzt: unknown }) =>
  ({ ...(r as object), extras: Array.isArray(r.extras) ? (r.extras as string[]) : [], amount_kzt: Number(r.amount_kzt) || 0 }) as LegacyOrder;

function latestPerSku<T extends { sku: string }>(rows: T[]): T[] {
  const seen = new Set<string>();
  return rows.filter((r) => (seen.has(r.sku) ? false : (seen.add(r.sku), true)));
}

export class SqlPaymentsStore implements PaymentsStore {
  private readonly cols: OrderCols;
  constructor(
    private db: DbOrTx,
    private o: SqlPaymentsOpts = {},
  ) {
    this.cols = o.numberRegion ? ORDER_COLS_REGION : ORDER_COLS;
  }

  async prices(at: string) {
    const rows = await tagged("prices", () =>
      this.db
        .selectFrom("prices")
        .select(["sku", "kind", "amount_kzt", "active", "version", "valid_from"])
        .where("region", "=", "*")
        .where("valid_from", "<=", at)
        .where((eb) => eb.or([eb("valid_to", "is", null), eb("valid_to", ">", at)]))
        .orderBy("valid_from", "desc")
        .limit(500)
        .execute(),
    );
    return latestPerSku(rows);
  }

  async orgPrices(orgRef: string, at: string) {
    const rows = await tagged("org_prices", () =>
      this.db
        .selectFrom("org_prices")
        .select(["sku", "amount_kzt"])
        .where("org_ref", "=", orgRef)
        .where("valid_from", "<=", at)
        .where((eb) => eb.or([eb("valid_to", "is", null), eb("valid_to", ">", at)]))
        .orderBy("valid_from", "desc")
        .limit(200)
        .execute(),
    );
    return Object.fromEntries(latestPerSku(rows).map((r) => [r.sku, r.amount_kzt]));
  }

  async insertOrder(o: NewOrder) {
    // без цели конфликта: «ничего не делать» и при том же ключе идемпотентности, и при открытом заказе на тот же товар
    // (частичный уникальный индекс orders_open_key, #1013)
    const inserted = await tagged("orders", () =>
      this.db
        .insertInto("orders")
        .values({ ...o, items: json(o.items), ...(this.o.numberRegion ? { number_region: this.o.numberRegion } : {}) })
        .onConflict((oc) => oc.doNothing())
        .returning(this.cols)
        .executeTakeFirst(),
    );
    if (inserted) return { order: asOrder(inserted), created: true };
    const prev = await tagged("orders", () => this.db.selectFrom("orders").select(this.cols).where("idempotency_key", "=", o.idempotency_key).executeTakeFirst());
    if (prev) return { order: asOrder(prev), created: false };
    const open = o.open_key ? await this.openOrder(o.family_id, o.open_key) : null;
    if (open) return { order: open, created: false };
    throw new Error("orders: заказ не записан и не найден");
  }

  async openOrder(familyId: string, openKey: string) {
    const r = await tagged("orders", () =>
      this.db
        .selectFrom("orders")
        .select(this.cols)
        .where("family_id", "=", familyId)
        .where("open_key", "=", openKey)
        .where("status", "in", [...OPEN_STATUSES])
        .orderBy("created_at", "desc")
        .executeTakeFirst(),
    );
    return r ? asOrder(r) : null;
  }

  async setPrintStage(id: string, from: readonly (PrintStage | null)[], to: PrintStage, at: string) {
    const stages = from.filter((x): x is PrintStage => x !== null);
    const r = await tagged("orders", () =>
      this.db
        .updateTable("orders")
        .set({ print_stage: to, print_stage_at: at, updated_at: new Date().toISOString() })
        .where("id", "=", id)
        .where("status", "in", [...PAID_STATUSES])
        .where((eb) => eb.or([...(from.includes(null) ? [eb("print_stage", "is", null)] : []), ...(stages.length ? [eb("print_stage", "in", stages)] : [])]))
        .returning(this.cols)
        .executeTakeFirst(),
    );
    return r ? asOrder(r) : null;
  }

  async printQueue(limit: number) {
    const rows = await tagged("orders", () =>
      this.db
        .selectFrom("orders")
        .select(this.cols)
        .where("status", "in", [...PAID_STATUSES])
        .where((eb) => eb.or([eb("print_stage", "is", null), eb("print_stage", "<>", "shipped")]))
        .where((eb) => eb.or([eb("refund_request_reason", "is", null), eb("refund_request_reason", "not in", [...NO_PRINT_REASONS])]))
        .where(jsonArrayHasPrefix("items", "sku", "book.print."))
        .orderBy("paid_at", "asc")
        .limit(limit)
        .execute(),
    );
    return rows.map(asOrder);
  }

  async getOrder(id: string) {
    const r = await tagged("orders", () => this.db.selectFrom("orders").select(this.cols).where("id", "=", id).executeTakeFirst());
    return r ? asOrder(r) : null;
  }

  async orderByProviderRef(provider: string, ref: string) {
    const r = await tagged("orders", () =>
      this.db.selectFrom("orders").select(this.cols).where("provider", "=", provider).where("provider_ref", "=", ref).executeTakeFirst(),
    );
    return r ? asOrder(r) : null;
  }

  async ordersOf(familyId: string) {
    const rows = await tagged("orders", () =>
      this.db.selectFrom("orders").select(this.cols).where("family_id", "=", familyId).orderBy("created_at", "desc").orderBy("number", "desc").limit(100).execute(),
    );
    return rows.map(asOrder);
  }

  async recentOrders(limit: number) {
    const rows = await tagged("orders", () => this.db.selectFrom("orders").select(this.cols).orderBy("created_at", "desc").limit(limit).execute());
    return rows.map(asOrder);
  }

  async setStatus(id: string, from: readonly OrderStatus[], patch: StatusPatch) {
    return setStatusIn(this.db, id, from, patch, this.cols);
  }

  async markPaid(id: string, from: readonly OrderStatus[], patch: StatusPatch, grants: readonly NewEntitlement[]) {
    return withTx(this.db, async (tx) => {
      const row = await setStatusIn(tx, id, from, patch, this.cols);
      const status = row?.status ?? (await new SqlPaymentsStore(tx, this.o).getOrder(id))?.status;
      if (status === "paid") await new SqlPaymentsStore(tx, this.o).grant(grants);
      return row;
    });
  }

  async markDuplicate(id: string, at: string) {
    return withTx(this.db, async (tx) => {
      const r = await tagged("orders", () =>
        tx
          .updateTable("orders")
          .set({ refund_requested_at: at, refund_request_reason: "duplicate", updated_at: new Date().toISOString() })
          .where("id", "=", id)
          .where("status", "=", "paid")
          .where((eb) => eb.or([eb("refund_request_reason", "is", null), eb("refund_request_reason", "<>", "duplicate")]))
          .returning(this.cols)
          .executeTakeFirst(),
      );
      if (!r) return null;
      await new SqlPaymentsStore(tx, this.o).revokeOrder(id, at, "duplicate");
      return asOrder(r);
    });
  }

  /** Т7а (#1041): замок «семья + товар» до конца транзакции; fn получает хранилище этой же транзакции (markPaid — в ней же). */
  async serialize<T>(key: string, fn: (store: PaymentsStore) => Promise<T>): Promise<T> {
    return withTx(this.db, async (tx) => {
      await xactLock(tx, key);
      return fn(new SqlPaymentsStore(tx, this.o));
    });
  }

  async markRefunded(id: string, from: readonly OrderStatus[], patch: StatusPatch, reason: string) {
    return withTx(this.db, async (tx) => {
      const row = await setStatusIn(tx, id, from, patch, this.cols);
      const status = row?.status ?? (await new SqlPaymentsStore(tx, this.o).getOrder(id))?.status;
      if (status === "refunded") await new SqlPaymentsStore(tx, this.o).revokeOrder(id, patch.refunded_at ?? new Date().toISOString(), reason);
      return row;
    });
  }

  async refundsOf(orderId: string) {
    const rows = await tagged("refunds", () => this.db.selectFrom("refunds").select(REFUND_COLS).where("order_id", "=", orderId).orderBy("created_at", "asc").limit(200).execute());
    return rows as RefundRow[];
  }

  async openRefund(r: NewRefund) {
    return withTx(this.db, async (tx) => {
      await xactLock(tx, `refund:${r.order_id}`);
      const open = await tagged("refunds", () =>
        tx
          .selectFrom("refunds")
          .select(REFUND_COLS)
          .where("order_id", "=", r.order_id)
          .where("status", "=", "requested")
          .where("amount_kzt", "=", r.amount_kzt)
          .where("reason_code", "=", r.reason_code)
          .executeTakeFirst(),
      );
      if (open) return { refund: open as RefundRow, created: false };
      const row = await tagged("refunds", () => tx.insertInto("refunds").values({ ...r, status: r.status ?? "requested" }).returning(REFUND_COLS).executeTakeFirstOrThrow());
      return { refund: row as RefundRow, created: true };
    });
  }

  /** Возврат done и пересчёт заказа — одна транзакция под замком заказа (параллельные возвраты считаются по очереди). */
  async settleRefund(refundId: string, providerRefundId: string, at: string, reason: string) {
    return withTx(this.db, async (tx) => {
      const ref = await tagged("refunds", () => tx.selectFrom("refunds").select(["order_id"]).where("id", "=", refundId).executeTakeFirst());
      if (!ref) return null;
      await xactLock(tx, `refund:${ref.order_id}`);
      await tagged("refunds", () =>
        tx.updateTable("refunds").set({ status: "done", provider_refund_id: providerRefundId, done_at: at }).where("id", "=", refundId).where("status", "=", "requested").execute(),
      );
      const sum = await tagged("refunds", () =>
        tx.selectFrom("refunds").select((eb) => eb.fn.sum<string>("amount_kzt").as("kzt")).where("order_id", "=", ref.order_id).where("status", "=", "done").executeTakeFirst(),
      );
      const order = await tagged("orders", () => tx.selectFrom("orders").select(["amount_kzt", "refunded_kzt", "status"]).where("id", "=", ref.order_id).executeTakeFirst());
      // П2 (#1055): возврат «за вычетом скидки второй книги» закрывает заказ; позже по закрытому может вернуться удержанное
      const net = Boolean(
        await tagged("refunds", () => tx.selectFrom("refunds").select("id").where("order_id", "=", ref.order_id).where("status", "=", "done").where("reason_code", "=", NET_REFUND).executeTakeFirst()),
      );
      if (order?.status === "refunded" && net) {
        const back = Math.min(Number(sum?.kzt) || 0, order.amount_kzt);
        if (back <= order.refunded_kzt) return null;
        const row = await tagged("orders", () =>
          tx.updateTable("orders").set({ refunded_kzt: back, updated_at: new Date().toISOString() }).where("id", "=", ref.order_id).returning(this.cols).executeTakeFirst(),
        );
        return row ? asOrder(row) : null;
      }
      if (!order || (order.status !== "paid" && order.status !== "partially_refunded")) return null;
      const total = Math.min(Number(sum?.kzt) || 0, order.amount_kzt);
      const full = net || total >= order.amount_kzt;
      const row = await tagged("orders", () =>
        tx
          .updateTable("orders")
          .set({
            refunded_kzt: Math.max(order.refunded_kzt, total),
            status: full ? "refunded" : total > 0 ? "partially_refunded" : order.status,
            ...(full ? { refunded_at: at } : {}),
            updated_at: new Date().toISOString(),
          })
          .where("id", "=", ref.order_id)
          .returning(this.cols)
          .executeTakeFirst(),
      );
      if (row && full) await new SqlPaymentsStore(tx, this.o).revokeOrder(ref.order_id, at, reason);
      return row ? asOrder(row) : null;
    });
  }

  async failRefund(refundId: string, at: string) {
    await tagged("refunds", () => this.db.updateTable("refunds").set({ status: "failed", done_at: at }).where("id", "=", refundId).where("status", "=", "requested").execute());
  }

  async recordEvent(e: PaymentEventRow) {
    const r = await tagged("payment_events", () =>
      this.db
        .insertInto("payment_events")
        .values(e)
        .onConflict((oc) => oc.columns(["provider", "event_id"]).doNothing())
        .returning("id")
        .executeTakeFirst(),
    );
    return Boolean(r);
  }

  async grant(rows: readonly NewEntitlement[]) {
    const withOrder = rows.filter((r) => r.order_id);
    const without = rows.filter((r) => !r.order_id);
    if (withOrder.length > 0) {
      await tagged("entitlements", () =>
        this.db
          .insertInto("entitlements")
          .values([...withOrder])
          .onConflict((oc) => oc.columns(["order_id", "sku"]).doNothing())
          .execute(),
      );
    }
    if (without.length > 0) await tagged("entitlements", () => this.db.insertInto("entitlements").values([...without]).execute());
  }

  async revokeOrder(orderId: string, at: string, reason: string) {
    const r = await tagged("entitlements", () =>
      this.db
        .updateTable("entitlements")
        .set({ revoked_at: at, revoke_reason: reason })
        .where("order_id", "=", orderId)
        .where("revoked_at", "is", null)
        .executeTakeFirst(),
    );
    return Number(r.numUpdatedRows);
  }

  async entitlementsOf(familyId: string) {
    const rows = await tagged("entitlements", () => this.db.selectFrom("entitlements").select(ENT_COLS).where("family_id", "=", familyId).limit(200).execute());
    return rows as EntitlementRow[];
  }

  async legacyOrders(familyId: string) {
    const rows = await tagged("demo_orders", () =>
      this.db
        .selectFrom("demo_orders")
        .select(LEGACY_COLS)
        .where("family_id", "=", familyId)
        .where("status", "=", "paid_demo")
        .orderBy("created_at", "asc")
        .limit(50)
        .execute(),
    );
    return rows.map(asLegacy);
  }

  async legacyAll() {
    const rows = await tagged("demo_orders", () =>
      this.db
        .selectFrom("demo_orders")
        .innerJoin("families", "families.id", "demo_orders.family_id")
        .select([
          "demo_orders.id",
          "demo_orders.family_id",
          "demo_orders.product",
          "demo_orders.extras",
          "demo_orders.amount_kzt",
          "demo_orders.paid_at",
          "demo_orders.created_at",
          "families.is_demo",
        ])
        .where("demo_orders.status", "=", "paid_demo")
        .orderBy("demo_orders.created_at", "asc")
        .execute(),
    );
    return rows.map((r) => ({ ...asLegacy(r), is_demo: Boolean(r.is_demo) }));
  }

  async staleOrders(statuses: readonly OrderStatus[], before: string, limit: number) {
    const rows = await tagged("orders", () =>
      this.db
        .selectFrom("orders")
        .select(this.cols)
        .where("status", "in", [...statuses])
        .where("created_at", "<", before)
        .orderBy("created_at", "asc")
        .orderBy("number", "asc")
        .limit(limit)
        .execute(),
    );
    return rows.map(asOrder);
  }

  async familyExists(familyId: string) {
    return Boolean(await this.db.selectFrom("families").select("id").where("id", "=", familyId).executeTakeFirst());
  }

  async paidWithoutRights(since: string, limit: number) {
    const rows = await tagged("orders", () =>
      this.db
        .selectFrom("orders")
        .select(this.cols)
        .where("status", "in", [...PAID_STATUSES])
        .where("paid_at", ">=", since)
        .where((eb) => eb.or([eb("refund_request_reason", "is", null), eb("refund_request_reason", "<>", "duplicate")]))
        .where((eb) => eb.not(eb.exists(eb.selectFrom("entitlements").select("entitlements.id").whereRef("entitlements.order_id", "=", "orders.id"))))
        .where((eb) => eb.exists(eb.selectFrom("families").select("families.id").whereRef("families.id", "=", "orders.family_id"))) // #1896: семью удалили — заказ остался, права выдать некому
        .orderBy("paid_at", "asc")
        .limit(limit)
        .execute(),
    );
    return rows.map(asOrder);
  }

  async paidBookFamilies(from: string, to: string, mode?: OrderMode) {
    let q = this.db
      .selectFrom("entitlements")
      .innerJoin("families", "families.id", "entitlements.family_id")
      .leftJoin("orders", "orders.id", "entitlements.order_id")
      .select("entitlements.family_id")
      .distinct()
      .where("entitlements.sku", "like", "book.%")
      .where("entitlements.revoked_at", "is", null)
      .where("entitlements.source", "in", ["order", "migration"])
      .where("families.is_demo", "=", false)
      .where("families.created_at", ">=", from)
      .where("families.created_at", "<", to);
    // перенос demo_orders (migration) — демо: денег там не было
    if (mode === "live") q = q.where("entitlements.source", "=", "order").where("orders.mode", "=", "live");
    if (mode === "demo") q = q.where((eb) => eb.or([eb("entitlements.source", "=", "migration"), eb("orders.mode", "=", "demo")]));
    const rows = await tagged("entitlements", () => q.execute());
    return rows.length;
  }

  async paidTotals(from: string, to: string): Promise<PaidTotals> {
    const rows = await tagged("orders", () =>
      this.db
        .selectFrom("orders")
        .select((eb) => ["mode", eb.fn.countAll<string>().as("n"), eb.fn.sum<string>("amount_kzt").as("kzt"), eb.fn.sum<string>("refunded_kzt").as("back")])
        .where("status", "in", [...PAID_STATUSES])
        .where("paid_at", ">=", from)
        .where("paid_at", "<", to)
        .groupBy("mode")
        .execute(),
    );
    const out: PaidTotals = { live: { orders: 0, kzt: 0 }, demo: { orders: 0, kzt: 0 } };
    for (const r of rows) {
      if (r.mode !== "live" && r.mode !== "demo") continue;
      out[r.mode] = { orders: Number(r.n) || 0, kzt: (Number(r.kzt) || 0) - (Number(r.back) || 0) }; // Т12: частичный возврат уменьшает выручку
    }
    return out;
  }

  async linkPayer(familyId: string, payerFamilyId: string) {
    if (familyId === payerFamilyId) return false;
    await tagged("family_payers", () =>
      this.db.insertInto("family_payers").values({ family_id: familyId, payer_family_id: payerFamilyId }).onConflict((oc) => oc.column("family_id").doNothing()).execute(),
    );
    return true;
  }

  async payerGroup(familyId: string) {
    const mine = await tagged("family_payers", () => this.db.selectFrom("family_payers").select("payer_family_id").where("family_id", "=", familyId).executeTakeFirst());
    if (!mine) return [];
    const rows = await tagged("family_payers", () =>
      this.db.selectFrom("family_payers").select("family_id").where("payer_family_id", "=", mine.payer_family_id).where("family_id", "<>", familyId).limit(200).execute(),
    );
    return [mine.payer_family_id, ...rows.map((r) => r.family_id)];
  }

  async payerFamilies(payerFamilyId: string) {
    const rows = await tagged("family_payers", () =>
      this.db.selectFrom("family_payers").select("family_id").where("payer_family_id", "=", payerFamilyId).limit(200).execute(),
    );
    return rows.map((r) => r.family_id);
  }

  async paidBookLines(from: string, to: string, limit: number, mode?: OrderMode): Promise<PaidBookLine[]> {
    let q = this.db.selectFrom("orders").select("items").where("status", "in", [...PAID_STATUSES]).where("paid_at", ">=", from).where("paid_at", "<", to);
    if (mode) q = q.where("mode", "=", mode);
    const rows = await tagged("orders", () => q.orderBy("paid_at", "asc").limit(limit).execute());
    return rows.flatMap((o) => linesOf(o.items));
  }
}

async function setStatusIn(db: DbOrTx, id: string, from: readonly OrderStatus[], patch: StatusPatch, cols: OrderCols = ORDER_COLS): Promise<OrderRow | null> {
  const r = await tagged("orders", () =>
    db
      .updateTable("orders")
      .set({ ...patch, updated_at: new Date().toISOString() })
      .where("id", "=", id)
      .where("status", "in", [...from])
      .returning(cols)
      .executeTakeFirst(),
  );
  return r ? asOrder(r) : null;
}
