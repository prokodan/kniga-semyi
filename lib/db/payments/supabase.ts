// S1а: хранилище заказов и прав на supabase-js (путь по умолчанию, пока область payments не переведена на Kysely).
// Контракт — PaymentsStore (lib/payments/store.ts). Транзакций через PostgREST нет: «оплачено → права» — смена статуса
// сравнением-и-заменой, затем upsert прав с ignoreDuplicates; повтор вызова доводит оборванный шаг.
// Ошибки — «<таблица>: <текст>», без данных семьи.
import type { SupabaseClient } from "@supabase/supabase-js";
import { linesOf, NET_REFUND, NO_PRINT_REASONS, OPEN_STATUSES, PAID_STATUSES } from "@/lib/payments/store";
import type {
  EntitlementRow,
  LegacyOrder,
  NewEntitlement,
  NewOrder,
  OrderMode,
  OrderRow,
  OrderStatus,
  PaidTotals,
  PaymentEventRow,
  NewRefund,
  PaymentsStore,
  PriceRow,
  RefundRow,
  PrintStage,
  StatusPatch,
} from "@/lib/payments/store";

const ORDER_COLS =
  "id, number, family_id, account_id, org_ref, mode, status, items, amount_kzt, discount_kzt, currency, price_version, discount_rule, provider, provider_ref, idempotency_key, created_at, updated_at, paid_at, refunded_at, refunded_kzt, open_key, print_stage, print_stage_at, refund_requested_at, refund_request_reason";
const REFUND_COLS = "id, order_id, amount_kzt, reason_code, status, provider_refund_id, requested_by, created_at, done_at";
const ENT_COLS = "id, family_id, sku, source, order_id, granted_at, ends_at, revoked_at, revoke_reason";

function fail(table: string, e: { message: string }): never {
  throw new Error(`${table}: ${e.message.slice(0, 160)}`);
}

const asOrder = (r: unknown): OrderRow => {
  const o = r as OrderRow;
  return { ...o, number: Number(o.number), items: Array.isArray(o.items) ? o.items : [] };
};

/** Последняя строка на SKU с valid_from ≤ at (строки уже отсортированы по valid_from убыв.). */
function latestPerSku<T extends { sku: string }>(rows: T[]): T[] {
  const seen = new Set<string>();
  return rows.filter((r) => (seen.has(r.sku) ? false : (seen.add(r.sku), true)));
}

export class SupabasePaymentsStore implements PaymentsStore {
  constructor(private db: SupabaseClient) {}

  async prices(at: string) {
    const { data, error } = await this.db
      .from("prices")
      .select("sku, kind, amount_kzt, active, version, valid_from, valid_to")
      .eq("region", "*")
      .lte("valid_from", at)
      .or(`valid_to.is.null,valid_to.gt.${at}`)
      .order("valid_from", { ascending: false })
      .limit(500);
    if (error) fail("prices", error);
    return latestPerSku((data ?? []) as (PriceRow & { valid_to?: string | null })[]).map((p) => {
      const row = { ...p };
      delete row.valid_to;
      return row as PriceRow;
    });
  }

  async orgPrices(orgRef: string, at: string) {
    const { data, error } = await this.db
      .from("org_prices")
      .select("sku, amount_kzt, valid_from")
      .eq("org_ref", orgRef)
      .lte("valid_from", at)
      .or(`valid_to.is.null,valid_to.gt.${at}`)
      .order("valid_from", { ascending: false })
      .limit(200);
    if (error) fail("org_prices", error);
    return Object.fromEntries(latestPerSku((data ?? []) as { sku: string; amount_kzt: number }[]).map((r) => [r.sku, r.amount_kzt]));
  }

