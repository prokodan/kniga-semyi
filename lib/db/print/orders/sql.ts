// П0 (docs/v3/PRINT.md §6): заказы печати на Kysely. Переход — одна транзакция: строка под замком, ключ повтора, правила (rules.ts), запись,
// история и отметка заказа оплаты. Порядок замков всегда один: print_orders → orders; у заявки центра — print_orders → orgs → org_prints.
import type { NewPrintOrder, PrintMoveInput, PrintMoveResult, PrintOrderFilter, PrintOrderMoney, PrintOrderRow, PrintOrderStore } from "@/lib/print/orders";
import type { PrintOrderStatus, PrintSide } from "@/lib/print/types";
import { NO_PRINT_REASONS, PAID_STATUSES } from "@/lib/payments/store";
import type { Selectable } from "kysely";
import type { DB } from "../../sql/schema";
import { json, withTx, type DbOrTx, type Tx } from "../../sql/core";
import { followPrint } from "../../centers/care/sql";
import { centerActor, centerRefusal, centerStep, paymentStage, planFile, planMove } from "./rules";

const asOrder = (r: Selectable<DB["print_orders"]>): PrintOrderRow => ({ ...r, partner_sum: r.partner_sum === null ? null : Number(r.partner_sum) }) as PrintOrderRow;

export class SqlPrintOrders implements PrintOrderStore {
  readonly kind = "sql" as const;
  constructor(private readonly db: DbOrTx) {}

  async create(o: NewPrintOrder, now: Date = new Date()) {
    const at = now.toISOString();
    const a = o.assign ?? null;
    return withTx(this.db, async (tx) => {
      const made = await tx
        .insertInto("print_orders")
        .values({
          source: o.source,
          order_id: o.source === "family" ? o.orderId : null,
          org_print_id: o.source === "center" ? o.orgPrintId : null,
          family_id: o.familyId,
          org_ref: o.source === "center" ? o.orgRef : null,
          demo: o.demo ?? false,
          country: o.country,
          zone: o.zone ?? "main",
          kind: o.kind,
          copies: o.copies,
          file_id: o.file?.id ?? null,
          pages: o.file?.pages ?? null,
          pages_bw: o.file?.bw ?? null,
          pages_color: o.file?.color ?? null,
          pages_photo: o.file?.photo ?? null,
          partner_id: a?.partnerId ?? null,
          tariff_id: a?.tariffId ?? null,
          partner_sum: a?.sum ?? null,
          partner_currency: a?.currency ?? null,
          lead_days: a?.leadDays ?? null,
          status: a ? "new" : "paid",
          over_package: o.overPackage ?? false,
          created_at: at,
          assigned_at: a ? at : null,
          changed_at: at,
        })
        .onConflict((oc) => oc.doNothing())
        .returningAll()
        .executeTakeFirst();
      if (!made) {
        const was = await tx
          .selectFrom("print_orders")
          .selectAll()
          .where(o.source === "family" ? "order_id" : "org_print_id", "=", o.source === "family" ? o.orderId : o.orgPrintId)
          .executeTakeFirstOrThrow();
        return { order: asOrder(was), created: false };
      }
      const v = o.money;
      if (v) {
        await tx
          .insertInto("print_order_money")
          .values({
            print_order_id: made.id,
            quote_id: v.quoteId,
            tariff_id: v.tariffId,
            rule_id: v.ruleId,
            price_kzt: v.priceKzt,
            discount_kzt: v.discountKzt,
            credit_kzt: v.creditKzt,
            paid_kzt: v.paidKzt,
            cost_kzt: v.costKzt,
            profit_kzt: v.profitKzt,
            snapshot: json(v.snapshot),
            created_at: at,
          })
          .execute();
      }
      const event = { print_order_id: made.id, side: "system", partner_id: made.partner_id, at };
      await tx.insertInto("print_order_events").values({ ...event, action: "create", from_status: null, to_status: "paid", key: "create" }).execute();
      if (a) await tx.insertInto("print_order_events").values({ ...event, action: "assign", from_status: "paid", to_status: "new", key: "assign" }).execute();
      return { order: asOrder(made), created: true };
    });
  }

  async get(id: string, partnerId?: string) {
    let q = this.db.selectFrom("print_orders").selectAll().where("id", "=", id);
    if (partnerId !== undefined) q = q.where("partner_id", "=", partnerId);
    const r = await q.executeTakeFirst();
    return r ? asOrder(r) : null;
  }
  async byOrder(orderId: string) {
    const r = await this.db.selectFrom("print_orders").selectAll().where("order_id", "=", orderId).executeTakeFirst();
    return r ? asOrder(r) : null;
  }
  async byOrgPrint(orgPrintId: string) {
    const r = await this.db.selectFrom("print_orders").selectAll().where("org_print_id", "=", orgPrintId).executeTakeFirst();
    return r ? asOrder(r) : null;
  }

  private found(f: PrintOrderFilter) {
    let q = this.db.selectFrom("print_orders");
    if (f.partnerId !== undefined) q = q.where("partner_id", "=", f.partnerId);
    if (f.statuses !== undefined) q = q.where("status", "in", f.statuses.length ? [...f.statuses] : [""]);
    if (f.source !== undefined) q = q.where("source", "=", f.source);
    if (f.number !== undefined) q = q.where("number", "=", f.number);
    if (f.dueBefore !== undefined) q = q.where("due_at", "<=", f.dueBefore);
    return q;
  }

