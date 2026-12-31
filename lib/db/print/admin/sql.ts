// П3 (#2163): партнёры, страны, журнал и задачи админки на Kysely. Правка партнёра и строка журнала — одна транзакция: без записи нет правки.
import type { LogInput, LogLine, PartnerCard, PartnerCountry, PrintAdminStore, StatusResult } from "@/lib/print/admin/store";
import type { PartnerStatus, PrintFileSpec, PrintKind } from "@/lib/print/types";
import { withTx, type DbOrTx } from "../../sql/core";
import { asLine, countryRef } from "./memory";
import { asCard, asReview, byStatus, checkStatus, clip, PARTNER_OPEN } from "./rules";

export class SqlPrintAdmin implements PrintAdminStore {
  readonly kind = "sql" as const;
  constructor(private readonly db: DbOrTx) {}

  private async cards(id?: string): Promise<PartnerCard[]> {
    const db = this.db;
    const list = await db
      .selectFrom("print_partners")
      .selectAll()
      .$if(id !== undefined, (q) => q.where("id", "=", id!))
      .execute();
    if (!list.length) return [];
    const ids = list.map((p) => p.id);
    const [countries, members, invites, orders, tariffs] = await Promise.all([
      db.selectFrom("print_partner_countries").selectAll().where("partner_id", "in", ids).execute(),
      db.selectFrom("print_members").select(["partner_id", "role"]).where("partner_id", "in", ids).where("removed_at", "is", null).execute(),
      db
        .selectFrom("print_invites")
        .select("partner_id")
        .where("partner_id", "in", ids)
        .where("accepted_at", "is", null)
        .where("revoked_at", "is", null)
        .where("expires_at", ">", new Date().toISOString())
        .execute(),
      db.selectFrom("print_orders").select("partner_id").where("partner_id", "in", ids).where("status", "in", [...PARTNER_OPEN]).execute(),
      db.selectFrom("print_tariffs").select("partner_id").distinct().where("partner_id", "in", ids).execute(),
    ]);
    return list.map((p) => asCard(p, { countries, members, invites, orders, tariffs })).sort(byStatus);
  }

  partners() {
    return this.cards();
  }

  async card(id: string) {
    return (await this.cards(id))[0] ?? null;
  }

  async create(o: { id: string; name: string; currency: string; by: string }) {
    return withTx(this.db, async (tx) => {
      const made = await tx
        .insertInto("print_partners")
        .values({ id: o.id, name: o.name, currency: o.currency, status: "draft", created_by: clip(o.by, 80) })
        .onConflict((oc) => oc.column("id").doNothing())
        .returning("id")
        .executeTakeFirst();
      if (made) await new SqlPrintAdmin(tx).log({ partnerId: o.id, actor: o.by, action: "partner_created" });
      return { id: o.id, created: Boolean(made) };
    });
  }

  async save(id: string, o: { name: string; currency: string; spec: PrintFileSpec; fileNote: string | null }, by: string) {
    return withTx(this.db, async (tx) => {
      const p = await tx.selectFrom("print_partners").select("currency").where("id", "=", id).forUpdate().executeTakeFirst();
      if (!p) return false;
      const priced = await tx.selectFrom("print_tariffs").select("id").where("partner_id", "=", id).limit(1).executeTakeFirst();
      const s = o.spec;
      await tx
        .updateTable("print_partners")
        .set({
          name: o.name,
          currency: priced ? p.currency : o.currency,
          page_multiple: s.pageMultiple,
          bleed_mm: s.bleedMm,
          trim_width_mm: s.trimWidthMm,
          trim_height_mm: s.trimHeightMm,
          sheet_um: s.sheetUm,
          cover_um: s.coverUm,
          image_dpi: s.imageDpi,
          file_note: clip(o.fileNote, 1000),
          updated_at: new Date().toISOString(),
        })
        .where("id", "=", id)
        .execute();
      await new SqlPrintAdmin(tx).log({ partnerId: id, actor: by, action: "partner_saved" });
      return true;
    });
  }

