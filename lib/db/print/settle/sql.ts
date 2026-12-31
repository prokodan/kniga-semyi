// П7 (docs/v3/PRINT.md §7): расчёты на Kysely. «Оплачено» и решение по доплате идут под замком строки партнёра: месяц не закроют в ту же секунду,
// когда в него добавляют доплату. Замок — for no key update: вставка строк со ссылкой на партнёра его не ждёт.
import { MOVES } from "@/lib/print/flow";
import { monthOf, payable, settleMonths } from "@/lib/print/settle/month";
import { askInput, canAsk, type Decided, type FreshEvent, type SettleStore } from "@/lib/print/settle/store";
import { DUE_STATUSES } from "@/lib/print/settle/terms";
import type { PrintKind, PrintOrderStatus } from "@/lib/print/types";
import { DEFAULT_DATA_REGION } from "@/lib/regions";
import { withTx, type DbOrTx, type Tx } from "../../sql/core";
import { asPaid, asSurcharge, moneyOf, refundOf, toKzt, UUID } from "./map";

const FRESH = ["create", "assign", "handover", "start_print", "send"];

const lock = (tx: Tx, partnerId: string) => tx.selectFrom("print_partners").select("id").where("id", "=", partnerId).forNoKeyUpdate().executeTakeFirst();

export class SqlSettleStore implements SettleStore {
  readonly kind = "sql" as const;
  /** withDemo — считать и демо-заказы: вне Production других не бывает */
  constructor(
    private readonly db: DbOrTx,
    private readonly withDemo = false,
  ) {}

  async lines(partnerId?: string) {
    if (partnerId !== undefined && !UUID.test(partnerId)) return [];
    let q = this.db
      .selectFrom("print_orders as o")
      .innerJoin("print_partners as p", "p.id", "o.partner_id")
      .innerJoin("print_order_events as e", (j) => j.onRef("e.print_order_id", "=", "o.id").on("e.action", "=", "send"))
      .select(["o.id", "o.number", "o.country", "o.kind", "o.copies", "o.pages", "o.partner_sum", "o.partner_currency", "o.reprints", "o.status", "p.id as partner_id", "p.currency"])
      .select((eb) => eb.fn.min("e.at").as("sent_at"));
    if (!this.withDemo) q = q.where("o.demo", "=", false);
    if (partnerId !== undefined) q = q.where("o.partner_id", "=", partnerId);
    const rows = await q.groupBy(["o.id", "p.id"]).orderBy("o.number").execute();
    return rows.map((r) => ({
      id: r.id,
      number: r.number,
      partnerId: r.partner_id,
      country: r.country,
      kind: r.kind as PrintKind,
      copies: r.copies,
      pages: r.pages,
      sum: r.partner_sum === null ? null : Number(r.partner_sum),
      currency: r.partner_currency ?? r.currency,
      reprints: r.reprints,
      status: r.status as PrintOrderStatus,
      sentAt: r.sent_at,
    }));
  }

  async paid(partnerId?: string) {
    if (partnerId !== undefined && !UUID.test(partnerId)) return [];
    let q = this.db.selectFrom("print_payouts").selectAll().where("status", "=", "paid");
    if (partnerId !== undefined) q = q.where("partner_id", "=", partnerId);
    return (await q.execute()).map(asPaid);
  }

  async pay(o: Parameters<SettleStore["pay"]>[0]) {
    if (!UUID.test(o.partnerId)) return false;
    return withTx(this.db, async (tx) => {
      if (!(await lock(tx, o.partnerId))) return false;
      const s = new SqlSettleStore(tx, this.withDemo);
      const m = payable(settleMonths(await s.lines(o.partnerId), await s.surcharges({ partnerId: o.partnerId }), await s.paid(o.partnerId), o.now), o);
      if (!m) return false;
      const at = o.now.toISOString();
      const row = await tx
        .insertInto("print_payouts")
        .values({ partner_id: o.partnerId, month: `${o.month}-01`, currency: o.currency, orders: m.orders, copies: m.copies, sum: m.sum, surcharges: m.surcharges, status: "paid", closed_at: at, paid_at: at, paid_by: o.by.slice(0, 80) })
        .onConflict((oc) => oc.doNothing())
        .returning("partner_id")
        .executeTakeFirst();
      return row !== undefined;
    });
  }

  async surcharges(f: Parameters<SettleStore["surcharges"]>[0]) {
    if ([f.partnerId, f.printOrderId].some((v) => v !== undefined && !UUID.test(v))) return [];
    let q = this.db.selectFrom("print_surcharges as s").innerJoin("print_orders as o", "o.id", "s.print_order_id").selectAll("s").select("o.number");
    if (f.partnerId !== undefined) q = q.where("s.partner_id", "=", f.partnerId);
    if (f.printOrderId !== undefined) q = q.where("s.print_order_id", "=", f.printOrderId);
    if (f.status !== undefined) q = q.where("s.status", "=", f.status);
    return (await q.orderBy("s.created_at", "desc").orderBy("s.id").execute()).map(asSurcharge);
  }

