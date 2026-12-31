import type { LogInput, LogLine, PartnerCard, PartnerCountry, PrintAdminStore } from "@/lib/print/admin/store";
import type { PartnerStatus, PrintFileSpec, PrintKind } from "@/lib/print/types";
import { partnerRow, type PrintMemory } from "../memory";
import { asCard, asReview, byStatus, checkStatus, clip, iso, PARTNER_OPEN, type R } from "./rules";

export class MemoryPrintAdmin implements PrintAdminStore {
  readonly kind = "memory" as const;
  constructor(private readonly m: PrintMemory) {}

  private rows(now = new Date()) {
    return {
      countries: this.m.print_partner_countries,
      members: this.m.print_members.filter((x) => x.removed_at === null),
      invites: this.m.print_invites.filter((x) => !x.accepted_at && !x.revoked_at && Date.parse(iso(x.expires_at)) > now.getTime()),
      orders: this.m.print_orders.filter((x) => (PARTNER_OPEN as readonly string[]).includes(x.status)),
      tariffs: this.m.print_tariffs,
    };
  }

  async partners() {
    const r = this.rows();
    return this.m.print_partners.map((p) => asCard(p, r)).sort(byStatus);
  }

  async card(id: string): Promise<PartnerCard | null> {
    const p = this.m.print_partners.find((x) => x.id === id);
    return p ? asCard(p, this.rows()) : null;
  }

  async create(o: { id: string; name: string; currency: string; by: string }) {
    if (this.m.print_partners.some((x) => x.id === o.id)) return { id: o.id, created: false };
    this.m.print_partners.push(partnerRow({ id: o.id, name: o.name, currency: o.currency, status: "draft", created_by: o.by }));
    await this.log({ partnerId: o.id, actor: o.by, action: "partner_created" });
    return { id: o.id, created: true };
  }

  async save(id: string, o: { name: string; currency: string; spec: PrintFileSpec; fileNote: string | null }, by: string) {
    const p = this.m.print_partners.find((x) => x.id === id);
    if (!p) return false;
    const s = o.spec;
    Object.assign(p, {
      name: o.name,
      currency: this.m.print_tariffs.some((t) => t.partner_id === id) ? p.currency : o.currency,
      page_multiple: s.pageMultiple,
      bleed_mm: String(s.bleedMm),
      trim_width_mm: s.trimWidthMm,
      trim_height_mm: s.trimHeightMm,
      sheet_um: s.sheetUm,
      cover_um: s.coverUm,
      image_dpi: s.imageDpi,
      file_note: clip(o.fileNote, 1000),
      updated_at: new Date().toISOString(),
    });
    await this.log({ partnerId: id, actor: by, action: "partner_saved" });
    return true;
  }

  async setStatus(id: string, to: PartnerStatus, reason: string | null, by: string) {
    const p = this.m.print_partners.find((x) => x.id === id);
    if (!p) return "not_found" as const;
    const r = checkStatus(p.status as PartnerStatus, to, this.rows().orders.filter((x) => x.partner_id === id).length);
    if (r !== "ok") return r;
    Object.assign(p, { status: to, pause_reason: to === "paused" ? clip(reason, 300) : null, updated_at: new Date().toISOString() });
    await this.log({ partnerId: id, actor: by, action: "partner_status", ref: to });
    return r;
  }

  async setCountry(id: string, c: PartnerCountry, by: string) {
    if (!this.m.print_partners.some((x) => x.id === id)) return false;
    const was = this.m.print_partner_countries.find((x) => x.partner_id === id && x.country === c.country && x.kind === c.kind);
    if (was) Object.assign(was, { priority: c.priority, active: c.active });
    else this.m.print_partner_countries.push({ partner_id: id, country: c.country, kind: c.kind, priority: c.priority, active: c.active, created_at: new Date().toISOString() });
    await this.log({ partnerId: id, actor: by, action: "partner_country", ref: countryRef(c) });
    return true;
  }

  async log(l: LogInput) {
    this.m.print_log.push({ id: this.m.seq(), partner_id: l.partnerId, side: "us", actor: clip(l.actor, 80), action: l.action, ref: clip(l.ref, 120), at: new Date().toISOString() });
  }

  async journal(f: { partnerId?: string; limit: number }): Promise<LogLine[]> {
    return this.m.print_log
      .filter((x) => f.partnerId === undefined || x.partner_id === f.partnerId)
      .sort((a, b) => b.id - a.id)
      .slice(0, f.limit)
      .map(asLine);
  }

  async reviews(limit: number) {
    const newer = (q: R<"print_quotes">) =>
      this.m.print_quotes.some((x) => x.family_id === q.family_id && x.country === q.country && x.kind === q.kind && x.id !== q.id && iso(x.created_at) > iso(q.created_at));
    return this.m.print_quotes
      .filter((q) => q.status === "review" && !newer(q))
      .map(asReview)
      .sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1))
      .slice(0, limit);
  }

  async review(id: string) {
    const q = this.m.print_quotes.find((x) => x.id === id && x.status === "review");
    return q ? asReview(q) : null;
  }

  async carts(country: string, kind: PrintKind, now: Date = new Date()) {
    return new Set(this.m.print_quotes.filter((q) => q.status === "ok" && q.country === country && q.kind === kind && Date.parse(iso(q.expires_at)) > now.getTime()).map((q) => q.family_id)).size;
  }

  async interest() {
    const n = new Map<string, number>();
    for (const x of this.m.print_interest) n.set(x.country, (n.get(x.country) ?? 0) + 1);
    return [...n].map(([country, families]) => ({ country, families })).sort((a, b) => b.families - a.families || a.country.localeCompare(b.country));
  }

  async logAccess(o: { orderId: string; actor: string; what: "block" | "cover" }) {
    this.m.print_access.push({ id: this.m.seq(), print_order_id: o.orderId, partner_id: null, side: "us", actor: o.actor.slice(0, 80), what: o.what, at: new Date().toISOString() });
  }
}

export const countryRef = (c: PartnerCountry): string => `${c.country} ${c.kind} ${c.active ? c.priority : "off"}`;
export const asLine = (x: R<"print_log">): LogLine => ({ id: Number(x.id), partnerId: x.partner_id, side: x.side as LogLine["side"], actor: x.actor, action: x.action, ref: x.ref, at: iso(x.at) });