  async setStatus(id: string, to: PartnerStatus, reason: string | null, by: string): Promise<StatusResult> {
    return withTx(this.db, async (tx) => {
      const p = await tx.selectFrom("print_partners").select("status").where("id", "=", id).forUpdate().executeTakeFirst();
      if (!p) return "not_found";
      const open = await tx.selectFrom("print_orders").select("id").where("partner_id", "=", id).where("status", "in", [...PARTNER_OPEN]).limit(1).executeTakeFirst();
      const r = checkStatus(p.status as PartnerStatus, to, open ? 1 : 0);
      if (r !== "ok") return r;
      await tx
        .updateTable("print_partners")
        .set({ status: to, pause_reason: to === "paused" ? clip(reason, 300) : null, updated_at: new Date().toISOString() })
        .where("id", "=", id)
        .execute();
      await new SqlPrintAdmin(tx).log({ partnerId: id, actor: by, action: "partner_status", ref: to });
      return r;
    });
  }

  async setCountry(id: string, c: PartnerCountry, by: string) {
    return withTx(this.db, async (tx) => {
      if (!(await tx.selectFrom("print_partners").select("id").where("id", "=", id).executeTakeFirst())) return false;
      await tx
        .insertInto("print_partner_countries")
        .values({ partner_id: id, country: c.country, kind: c.kind, priority: c.priority, active: c.active })
        .onConflict((oc) => oc.columns(["partner_id", "country", "kind"]).doUpdateSet({ priority: c.priority, active: c.active }))
        .execute();
      await new SqlPrintAdmin(tx).log({ partnerId: id, actor: by, action: "partner_country", ref: countryRef(c) });
      return true;
    });
  }

  async log(l: LogInput) {
    await this.db
      .insertInto("print_log")
      .values({ partner_id: l.partnerId, side: "us", actor: clip(l.actor, 80), action: l.action, ref: clip(l.ref, 120) })
      .execute();
  }

  async journal(f: { partnerId?: string; limit: number }): Promise<LogLine[]> {
    const rows = await this.db
      .selectFrom("print_log")
      .selectAll()
      .$if(f.partnerId !== undefined, (q) => q.where("partner_id", "=", f.partnerId!))
      .orderBy("id", "desc")
      .limit(f.limit)
      .execute();
    return rows.map(asLine);
  }

  async reviews(limit: number) {
    const rows = await this.db
      .selectFrom("print_quotes as q")
      .selectAll("q")
      .where("q.status", "=", "review")
      .where((eb) =>
        eb.not(
          eb.exists(
            eb
              .selectFrom("print_quotes as n")
              .select("n.id")
              .whereRef("n.family_id", "=", "q.family_id")
              .whereRef("n.country", "=", "q.country")
              .whereRef("n.kind", "=", "q.kind")
              .whereRef("n.created_at", ">", "q.created_at"),
          ),
        ),
      )
      .orderBy("q.created_at")
      .limit(limit)
      .execute();
    return rows.map(asReview);
  }

  async review(id: string) {
    const q = await this.db.selectFrom("print_quotes").selectAll().where("id", "=", id).where("status", "=", "review").executeTakeFirst();
    return q ? asReview(q) : null;
  }

  async carts(country: string, kind: PrintKind, now: Date = new Date()) {
    const r = await this.db
      .selectFrom("print_quotes")
      .select((eb) => eb.fn.count<number>("family_id").distinct().as("n"))
      .where("status", "=", "ok")
      .where("country", "=", country)
      .where("kind", "=", kind)
      .where("expires_at", ">", now.toISOString())
      .executeTakeFirst();
    return Number(r?.n ?? 0);
  }

  async interest() {
    const rows = await this.db
      .selectFrom("print_interest")
      .select("country")
      .select((eb) => eb.fn.countAll<number>().as("n"))
      .groupBy("country")
      .orderBy("n", "desc")
      .orderBy("country")
      .execute();
    return rows.map((r) => ({ country: r.country, families: Number(r.n) }));
  }

  async logAccess(o: { orderId: string; actor: string; what: "block" | "cover" }) {
    await this.db.insertInto("print_access").values({ print_order_id: o.orderId, partner_id: null, side: "us", actor: o.actor.slice(0, 80), what: o.what }).execute();
  }
}