  async insertOrder(o: NewOrder) {
    const { data, error } = await this.db.from("orders").upsert(o, { onConflict: "idempotency_key", ignoreDuplicates: true }).select(ORDER_COLS);
    // S3d (#1013): открытый заказ на тот же товар уже есть (частичный уникальный индекс orders_open_key) — вернуть его
    if (error && error.code === "23505" && o.open_key) {
      const open = await this.openOrder(o.family_id, o.open_key);
      if (open) return { order: open, created: false };
    }
    if (error) fail("orders", error);
    if (data && data.length > 0) return { order: asOrder(data[0]), created: true };
    const { data: prev, error: e2 } = await this.db.from("orders").select(ORDER_COLS).eq("idempotency_key", o.idempotency_key).single();
    if (e2) fail("orders", e2);
    return { order: asOrder(prev), created: false };
  }

  async getOrder(id: string) {
    const { data, error } = await this.db.from("orders").select(ORDER_COLS).eq("id", id).maybeSingle();
    if (error) fail("orders", error);
    return data ? asOrder(data) : null;
  }

  async orderByProviderRef(provider: string, ref: string) {
    const { data, error } = await this.db.from("orders").select(ORDER_COLS).eq("provider", provider).eq("provider_ref", ref).maybeSingle();
    if (error) fail("orders", error);
    return data ? asOrder(data) : null;
  }

  async openOrder(familyId: string, openKey: string) {
    const { data, error } = await this.db
      .from("orders")
      .select(ORDER_COLS)
      .eq("family_id", familyId)
      .eq("open_key", openKey)
      .in("status", [...OPEN_STATUSES])
      .order("created_at", { ascending: false })
      .limit(1);
    if (error) fail("orders", error);
    return data && data.length > 0 ? asOrder(data[0]) : null;
  }

  async setPrintStage(id: string, from: readonly (PrintStage | null)[], to: PrintStage, at: string) {
    const stages = from.filter((x): x is PrintStage => x !== null);
    const cond = [...(from.includes(null) ? ["print_stage.is.null"] : []), ...stages.map((x) => `print_stage.eq.${x}`)].join(",");
    const { data, error } = await this.db
      .from("orders")
      .update({ print_stage: to, print_stage_at: at, updated_at: new Date().toISOString() })
      .eq("id", id)
      .in("status", [...PAID_STATUSES])
      .or(cond)
      .select(ORDER_COLS);
    if (error) fail("orders", error);
    return data && data.length > 0 ? asOrder(data[0]) : null;
  }

  async printQueue(limit: number) {
    // позиции — jsonb-массив: фильтр по SKU печати — здесь (PostgREST по элементам массива не ищет); окно — последние оплаченные
    const { data, error } = await this.db
      .from("orders")
      .select(ORDER_COLS)
      .in("status", [...PAID_STATUSES])
      .or("print_stage.is.null,print_stage.neq.shipped")
      .or(`refund_request_reason.is.null,refund_request_reason.not.in.(${NO_PRINT_REASONS.join(",")})`)
      .order("paid_at", { ascending: true })
      .limit(1000);
    if (error) fail("orders", error);
    return (data ?? [])
      .map(asOrder)
      .filter((o) => o.items.some((l) => typeof l.sku === "string" && l.sku.startsWith("book.print.")))
      .slice(0, limit);
  }

  async ordersOf(familyId: string) {
    const { data, error } = await this.db.from("orders").select(ORDER_COLS).eq("family_id", familyId).order("created_at", { ascending: false }).limit(100);
    if (error) fail("orders", error);
    return (data ?? []).map(asOrder);
  }

  async recentOrders(limit: number) {
    const { data, error } = await this.db.from("orders").select(ORDER_COLS).order("created_at", { ascending: false }).limit(limit);
    if (error) fail("orders", error);
    return (data ?? []).map(asOrder);
  }

  async setStatus(id: string, from: readonly OrderStatus[], patch: StatusPatch) {
    const { data, error } = await this.db
      .from("orders")
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq("id", id)
      .in("status", [...from])
      .select(ORDER_COLS);
    if (error) fail("orders", error);
    return data && data.length > 0 ? asOrder(data[0]) : null;
  }