  async list(f: PrintOrderFilter) {
    const rows = await this.found(f)
      .selectAll()
      .orderBy("due_at", (ob) => ob.asc().nullsLast())
      .orderBy("number")
      .limit(f.limit ?? 100)
      .offset(f.offset ?? 0)
      .execute();
    return rows.map(asOrder);
  }
  async count(f: Omit<PrintOrderFilter, "limit" | "offset">) {
    const r = await this.found(f)
      .select((eb) => eb.fn.countAll<number>().as("n"))
      .executeTakeFirst();
    return Number(r?.n ?? 0);
  }

  async move(i: PrintMoveInput): Promise<PrintMoveResult> {
    const now = i.now ?? new Date();
    const at = now.toISOString();
    return withTx(this.db, async (tx): Promise<PrintMoveResult> => {
      let q = tx.selectFrom("print_orders").selectAll().where("id", "=", i.id);
      if (i.partnerId !== undefined) q = q.where("partner_id", "=", i.partnerId);
      const raw = await q.forUpdate().executeTakeFirst();
      if (!raw) return { ok: false, code: "not_found" };
      const o = asOrder(raw);
      const seen = await tx.selectFrom("print_order_events").select("id").where("print_order_id", "=", i.id).where("key", "=", i.key).executeTakeFirst();
      if (seen) return { ok: true, order: o, repeated: true };
      const plan = planMove(o, i, now);
      if (!plan.ok) return plan;
      const stage = paymentStage(o, i.move);
      // отказ — до записи: транзакция закончится, ничего не изменив
      if (stage && o.order_id && !(await markPayment(tx, o.order_id, stage, at)) && stage === "sent_to_print") return { ok: false, code: "order_closed" };
      const center = o.org_print_id ? centerStep(i.move) : null;
      if (center && !(await followPrint(tx, o.org_print_id!, center, centerActor(i)))) {
        const code = centerRefusal(center);
        if (code) return { ok: false, code };
      }
      const row = await tx.updateTable("print_orders").set(plan.patch).where("id", "=", i.id).where("rev", "=", o.rev).returningAll().executeTakeFirstOrThrow();
      await tx
        .insertInto("print_order_events")
        .values({ print_order_id: i.id, action: i.move, from_status: o.status, to_status: row.status, side: i.side, actor: i.actor ?? null, partner_id: row.partner_id, reason: plan.reason, key: i.key, at })
        .execute();
      return { ok: true, order: asOrder(row), repeated: false };
    });
  }

  async attachFile(id: string, file: NonNullable<NewPrintOrder["file"]>, overPackage: boolean, now: Date = new Date()) {
    return withTx(this.db, async (tx) => {
      const raw = await tx.selectFrom("print_orders").selectAll().where("id", "=", id).forUpdate().executeTakeFirst();
      const patch = raw ? planFile(asOrder(raw), file, overPackage, now) : null;
      if (patch) await tx.updateTable("print_orders").set(patch).where("id", "=", id).execute();
      return patch !== null;
    });
  }

  async events(id: string) {
    const rows = await this.db.selectFrom("print_order_events").selectAll().where("print_order_id", "=", id).orderBy("id").execute();
    return rows.map((e) => ({ action: e.action, from: e.from_status as PrintOrderStatus | null, to: e.to_status as PrintOrderStatus, side: e.side as PrintSide, actor: e.actor, partnerId: e.partner_id, reason: e.reason, at: e.at }));
  }

  async money(id: string): Promise<PrintOrderMoney | null> {
    const v = await this.db.selectFrom("print_order_money").selectAll().where("print_order_id", "=", id).executeTakeFirst();
    return v
      ? { quoteId: v.quote_id, tariffId: v.tariff_id, ruleId: v.rule_id, priceKzt: v.price_kzt, discountKzt: v.discount_kzt, creditKzt: v.credit_kzt, paidKzt: v.paid_kzt, costKzt: v.cost_kzt, profitKzt: v.profit_kzt, snapshot: v.snapshot as Record<string, unknown> }
      : null;
  }
}

/**
 * Отметка заказа оплаты (orders.print_stage) в той же транзакции. «В печати» — только пока деньги у нас: заказ оплачен, возврат не идёт,
 * платёж не лишний. Отметка уже стоит (её поставили в прежней очереди) — это «да». «Отправлен» после возврата не мешает идти дальше.
 * Отправили ещё раз — день отметки новый: от него считается срок адреса.
 */
async function markPayment(tx: Tx, orderId: string, to: "sent_to_print" | "shipped", at: string): Promise<boolean> {
  const o = await tx.selectFrom("orders").select(["status", "print_stage", "refund_request_reason"]).where("id", "=", orderId).forUpdate().executeTakeFirst();
  if (!o || !(PAID_STATUSES as readonly string[]).includes(o.status) || (NO_PRINT_REASONS as readonly string[]).includes(o.refund_request_reason ?? "")) return false;
  if (to === "sent_to_print") {
    const open = await tx.selectFrom("refunds").select("id").where("order_id", "=", orderId).where("status", "=", "requested").executeTakeFirst();
    if (open) return false;
    if (o.print_stage !== null) return true;
  }
  await tx.updateTable("orders").set({ print_stage: to, print_stage_at: at, updated_at: at }).where("id", "=", orderId).execute();
  return true;
}