  async ask(i: Parameters<SettleStore["ask"]>[0]) {
    if (!UUID.test(i.printOrderId) || !UUID.test(i.partnerId)) return "not_allowed" as const;
    return withTx(this.db, async (tx) => {
      // строка заказа под замком: «В печати», отмена и передача другому не проскочат между проверкой и записью
      const o = await tx.selectFrom("print_orders").select(["id", "status", "partner_currency"]).where("id", "=", i.printOrderId).where("partner_id", "=", i.partnerId).forUpdate().executeTakeFirst();
      if (!o || !canAsk(o.status as PrintOrderStatus)) return "not_allowed" as const;
      const currency = o.partner_currency ?? (await tx.selectFrom("print_partners").select("currency").where("id", "=", i.partnerId).executeTakeFirstOrThrow()).currency;
      const v = askInput(i.amount, i.reason, currency);
      if (!v) return "not_allowed" as const;
      const at = i.now.toISOString();
      // просьба прежнего партнёра по этому заказу больше ни к чему
      await tx.updateTable("print_surcharges").set({ status: "withdrawn", decided_at: at }).where("print_order_id", "=", o.id).where("status", "=", "asked").where("partner_id", "<>", i.partnerId).execute();
      if (await tx.selectFrom("print_surcharges").select("id").where("print_order_id", "=", o.id).where("status", "=", "asked").executeTakeFirst()) return "not_allowed" as const;
      const rate = await tx.selectFrom("print_rates").select("kzt_per_unit").where("currency", "=", currency).orderBy("as_of", "desc").orderBy("id", "desc").limit(1).executeTakeFirst();
      await tx
        .insertInto("print_surcharges")
        .values({ print_order_id: o.id, partner_id: i.partnerId, amount: v.amount, currency, amount_kzt: toKzt(v.amount, currency, rate ? Number(rate.kzt_per_unit) : null), reason: v.reason, asked_by: i.by.slice(0, 80), created_at: at })
        .execute();
      return "ok" as const;
    });
  }

  async decide(i: Parameters<SettleStore["decide"]>[0]): Promise<Decided | null> {
    if (!UUID.test(i.id)) return null;
    return withTx(this.db, async (tx) => {
      const asked = await tx.selectFrom("print_surcharges").select("partner_id").where("id", "=", i.id).executeTakeFirst();
      if (!asked) return null;
      await lock(tx, asked.partner_id);
      const s = await tx.selectFrom("print_surcharges").selectAll().where("id", "=", i.id).where("status", "=", "asked").forUpdate().executeTakeFirst();
      if (!s) return null;
      const o = await tx.selectFrom("print_orders").select(["id", "number", "partner_id", "status"]).where("id", "=", s.print_order_id).executeTakeFirstOrThrow();
      if (i.accept) {
        if (o.partner_id !== s.partner_id || o.status === "cancelled" || o.status === "declined") return null;
        const sent = await tx.selectFrom("print_order_events").select("at").where("print_order_id", "=", o.id).where("action", "=", "send").orderBy("id").limit(1).executeTakeFirst();
        const closed =
          sent &&
          (await tx
            .selectFrom("print_payouts")
            .select("partner_id")
            .where("partner_id", "=", s.partner_id)
            .where("month", "=", `${monthOf(sent.at)}-01`)
            .where("currency", "=", s.currency)
            .where("status", "=", "paid")
            .executeTakeFirst());
        if (closed) return null;
      }
      const status = i.accept ? ("accepted" as const) : ("declined" as const);
      await tx.updateTable("print_surcharges").set({ status, decided_by: i.by.slice(0, 80), decided_at: i.now.toISOString() }).where("id", "=", s.id).execute();
      return { id: s.id, printOrderId: o.id, number: o.number, partnerId: s.partner_id, status };
    });
  }

  async withdrawStale(now: Date) {
    const rows = await this.db
      .updateTable("print_surcharges")
      .set({ status: "withdrawn", decided_at: now.toISOString() })
      .where("status", "=", "asked")
      .where((eb) =>
        eb.not(
          eb.exists(
            eb
              .selectFrom("print_orders as o")
              .select("o.id")
              .whereRef("o.id", "=", "print_surcharges.print_order_id")
              .whereRef("o.partner_id", "=", "print_surcharges.partner_id")
              .where("o.status", "not in", ["cancelled", "declined"]),
          ),
        ),
      )
      .returning("id")
      .execute();
    return rows.length;
  }