  async markPaid(id: string, from: readonly OrderStatus[], patch: StatusPatch, grants: readonly NewEntitlement[]) {
    const row = await this.setStatus(id, from, patch);
    const cur = row ?? (await this.getOrder(id));
    if (cur?.status === "paid") await this.grant(grants);
    return row;
  }

  async markDuplicate(id: string, at: string) {
    // без транзакции PostgREST: условное обновление решает, кто делает возврат; права снимаются следующим шагом (повтор безопасен)
    const { data, error } = await this.db
      .from("orders")
      .update({ refund_requested_at: at, refund_request_reason: "duplicate", updated_at: new Date().toISOString() })
      .eq("id", id)
      .eq("status", "paid")
      .or("refund_request_reason.is.null,refund_request_reason.neq.duplicate")
      .select(ORDER_COLS);
    if (error) fail("orders", error);
    if (!data || data.length === 0) return null;
    await this.revokeOrder(id, at, "duplicate");
    return asOrder(data[0]);
  }

  async markRefunded(id: string, from: readonly OrderStatus[], patch: StatusPatch, reason: string) {
    const row = await this.setStatus(id, from, patch);
    const cur = row ?? (await this.getOrder(id));
    if (cur?.status === "refunded") await this.revokeOrder(id, patch.refunded_at ?? new Date().toISOString(), reason);
    return row;
  }

  async refundsOf(orderId: string) {
    const { data, error } = await this.db.from("refunds").select(REFUND_COLS).eq("order_id", orderId).order("created_at", { ascending: true }).limit(200);
    if (error) fail("refunds", error);
    return (data ?? []) as RefundRow[];
  }

  async openRefund(r: NewRefund) {
    // PostgREST без транзакций: «тот же открытый возврат» ищем до вставки; два параллельных вызова сводит проверка остатка
    // в сервисе (резерв суммы) и ключ провайдера (id строки) — провайдер не проведёт один возврат дважды
    const { data: open, error: e1 } = await this.db
      .from("refunds")
      .select(REFUND_COLS)
      .eq("order_id", r.order_id)
      .eq("status", "requested")
      .eq("amount_kzt", r.amount_kzt)
      .eq("reason_code", r.reason_code)
      .limit(1);
    if (e1) fail("refunds", e1);
    if (open && open.length > 0) return { refund: open[0] as RefundRow, created: false };
    const { data, error } = await this.db.from("refunds").insert({ ...r, status: r.status ?? "requested" }).select(REFUND_COLS);
    if (error) fail("refunds", error);
    return { refund: (data as RefundRow[])[0]!, created: true };
  }

