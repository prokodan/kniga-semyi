// П7: расчёты в общей памяти печати — e2e и локальная работа без базы. Правила те же, что в sql.ts.
import { randomUUID } from "node:crypto";
import { cancellable } from "@/lib/print/flow";
import { monthOf, payable, settleMonths } from "@/lib/print/settle/month";
import { askInput, canAsk, type Decided, type FreshEvent, type SettleStore } from "@/lib/print/settle/store";
import { DUE_STATUSES } from "@/lib/print/settle/terms";
import type { PrintKind, PrintOrderStatus } from "@/lib/print/types";
import type { PrintMemory, Row } from "../memory";
import { asPaid, asSurcharge, moneyOf, refundOf, toKzt } from "./map";

/** Заказы оплаты и семьи живут в других хранилищах: в базе это та же выборка. */
export interface SettleHooks {
  refunded(orderId: string): Promise<{ status: string; kzt: number } | null>;
  familyExists(familyId: string): Promise<boolean>;
}
const ALONE: SettleHooks = { refunded: async () => null, familyExists: async () => true };

const FRESH = ["create", "assign", "handover", "start_print", "send"];

export class MemorySettleStore implements SettleStore {
  readonly kind = "memory" as const;
  constructor(
    private readonly m: PrintMemory,
    private readonly hooks: SettleHooks = ALONE,
    private readonly withDemo = false,
  ) {}

  private order = (id: string) => this.m.print_orders.find((o) => o.id === id);
  private currency = (o: Row<"print_orders">): string => o.partner_currency ?? this.m.print_partners.find((p) => p.id === o.partner_id)?.currency ?? "KZT";
  private firstSent = (id: string) => this.m.print_order_events.filter((e) => e.print_order_id === id && e.action === "send").map((e) => e.at).sort()[0];

  async lines(partnerId?: string) {
    return this.m.print_orders.flatMap((o) => {
      const sentAt = this.firstSent(o.id);
      if (!o.partner_id || (o.demo && !this.withDemo) || !sentAt || (partnerId !== undefined && o.partner_id !== partnerId)) return [];
      return [
        {
          id: o.id,
          number: o.number,
          partnerId: o.partner_id,
          country: o.country,
          kind: o.kind as PrintKind,
          copies: o.copies,
          pages: o.pages,
          sum: o.partner_sum === null ? null : Number(o.partner_sum),
          currency: this.currency(o),
          reprints: o.reprints,
          status: o.status as PrintOrderStatus,
          sentAt,
        },
      ];
    });
  }

  async paid(partnerId?: string) {
    return this.m.print_payouts.filter((p) => p.status === "paid" && (partnerId === undefined || p.partner_id === partnerId)).map(asPaid);
  }

  async pay(o: Parameters<SettleStore["pay"]>[0]) {
    const [lines, charges, paid] = await Promise.all([this.lines(o.partnerId), this.surcharges({ partnerId: o.partnerId }), this.paid(o.partnerId)]);
    const m = payable(settleMonths(lines, charges, paid, o.now), o);
    const month = `${o.month}-01`;
    if (!m || this.m.print_payouts.some((p) => p.partner_id === o.partnerId && p.month === month && p.currency === o.currency)) return false;
    const at = o.now.toISOString();
    this.m.print_payouts.push({ partner_id: o.partnerId, month, currency: o.currency, orders: m.orders, copies: m.copies, sum: String(m.sum), surcharges: String(m.surcharges), status: "paid", closed_at: at, paid_at: at, paid_by: o.by.slice(0, 80), note: null });
    return true;
  }

  async surcharges(f: Parameters<SettleStore["surcharges"]>[0]) {
    return this.m.print_surcharges
      .filter((s) => (f.partnerId === undefined || s.partner_id === f.partnerId) && (f.printOrderId === undefined || s.print_order_id === f.printOrderId) && (f.status === undefined || s.status === f.status))
      .map((s) => asSurcharge({ ...s, number: this.order(s.print_order_id)?.number ?? null }))
      .reverse();
  }

  async ask(i: Parameters<SettleStore["ask"]>[0]) {
    const o = this.order(i.printOrderId);
    if (!o || o.partner_id !== i.partnerId || !canAsk(o.status as PrintOrderStatus)) return "not_allowed" as const;
    const currency = this.currency(o);
    const v = askInput(i.amount, i.reason, currency);
    const at = i.now.toISOString();
    for (const s of this.m.print_surcharges) if (s.print_order_id === o.id && s.status === "asked" && s.partner_id !== i.partnerId) Object.assign(s, { status: "withdrawn", decided_at: at });
    if (!v || this.m.print_surcharges.some((s) => s.print_order_id === o.id && s.status === "asked")) return "not_allowed" as const;
    const rate = [...this.m.print_rates].filter((r) => r.currency === currency).sort((a, b) => b.as_of.localeCompare(a.as_of) || Number(b.id) - Number(a.id))[0];
    this.m.print_surcharges.push({
      id: randomUUID(),
      print_order_id: o.id,
      partner_id: i.partnerId,
      amount: String(v.amount),
      currency,
      amount_kzt: toKzt(v.amount, currency, rate ? Number(rate.kzt_per_unit) : null),
      reason: v.reason,
      status: "asked",
      asked_by: i.by.slice(0, 80),
      decided_by: null,
      decided_at: null,
      created_at: at,
    });
    return "ok" as const;
  }

