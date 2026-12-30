import { randomUUID } from "node:crypto";
import { stageOf } from "@/lib/print/flow";
import type { NewPrintOrder, PrintMoveInput, PrintMoveResult, PrintOrderFilter, PrintOrderMoney, PrintOrderRow, PrintOrderStore } from "@/lib/print/orders";
import type { PrintOrderStatus, PrintSide } from "@/lib/print/types";
import type { PrintMemory, Row } from "../memory";
import type { CenterActor } from "../../centers/types";
import { byDue, centerActor, centerRefusal, centerStep, planFile, planMove } from "./rules";

/** Заказ оплаты живёт в другом хранилище: память зовёт его через эту связку (в базе — та же транзакция). */
export type StageHook = (orderId: string, to: "sent_to_print" | "shipped", at: string) => Promise<boolean>;

/** П6: заявка центра — тоже в другом хранилище. false — печатать или отменять её нельзя. */
export type CenterHook = (orgPrintId: string, to: "printing" | "sent" | "handed" | "cancelled", actor: CenterActor) => Promise<boolean>;

type Raw = Row<"print_orders">;
const asOrder = (r: Raw): PrintOrderRow => ({ ...r, partner_sum: r.partner_sum === null ? null : Number(r.partner_sum) }) as PrintOrderRow;

export class MemoryPrintOrders implements PrintOrderStore {
  readonly kind = "memory" as const;
  constructor(
    private readonly m: PrintMemory,
    private readonly stage: StageHook = async () => true,
    private readonly center: CenterHook = async () => true,
  ) {}

  async create(o: NewPrintOrder, now: Date = new Date()) {
    const same = this.m.print_orders.find((x) => (o.source === "family" ? x.order_id === o.orderId : x.org_print_id === o.orgPrintId));
    if (same) return { order: asOrder(structuredClone(same)), created: false };
    const at = now.toISOString();
    const a = o.assign ?? null;
    const row: Raw = {
      id: randomUUID(),
      number: this.m.seq(),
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
      partner_sum: a?.sum == null ? null : String(a.sum),
      partner_currency: a?.currency ?? null,
      lead_days: a?.leadDays ?? null,
      status: a ? "new" : "paid",
      rev: 0,
      reprints: 0,
      over_package: o.overPackage ?? false,
      tracking: null,
      carrier: null,
      due_at: null,
      created_at: at,
      assigned_at: a ? at : null,
      accepted_at: null,
      printing_at: null,
      ready_at: null,
      sent_at: null,
      delivered_at: null,
      changed_at: at,
    };
    this.m.print_orders.push(row);
    if (o.money) {
      const v = o.money;
      this.m.print_order_money.push({
        print_order_id: row.id,
        quote_id: v.quoteId,
        tariff_id: v.tariffId,
        rule_id: v.ruleId,
        price_kzt: v.priceKzt,
        discount_kzt: v.discountKzt,
        credit_kzt: v.creditKzt,
        paid_kzt: v.paidKzt,
        cost_kzt: v.costKzt,
        profit_kzt: v.profitKzt,
        snapshot: structuredClone(v.snapshot) as Row<"print_order_money">["snapshot"],
        created_at: at,
      });
    }
    this.event(row, { action: "create", from: null, to: "paid", side: "system", key: "create", at });
    if (a) this.event(row, { action: "assign", from: "paid", to: "new", side: "system", key: "assign", at });
    return { order: asOrder(structuredClone(row)), created: true };
  }

  async get(id: string, partnerId?: string) {
    return this.one((x) => x.id === id && (partnerId === undefined || x.partner_id === partnerId));
  }
  async byOrder(orderId: string) {
    return this.one((x) => x.order_id === orderId);
  }
  async byOrgPrint(orgPrintId: string) {
    return this.one((x) => x.org_print_id === orgPrintId);
  }

  async list(f: PrintOrderFilter) {
    const from = f.offset ?? 0;
    return this.found(f).sort(byDue).slice(from, from + (f.limit ?? 100));
  }
  async count(f: Omit<PrintOrderFilter, "limit" | "offset">) {
    return this.found(f).length;
  }

