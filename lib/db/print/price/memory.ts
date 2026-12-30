// П1: то же в памяти — e2e и локальная работа без базы. Строки — в общей памяти печати (../memory.ts): тариф видят кабинет, админка и расчёт.
import { randomUUID } from "node:crypto";
import type { NewQuote, NewRule, NewTariff, PriceStore, QuoteAsk, QuoteStatus, TariffDecision } from "@/lib/print/price/store";
import type { PartnerStatus, PriceScope, PrintKind } from "@/lib/print/types";
import type { PrintMemory, Row } from "../memory";
import { asQuote, asRouteOrder, asRule, asTariff, pagesOf, quoteValues, ruleValues, tariffValues } from "./map";

/** Очередь на память: в базе её роль у транзакции с замком. */
const queues = new WeakMap<PrintMemory, Promise<unknown>>();
const byText = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

export class MemoryPriceStore implements PriceStore {
  readonly kind = "memory" as const;
  constructor(
    private readonly m: PrintMemory,
    private readonly inside = false,
  ) {}

  async locked<T>(_key: string, fn: (s: PriceStore) => Promise<T>): Promise<T> {
    if (this.inside) return fn(this);
    const before = queues.get(this.m) ?? Promise.resolve();
    const run = before.catch(() => undefined).then(() => fn(new MemoryPriceStore(this.m, true)));
    queues.set(this.m, run.catch(() => undefined));
    return run;
  }

  async rules(scope: PriceScope, country: string, kind: PrintKind) {
    return this.m.print_price_rules
      .filter((r) => r.scope === scope && r.country === country && r.kind === kind)
      .sort((a, b) => b.version - a.version)
      .map(asRule);
  }
  async addRule(r: NewRule) {
    const row: Row<"print_price_rules"> = { id: randomUUID(), ...ruleValues(r) };
    this.m.print_price_rules.push(row);
    return asRule(row);
  }

  async tariffs(partnerId: string, f: { country?: string; kind?: PrintKind } = {}) {
    return this.m.print_tariffs
      .filter((t) => t.partner_id === partnerId && (f.country === undefined || t.country === f.country) && (f.kind === undefined || t.kind === f.kind))
      .sort((a, b) => byText(a.country, b.country) || byText(a.kind, b.kind) || b.version - a.version)
      .map((t) => asTariff(structuredClone(t)));
  }
  async tariff(id: string, partnerId: string) {
    const t = this.m.print_tariffs.find((x) => x.id === id && x.partner_id === partnerId);
    return t ? asTariff(structuredClone(t)) : null;
  }
  async addTariff(t: NewTariff) {
    const row: Row<"print_tariffs"> = { id: randomUUID(), ...tariffValues(t), body: structuredClone(t.body) as unknown as Row<"print_tariffs">["body"], valid_from: null, valid_to: null, decided_by: null, decided_at: null };
    this.m.print_tariffs.push(row);
    return asTariff(structuredClone(row));
  }
  async decide(id: string, d: TariffDecision) {
    const t = this.m.print_tariffs.find((x) => x.id === id && x.status === "proposed");
    if (!t) return null;
    Object.assign(t, { status: d.status, decided_by: d.by, decided_at: d.at, comment: d.comment, valid_from: d.validFrom ?? null, valid_to: d.validTo ?? null });
    return asTariff(structuredClone(t));
  }

  async rates() {
    const last = new Map<string, Row<"print_rates">>();
    for (const r of this.m.print_rates) {
      const was = last.get(r.currency);
      if (!was || r.as_of > was.as_of || (r.as_of === was.as_of && r.id > was.id)) last.set(r.currency, r);
    }
    return [...last.values()].sort((a, b) => byText(a.currency, b.currency)).map((r) => ({ currency: r.currency, kztPerUnit: Number(r.kzt_per_unit), asOf: r.as_of, author: r.author }));
  }
  async addRate(r: { currency: string; kztPerUnit: number; asOf: string; author: string; at: string }) {
    this.m.print_rates.push({ id: this.m.seq(), currency: r.currency, kzt_per_unit: r.kztPerUnit.toFixed(6), as_of: r.asOf, author: r.author, created_at: r.at });
  }

  async partnerExists(id: string) {
    return this.m.print_partners.some((p) => p.id === id);
  }
  async partners(country: string, kind: PrintKind) {
    return this.m.print_partner_countries
      .filter((c) => c.country === country && c.kind === kind && c.active)
      .sort((a, b) => a.priority - b.priority || byText(a.created_at, b.created_at) || byText(a.partner_id, b.partner_id))
      .flatMap((c) => this.m.print_partners.filter((p) => p.id === c.partner_id))
      .map((p) => ({ id: p.id, name: p.name, status: p.status as PartnerStatus }));
  }
  async order(printOrderId: string) {
    const r = this.m.print_orders.find((o) => o.id === printOrderId);
    return r ? asRouteOrder(r) : null;
  }
  async file(familyId: string, fileId: string) {
    const r = this.m.print_files.find((f) => f.id === fileId && f.family_id === familyId && f.status === "ready");
    const pages = r ? pagesOf(r, r.pages_blank) : null;
    return r && pages ? { id: r.id, kind: r.kind as PrintKind, pages } : null;
  }

  async lastQuote(a: QuoteAsk) {
    const r = this.m.print_quotes
<<<<<<< HEAD
      .filter((q) => q.family_id === a.familyId && q.country === a.country && q.zone === a.zone && q.kind === a.kind && q.copies === a.copies && (q.status === "ok" || q.status === "review"))
=======
      .filter((q) => q.family_id === a.familyId && q.country === a.country && q.zone === a.zone && q.kind === a.kind && q.copies === a.copies && (q.status === "ok" || q.status === "review") && (q.file_id === null) === (a.typical ?? false))
>>>>>>> p4-int
      .sort((x, y) => byText(y.created_at, x.created_at))[0];
    return r ? asQuote(structuredClone(r)) : null;
  }
  async quote(id: string, familyId: string) {
    const r = this.m.print_quotes.find((q) => q.id === id && q.family_id === familyId);
    return r ? asQuote(structuredClone(r)) : null;
  }
  async addQuote(q: NewQuote) {
    const row: Row<"print_quotes"> = { id: randomUUID(), ...quoteValues(q), snapshot: structuredClone(q.snapshot) as Row<"print_quotes">["snapshot"] };
    this.m.print_quotes.push(row);
    return asQuote(structuredClone(row));
  }
  async setQuote(id: string, from: readonly QuoteStatus[], to: QuoteStatus) {
    const r = this.m.print_quotes.find((q) => q.id === id && (from as readonly string[]).includes(q.status));
    if (r) r.status = to;
    return Boolean(r);
  }

  async log(r: { actor: string; action: string; ref: string; at: string }) {
    this.m.print_log.push({ id: this.m.seq(), partner_id: null, side: "us", actor: r.actor, action: r.action, ref: r.ref, at: r.at });
  }
}
