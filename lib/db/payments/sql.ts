// S1а: хранилище заказов и прав на Kysely + pg (каркас А3в, docs/REPOSITORY.md). Тот же контракт PaymentsStore, что у
// памяти и supabase-js — один контрактный тест (lib/db/payments/store.test.ts, PGlite). Отличие: «оплачено → права» и
// «возврат → снять права» — одной транзакцией (withTx), а не двумя шагами.
import { linesOf } from "@/lib/payments/store";
import type { EntitlementRow, LegacyOrder, NewEntitlement, NewOrder, OrderRow, OrderStatus, PaidBookLine, PaymentEventRow, PaymentsStore, StatusPatch } from "@/lib/payments/store";
import { json, withTx, type DbOrTx } from "@/lib/db/sql/core";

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
] as const;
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
  constructor(private db: DbOrTx) {}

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
    const inserted = await tagged("orders", () =>
      this.db
        .insertInto("orders")
        .values({ ...o, items: json(o.items) })
        .onConflict((oc) => oc.column("idempotency_key").doNothing())
        .returning(ORDER_COLS)
        .executeTakeFirst(),
    );
    if (inserted) return { order: asOrder(inserted), created: true };
    const prev = await tagged("orders", () =>
      this.db.selectFrom("orders").select(ORDER_COLS).where("idempotency_key", "=", o.idempotency_key).executeTakeFirstOrThrow(),
    );
    return { order: asOrder(prev), created: false };
  }

  async getOrder(id: string) {
    const r = await tagged("orders", () => this.db.selectFrom("orders").select(ORDER_COLS).where("id", "=", id).executeTakeFirst());
    return r ? asOrder(r) : null;
  }

  async orderByProviderRef(provider: string, ref: string) {
    const r = await tagged("orders", () =>
      this.db.selectFrom("orders").select(ORDER_COLS).where("provider", "=", provider).where("provider_ref", "=", ref).executeTakeFirst(),
    );
    return r ? asOrder(r) : null;
  }

  async ordersOf(familyId: string) {
    const rows = await tagged("orders", () =>
      this.db.selectFrom("orders").select(ORDER_COLS).where("family_id", "=", familyId).orderBy("created_at", "desc").orderBy("number", "desc").limit(100).execute(),
    );
    return rows.map(asOrder);
  }

  async recentOrders(limit: number) {
    const rows = await tagged("orders", () => this.db.selectFrom("orders").select(ORDER_COLS).orderBy("created_at", "desc").limit(limit).execute());
    return rows.map(asOrder);
  }

  async setStatus(id: string, from: readonly OrderStatus[], patch: StatusPatch) {
    return setStatusIn(this.db, id, from, patch);
  }

  async markPaid(id: string, from: readonly OrderStatus[], patch: StatusPatch, grants: readonly NewEntitlement[]) {
    return withTx(this.db, async (tx) => {
      const row = await setStatusIn(tx, id, from, patch);
      const status = row?.status ?? (await new SqlPaymentsStore(tx).getOrder(id))?.status;
      if (status === "paid") await new SqlPaymentsStore(tx).grant(grants);
      return row;
    });
  }

  async markRefunded(id: string, from: readonly OrderStatus[], patch: StatusPatch, reason: string) {
    return withTx(this.db, async (tx) => {
      const row = await setStatusIn(tx, id, from, patch);
      const status = row?.status ?? (await new SqlPaymentsStore(tx).getOrder(id))?.status;
      if (status === "refunded") await new SqlPaymentsStore(tx).revokeOrder(id, patch.refunded_at ?? new Date().toISOString(), reason);
      return row;
    });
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
        .select(ORDER_COLS)
        .where("status", "in", [...statuses])
        .where("created_at", "<", before)
        .orderBy("created_at", "asc")
        .orderBy("number", "asc")
        .limit(limit)
        .execute(),
    );
    return rows.map(asOrder);
  }

  async paidWithoutRights(since: string, limit: number) {
    const rows = await tagged("orders", () =>
      this.db
        .selectFrom("orders")
        .select(ORDER_COLS)
        .where("status", "=", "paid")
        .where("paid_at", ">=", since)
        .where((eb) => eb.not(eb.exists(eb.selectFrom("entitlements").select("entitlements.id").whereRef("entitlements.order_id", "=", "orders.id"))))
        .orderBy("paid_at", "asc")
        .limit(limit)
        .execute(),
    );
    return rows.map(asOrder);
  }

  async paidBookFamilies(from: string, to: string) {
    const rows = await tagged("entitlements", () =>
      this.db
        .selectFrom("entitlements")
        .innerJoin("families", "families.id", "entitlements.family_id")
        .select("entitlements.family_id")
        .distinct()
        .where("entitlements.sku", "like", "book.%")
        .where("entitlements.revoked_at", "is", null)
        .where("entitlements.source", "in", ["order", "migration"])
        .where("families.is_demo", "=", false)
        .where("families.created_at", ">=", from)
        .where("families.created_at", "<", to)
        .execute(),
    );
    return rows.length;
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

  async paidBookLines(from: string, to: string, limit: number): Promise<PaidBookLine[]> {
    const rows = await tagged("orders", () =>
      this.db.selectFrom("orders").select("items").where("status", "=", "paid").where("paid_at", ">=", from).where("paid_at", "<", to).orderBy("paid_at", "asc").limit(limit).execute(),
    );
    return rows.flatMap((o) => linesOf(o.items));
  }
}

async function setStatusIn(db: DbOrTx, id: string, from: readonly OrderStatus[], patch: StatusPatch): Promise<OrderRow | null> {
  const r = await tagged("orders", () =>
    db
      .updateTable("orders")
      .set({ ...patch, updated_at: new Date().toISOString() })
      .where("id", "=", id)
      .where("status", "in", [...from])
      .returning(ORDER_COLS)
      .executeTakeFirst(),
  );
  return r ? asOrder(r) : null;
}