  async decide(i: Parameters<SettleStore["decide"]>[0]): Promise<Decided | null> {
    const s = this.m.print_surcharges.find((x) => x.id === i.id && x.status === "asked");
    const o = s && this.order(s.print_order_id);
    if (!s || !o) return null;
    if (i.accept) {
      const sent = this.firstSent(o.id);
      if (o.partner_id !== s.partner_id || o.status === "cancelled" || o.status === "declined") return null;
      if (sent && this.m.print_payouts.some((p) => p.partner_id === s.partner_id && p.month === `${monthOf(sent)}-01` && p.currency === s.currency && p.status === "paid")) return null;
    }
    const status = i.accept ? "accepted" : "declined";
    Object.assign(s, { status, decided_by: i.by.slice(0, 80), decided_at: i.now.toISOString() });
    return { id: s.id, printOrderId: o.id, number: o.number, partnerId: s.partner_id, status };
  }

  async withdrawStale(now: Date) {
    let n = 0;
    for (const s of this.m.print_surcharges) {
      const o = this.order(s.print_order_id);
      if (s.status !== "asked" || (o && o.partner_id === s.partner_id && o.status !== "cancelled" && o.status !== "declined")) continue;
      Object.assign(s, { status: "withdrawn", decided_at: now.toISOString() });
      n++;
    }
    return n;
  }

  async sales() {
    return Promise.all(
      this.m.print_orders
        .filter((o) => (this.withDemo || !o.demo) && o.status !== "cancelled")
        .map(async (o) => {
          const v = this.m.print_order_money.find((x) => x.print_order_id === o.id);
          return {
            id: o.id,
            number: o.number,
            source: o.source as "family" | "center",
            kind: o.kind as PrintKind,
            copies: o.copies,
            status: o.status as PrintOrderStatus,
            partnerId: o.partner_id,
            createdAt: o.created_at,
            money: v ? moneyOf(v) : null,
            refundKzt: v && o.order_id ? refundOf(v.paid_kzt, await this.hooks.refunded(o.order_id)) : 0,
          };
        }),
    );
  }

  async partners() {
    return this.m.print_partners.map((p) => ({ id: p.id, name: p.name }));
  }

  async due() {
    return this.m.print_orders
      .filter((o) => DUE_STATUSES.includes(o.status as PrintOrderStatus))
      .map((o) => ({ id: o.id, number: o.number, partnerId: o.partner_id, status: o.status as PrintOrderStatus, assignedAt: o.assigned_at, readyAt: o.ready_at, dueAt: o.due_at }));
  }

  async warn(i: Parameters<SettleStore["warn"]>[0]) {
    if (this.m.print_warnings.some((w) => w.print_order_id === i.orderId && w.kind === i.kind && w.due_at === i.dueAt)) return false;
    this.m.print_warnings.push({ print_order_id: i.orderId, kind: i.kind, due_at: i.dueAt, sent_at: i.now.toISOString() });
    return true;
  }
  async unwarn(i: Parameters<SettleStore["unwarn"]>[0]) {
    const at = this.m.print_warnings.findIndex((w) => w.print_order_id === i.orderId && w.kind === i.kind && w.due_at === i.dueAt);
    if (at >= 0) this.m.print_warnings.splice(at, 1);
  }

  async events(since: Date): Promise<FreshEvent[]> {
    return this.m.print_order_events
      .filter((e) => FRESH.includes(e.action) && Date.parse(e.at) >= since.getTime())
      .flatMap((e) => {
        const o = this.order(e.print_order_id);
        return o ? [{ orderId: o.id, number: o.number, action: e.action as FreshEvent["action"], eventId: Number(e.id), source: o.source as "family" | "center", familyId: o.family_id, partnerId: e.partner_id, at: e.at }] : [];
      });
  }

  async decided(since: Date): Promise<Decided[]> {
    return this.m.print_surcharges
      .filter((s) => (s.status === "accepted" || s.status === "declined") && s.decided_at !== null && Date.parse(s.decided_at) >= since.getTime())
      .flatMap((s) => {
        const o = this.order(s.print_order_id);
        return o ? [{ id: s.id, printOrderId: o.id, number: o.number, partnerId: s.partner_id, status: s.status as Decided["status"] }] : [];
      });
  }

  async orphans() {
    const out: { id: string; number: number; source: "family" | "center" }[] = [];
    for (const o of this.m.print_orders) {
      if (o.family_id && cancellable(o.status as PrintOrderStatus) && !(await this.hooks.familyExists(o.family_id))) out.push({ id: o.id, number: o.number, source: o.source as "family" | "center" });
    }
    return out;
  }
}