  async move(i: PrintMoveInput): Promise<PrintMoveResult> {
    const row = this.m.print_orders.find((x) => x.id === i.id);
    if (!row || (i.partnerId !== undefined && row.partner_id !== i.partnerId)) return { ok: false, code: "not_found" };
    if (this.m.print_order_events.some((e) => e.print_order_id === i.id && e.key === i.key)) return { ok: true, order: asOrder(structuredClone(row)), repeated: true };
    const now = i.now ?? new Date();
    const plan = planMove(asOrder(row), i, now);
    if (!plan.ok) return plan;
    const rev = row.rev;
    const stage = stageOf(i.move);
    if (stage && row.order_id && !(await this.stage(row.order_id, stage, now.toISOString())) && stage === "sent_to_print") return { ok: false, code: "order_closed" };
    const center = row.org_print_id ? centerStep(i.move) : null;
    if (center && !(await this.center(row.org_print_id!, center, centerActor(i)))) {
      const code = centerRefusal(center);
      if (code) return { ok: false, code };
    }
    // пока ждали другое хранилище, кто-то успел раньше: в базе его остановил бы замок строки — начинаем заново с тем же ключом
    if (row.rev !== rev) return this.move(i);
    const from = row.status as PrintOrderStatus;
    const { partner_sum, ...rest } = plan.patch;
    Object.assign(row, rest, partner_sum === undefined ? {} : { partner_sum: partner_sum === null ? null : String(partner_sum) });
    this.event(row, { action: i.move, from, to: row.status as PrintOrderStatus, side: i.side, key: i.key, at: now.toISOString(), actor: i.actor, reason: plan.reason });
    return { ok: true, order: asOrder(structuredClone(row)), repeated: false };
  }

  async attachFile(id: string, file: NonNullable<NewPrintOrder["file"]>, overPackage: boolean, now: Date = new Date()) {
    const row = this.m.print_orders.find((x) => x.id === id);
    const patch = row ? planFile(asOrder(row), file, overPackage, now) : null;
    if (row && patch) Object.assign(row, patch);
    return patch !== null;
  }

  async events(id: string) {
    return this.m.print_order_events
      .filter((e) => e.print_order_id === id)
      .map((e) => ({ action: e.action, from: e.from_status as PrintOrderStatus | null, to: e.to_status as PrintOrderStatus, side: e.side as PrintSide, actor: e.actor, partnerId: e.partner_id, reason: e.reason, at: e.at }));
  }

  async money(id: string): Promise<PrintOrderMoney | null> {
    const v = this.m.print_order_money.find((x) => x.print_order_id === id);
    return v
      ? { quoteId: v.quote_id, tariffId: v.tariff_id, ruleId: v.rule_id, priceKzt: v.price_kzt, discountKzt: v.discount_kzt, creditKzt: v.credit_kzt, paidKzt: v.paid_kzt, costKzt: v.cost_kzt, profitKzt: v.profit_kzt, snapshot: structuredClone(v.snapshot) as Record<string, unknown> }
      : null;
  }

  private one(test: (r: Raw) => boolean): PrintOrderRow | null {
    const r = this.m.print_orders.find(test);
    return r ? asOrder(structuredClone(r)) : null;
  }

  private found(f: PrintOrderFilter): PrintOrderRow[] {
    return this.m.print_orders
      .filter(
        (r) =>
          (f.partnerId === undefined || r.partner_id === f.partnerId) &&
          (f.statuses === undefined || (f.statuses as readonly string[]).includes(r.status)) &&
          (f.source === undefined || r.source === f.source) &&
          (f.number === undefined || r.number === f.number) &&
          (f.dueBefore === undefined || (r.due_at !== null && r.due_at <= f.dueBefore)),
      )
      .map((r) => asOrder(structuredClone(r)));
  }

  private event(row: Raw, e: { action: string; from: PrintOrderStatus | null; to: PrintOrderStatus; side: PrintSide; key: string; at: string; actor?: string | null; reason?: string | null }): void {
    this.m.print_order_events.push({
      id: this.m.seq(),
      print_order_id: row.id,
      action: e.action,
      from_status: e.from,
      to_status: e.to,
      side: e.side,
      actor: e.actor ?? null,
      partner_id: row.partner_id,
      reason: e.reason ?? null,
      key: e.key,
      at: e.at,
    });
  }
}