  async settleRefund(refundId: string, providerRefundId: string, at: string, reason: string) {
    const { data: ref, error: e0 } = await this.db.from("refunds").select("order_id").eq("id", refundId).maybeSingle();
    if (e0) fail("refunds", e0);
    const orderId = (ref as { order_id: string } | null)?.order_id;
    if (!orderId) return null;
    const { error: e1 } = await this.db.from("refunds").update({ status: "done", provider_refund_id: providerRefundId, done_at: at }).eq("id", refundId).eq("status", "requested");
    if (e1) fail("refunds", e1);
    // пересчёт по сумме всех done — идемпотентен; обновление только «вверх» (refunded_kzt ≤ новой суммы), чтобы запоздавший
    // параллельный вызов не откатил счётчик назад
    const { data: done, error: e2 } = await this.db.from("refunds").select("amount_kzt, reason_code").eq("order_id", orderId).eq("status", "done").limit(500);
    if (e2) fail("refunds", e2);
    const order = await this.getOrder(orderId);
    const rows = (done ?? []) as { amount_kzt: number; reason_code: string }[];
    const sum = rows.reduce((a, x) => a + (Number(x.amount_kzt) || 0), 0);
    // П2 (#1055): возврат «за вычетом скидки второй книги» закрывает заказ; позже по закрытому может вернуться удержанное
    const net = rows.some((x) => x.reason_code === NET_REFUND);
    if (order?.status === "refunded" && net) {
      const back = Math.min(sum, order.amount_kzt);
      if (back <= order.refunded_kzt) return null;
      const { data, error } = await this.db.from("orders").update({ refunded_kzt: back, updated_at: new Date().toISOString() }).eq("id", orderId).lt("refunded_kzt", back).select(ORDER_COLS);
      if (error) fail("orders", error);
      return data && data.length > 0 ? asOrder(data[0]) : this.getOrder(orderId);
    }
    if (!order || (order.status !== "paid" && order.status !== "partially_refunded")) return null;
    const total = Math.min(sum, order.amount_kzt);
    const full = net || total >= order.amount_kzt;
    const { data, error } = await this.db
      .from("orders")
      .update({
        refunded_kzt: Math.max(order.refunded_kzt, total),
        status: full ? "refunded" : total > 0 ? "partially_refunded" : order.status,
        ...(full ? { refunded_at: at } : {}),
        updated_at: new Date().toISOString(),
      })
      .eq("id", orderId)
      .in("status", [...PAID_STATUSES])
      .lte("refunded_kzt", Math.max(order.refunded_kzt, total))
      .select(ORDER_COLS);
    if (error) fail("orders", error);
    const row = data && data.length > 0 ? asOrder(data[0]) : await this.getOrder(orderId);
    if (row?.status === "refunded") await this.revokeOrder(orderId, at, reason);
    return row;
  }

  async failRefund(refundId: string, at: string) {
    const { error } = await this.db.from("refunds").update({ status: "failed", done_at: at }).eq("id", refundId).eq("status", "requested");
    if (error) fail("refunds", error);
  }

  async recordEvent(e: PaymentEventRow) {
    const { data, error } = await this.db
      .from("payment_events")
      .upsert(e, { onConflict: "provider,event_id", ignoreDuplicates: true })
      .select("id");
    if (error) fail("payment_events", error);
    return (data ?? []).length > 0;
  }

  async grant(rows: readonly NewEntitlement[]) {
    if (rows.length === 0) return;
    const withOrder = rows.filter((r) => r.order_id);
    const without = rows.filter((r) => !r.order_id);
    if (withOrder.length > 0) {
      const { error } = await this.db.from("entitlements").upsert([...withOrder], { onConflict: "order_id,sku", ignoreDuplicates: true });
      if (error) fail("entitlements", error);
    }
    if (without.length > 0) {
      const { error } = await this.db.from("entitlements").insert([...without]);
      if (error) fail("entitlements", error);
    }
  }

  async revokeOrder(orderId: string, at: string, reason: string) {
    const { data, error } = await this.db
      .from("entitlements")
      .update({ revoked_at: at, revoke_reason: reason })
      .eq("order_id", orderId)
      .is("revoked_at", null)
      .select("id");
    if (error) fail("entitlements", error);
    return (data ?? []).length;
  }

  async entitlementsOf(familyId: string) {
    const { data, error } = await this.db.from("entitlements").select(ENT_COLS).eq("family_id", familyId).limit(200);
    if (error) fail("entitlements", error);
    return (data ?? []) as EntitlementRow[];
  }

  async legacyOrders(familyId: string) {
    const { data, error } = await this.db
      .from("demo_orders")
      .select("id, family_id, product, extras, amount_kzt, paid_at, created_at")
      .eq("family_id", familyId)
      .eq("status", "paid_demo")
      .order("created_at", { ascending: true })
      .limit(50);
    if (error) fail("demo_orders", error);
    return ((data ?? []) as LegacyOrder[]).map((o) => ({ ...o, extras: Array.isArray(o.extras) ? o.extras : [], amount_kzt: Number(o.amount_kzt) || 0 }));
  }