  async sales() {
    let q = this.db
      .selectFrom("print_orders as o")
      .leftJoin("print_order_money as m", "m.print_order_id", "o.id")
      .leftJoin("orders as p", "p.id", "o.order_id")
      .select(["o.id", "o.number", "o.source", "o.kind", "o.copies", "o.status", "o.partner_id", "o.created_at", "m.price_kzt", "m.discount_kzt", "m.cost_kzt", "m.profit_kzt", "m.paid_kzt", "p.status as pay_status", "p.refunded_kzt"])
      .where("o.status", "<>", "cancelled");
    if (!this.withDemo) q = q.where("o.demo", "=", false);
    const rows = await q.orderBy("o.number", "desc").execute();
    return rows.map((r) => {
      const { price_kzt, discount_kzt, cost_kzt, profit_kzt, paid_kzt } = r;
      const has = price_kzt !== null && discount_kzt !== null && cost_kzt !== null && profit_kzt !== null && paid_kzt !== null;
      return {
        id: r.id,
        number: r.number,
        source: r.source as "family" | "center",
        kind: r.kind as PrintKind,
        copies: r.copies,
        status: r.status as PrintOrderStatus,
        partnerId: r.partner_id,
        createdAt: r.created_at,
        money: has ? moneyOf({ price_kzt, discount_kzt, cost_kzt, profit_kzt }) : null,
        refundKzt: has ? refundOf(paid_kzt, r.pay_status === null ? null : { status: r.pay_status, kzt: r.refunded_kzt ?? 0 }) : 0,
      };
    });
  }

  partners() {
    return this.db.selectFrom("print_partners").select(["id", "name"]).orderBy("name").execute();
  }

  async due() {
    const rows = await this.db.selectFrom("print_orders").select(["id", "number", "partner_id", "status", "assigned_at", "ready_at", "due_at"]).where("status", "in", [...DUE_STATUSES]).orderBy("number").execute();
    return rows.map((o) => ({ id: o.id, number: o.number, partnerId: o.partner_id, status: o.status as PrintOrderStatus, assignedAt: o.assigned_at, readyAt: o.ready_at, dueAt: o.due_at }));
  }

  async warn(i: Parameters<SettleStore["warn"]>[0]) {
    const row = await this.db
      .insertInto("print_warnings")
      .values({ print_order_id: i.orderId, kind: i.kind, due_at: i.dueAt, sent_at: i.now.toISOString() })
      .onConflict((oc) => oc.doNothing())
      .returning("kind")
      .executeTakeFirst();
    return row !== undefined;
  }
  async unwarn(i: Parameters<SettleStore["unwarn"]>[0]) {
    await this.db.deleteFrom("print_warnings").where("print_order_id", "=", i.orderId).where("kind", "=", i.kind).where("due_at", "=", i.dueAt).execute();
  }

  async events(since: Date): Promise<FreshEvent[]> {
    const rows = await this.db
      .selectFrom("print_order_events as e")
      .innerJoin("print_orders as o", "o.id", "e.print_order_id")
      .select(["e.id", "e.action", "e.partner_id", "e.at", "o.id as order_id", "o.number", "o.source", "o.family_id"])
      .where("e.action", "in", FRESH)
      .where("e.at", ">=", since.toISOString())
      .orderBy("e.id")
      .execute();
    return rows.map((e) => ({ orderId: e.order_id, number: e.number, action: e.action as FreshEvent["action"], eventId: Number(e.id), source: e.source as "family" | "center", familyId: e.family_id, partnerId: e.partner_id, at: e.at }));
  }

  async decided(since: Date): Promise<Decided[]> {
    const rows = await this.db
      .selectFrom("print_surcharges as s")
      .innerJoin("print_orders as o", "o.id", "s.print_order_id")
      .select(["s.id", "s.partner_id", "s.status", "o.id as order_id", "o.number"])
      .where("s.status", "in", ["accepted", "declined"])
      .where("s.decided_at", ">=", since.toISOString())
      .execute();
    return rows.map((r) => ({ id: r.id, printOrderId: r.order_id, number: r.number, partnerId: r.partner_id, status: r.status as Decided["status"] }));
  }

  async orphans() {
    const rows = await this.db
      .selectFrom("print_orders as o")
      .select(["o.id", "o.number", "o.source"])
      .where("o.family_id", "is not", null)
      .where("o.status", "in", [...MOVES.cancel.from])
      .where((eb) => eb.not(eb.exists(eb.selectFrom("families as f").select("f.id").whereRef("f.id", "=", "o.family_id"))))
      // книга жива, но её данные в другом регионе — это не «удалили»
      .where((eb) => eb.not(eb.exists(eb.selectFrom("family_index as x").select("x.family_id").whereRef("x.family_id", "=", "o.family_id").where("x.region", "<>", DEFAULT_DATA_REGION))))
      .orderBy("o.number")
      .execute();
    return rows.map((r) => ({ id: r.id, number: r.number, source: r.source as "family" | "center" }));
  }
}