  async legacyAll() {
    const out: (LegacyOrder & { is_demo: boolean })[] = [];
    const page = 1000;
    for (let from = 0; ; from += page) {
      const { data, error } = await this.db
        .from("demo_orders")
        .select("id, family_id, product, extras, amount_kzt, paid_at, created_at")
        .eq("status", "paid_demo")
        .order("created_at", { ascending: true })
        .range(from, from + page - 1);
      if (error) fail("demo_orders", error);
      const rows = (data ?? []) as LegacyOrder[];
      if (rows.length === 0) break;
      const ids = [...new Set(rows.map((r) => r.family_id))];
      const { data: fams, error: e2 } = await this.db.from("families").select("id, is_demo").in("id", ids);
      if (e2) fail("families", e2);
      const demo = new Map(((fams ?? []) as { id: string; is_demo: boolean | null }[]).map((f) => [f.id, Boolean(f.is_demo)]));
      // семьи уже нет (удалена) — права ей не нужны: строку пропускаем
      for (const r of rows) {
        if (!demo.has(r.family_id)) continue;
        out.push({ ...r, extras: Array.isArray(r.extras) ? r.extras : [], amount_kzt: Number(r.amount_kzt) || 0, is_demo: demo.get(r.family_id)! });
      }
      if (rows.length < page) break;
    }
    return out;
  }

  async staleOrders(statuses: readonly OrderStatus[], before: string, limit: number) {
    const { data, error } = await this.db
      .from("orders")
      .select(ORDER_COLS)
      .in("status", [...statuses])
      .lt("created_at", before)
      .order("created_at", { ascending: true })
      .limit(limit);
    if (error) fail("orders", error);
    return (data ?? []).map(asOrder);
  }

  async familyExists(familyId: string) {
    const { data, error } = await this.db.from("families").select("id").eq("id", familyId).maybeSingle();
    if (error) fail("families", error);
    return Boolean(data);
  }

  async paidWithoutRights(since: string, limit: number) {
    const { data, error } = await this.db
      .from("orders")
      .select(ORDER_COLS)
      .in("status", [...PAID_STATUSES])
      .gte("paid_at", since)
      .or("refund_request_reason.is.null,refund_request_reason.neq.duplicate")
      .order("paid_at", { ascending: true })
      .limit(limit);
    if (error) fail("orders", error);
    const paid = (data ?? []).map(asOrder);
    if (paid.length === 0) return [];
    const { data: ents, error: e2 } = await this.db
      .from("entitlements")
      .select("order_id")
      .in(
        "order_id",
        paid.map((o) => o.id),
      );
    if (e2) fail("entitlements", e2);
    const has = new Set(((ents ?? []) as { order_id: string | null }[]).map((e) => e.order_id));
    const orphans = paid.filter((o) => !has.has(o.id));
    if (orphans.length === 0) return [];
    // #1896: семью удалили — заказ остался, права выдать некому
    const { data: fams, error: e3 } = await this.db.from("families").select("id").in("id", [...new Set(orphans.map((o) => o.family_id))]);
    if (e3) fail("families", e3);
    const alive = new Set(((fams ?? []) as { id: string }[]).map((f) => f.id));
    return orphans.filter((o) => alive.has(o.family_id));
  }

  async paidBookFamilies(from: string, to: string, mode?: OrderMode) {
    const rows: { family_id: string; source: string; order_id: string | null }[] = [];
    const page = 1000;
    for (let at = 0; ; at += page) {
      const { data, error } = await this.db
        .from("entitlements")
        .select("family_id, source, order_id, families!inner(id)")
        .like("sku", "book.%")
        .is("revoked_at", null)
        .in("source", ["order", "migration"])
        .eq("families.is_demo", false)
        .gte("families.created_at", from)
        .lt("families.created_at", to)
        .order("id", { ascending: true })
        .range(at, at + page - 1);
      if (error) fail("entitlements", error);
      rows.push(...((data ?? []) as { family_id: string; source: string; order_id: string | null }[]));
      if ((data ?? []).length < page) break;
    }
    if (!mode) return new Set(rows.map((r) => r.family_id)).size;
    // режим заказа: перенос demo_orders (migration) — демо; остальное — по orders.mode
    const ids = [...new Set(rows.filter((r) => r.source === "order" && r.order_id).map((r) => r.order_id!))];
    const modes = new Map<string, string>();
    for (let i = 0; i < ids.length; i += 200) {
      const { data, error } = await this.db.from("orders").select("id, mode").in("id", ids.slice(i, i + 200));
      if (error) fail("orders", error);
      for (const o of (data ?? []) as { id: string; mode: string }[]) modes.set(o.id, o.mode);
    }
    const modeOf = (r: (typeof rows)[number]) => (r.source === "migration" ? "demo" : (modes.get(r.order_id ?? "") ?? null));
    return new Set(rows.filter((r) => modeOf(r) === mode).map((r) => r.family_id)).size;
  }

  async paidTotals(from: string, to: string): Promise<PaidTotals> {
    const out: PaidTotals = { live: { orders: 0, kzt: 0 }, demo: { orders: 0, kzt: 0 } };
    const page = 1000;
    for (let at = 0; ; at += page) {
      const { data, error } = await this.db
        .from("orders")
        .select("mode, amount_kzt, refunded_kzt")
        .in("status", [...PAID_STATUSES])
        .gte("paid_at", from)
        .lt("paid_at", to)
        .order("paid_at", { ascending: true })
        .range(at, at + page - 1);
      if (error) fail("orders", error);
      for (const r of (data ?? []) as { mode: string; amount_kzt: number; refunded_kzt: number }[]) {
        if (r.mode !== "live" && r.mode !== "demo") continue;
        out[r.mode].orders++;
        out[r.mode].kzt += (Number(r.amount_kzt) || 0) - (Number(r.refunded_kzt) || 0); // Т12: частичный возврат уменьшает выручку
      }
      if ((data ?? []).length < page) break;
    }
    return out;
  }

  async linkPayer(familyId: string, payerFamilyId: string) {
    if (familyId === payerFamilyId) return false;
    const { error } = await this.db.from("family_payers").upsert({ family_id: familyId, payer_family_id: payerFamilyId }, { onConflict: "family_id", ignoreDuplicates: true });
    if (error) fail("family_payers", error);
    return true;
  }

  async payerGroup(familyId: string) {
    const mine = await this.db.from("family_payers").select("payer_family_id").eq("family_id", familyId).maybeSingle();
    if (mine.error) fail("family_payers", mine.error);
    const payer = (mine.data as { payer_family_id: string } | null)?.payer_family_id;
    if (!payer) return [];
    const { data, error } = await this.db.from("family_payers").select("family_id").eq("payer_family_id", payer).neq("family_id", familyId).limit(200);
    if (error) fail("family_payers", error);
    return [payer, ...((data ?? []) as { family_id: string }[]).map((r) => r.family_id)];
  }

  async payerFamilies(payerFamilyId: string) {
    const { data, error } = await this.db.from("family_payers").select("family_id").eq("payer_family_id", payerFamilyId).limit(200);
    if (error) fail("family_payers", error);
    return ((data ?? []) as { family_id: string }[]).map((r) => r.family_id);
  }

  async paidBookLines(from: string, to: string, limit: number, mode?: OrderMode) {
    let q = this.db.from("orders").select("items").in("status", [...PAID_STATUSES]).gte("paid_at", from).lt("paid_at", to);
    if (mode) q = q.eq("mode", mode);
    const { data, error } = await q.order("paid_at", { ascending: true }).limit(limit);
    if (error) fail("orders", error);
    return ((data ?? []) as { items: unknown }[]).flatMap((o) => linesOf(o.items));
  }
}
