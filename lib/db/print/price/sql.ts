// П1 (docs/v3/PRINT.md §3–§4): тарифы, настройки цены, курс и расчёты на Kysely. Правил здесь нет — они в lib/print/price.
import type { NewQuote, NewRule, NewTariff, PriceStore, QuoteAsk, QuoteStatus, TariffDecision } from "@/lib/print/price/store";
import type { PartnerStatus, PriceScope, PrintKind } from "@/lib/print/types";
import { json, withTx, xactLock, type DbOrTx } from "../../sql/core";
import { asQuote, asRouteOrder, asRule, asTariff, pagesOf, quoteValues, ruleValues, tariffValues } from "./map";

export class SqlPriceStore implements PriceStore {
  readonly kind = "sql" as const;
  constructor(private readonly db: DbOrTx) {}

  async locked<T>(key: string, fn: (s: PriceStore) => Promise<T>): Promise<T> {
    return withTx(this.db, async (tx) => {
      await xactLock(tx, key);
      return fn(new SqlPriceStore(tx));
    });
  }

  async rules(scope: PriceScope, country: string, kind: PrintKind) {
    const rows = await this.db.selectFrom("print_price_rules").selectAll().where("scope", "=", scope).where("country", "=", country).where("kind", "=", kind).orderBy("version", "desc").execute();
    return rows.map(asRule);
  }
  async addRule(r: NewRule) {
    return asRule(await this.db.insertInto("print_price_rules").values(ruleValues(r)).returningAll().executeTakeFirstOrThrow());
  }

  async tariffs(partnerId: string, f: { country?: string; kind?: PrintKind } = {}) {
    let q = this.db.selectFrom("print_tariffs").selectAll().where("partner_id", "=", partnerId);
    if (f.country !== undefined) q = q.where("country", "=", f.country);
    if (f.kind !== undefined) q = q.where("kind", "=", f.kind);
    return (await q.orderBy("country").orderBy("kind").orderBy("version", "desc").execute()).map(asTariff);
  }
  async tariff(id: string, partnerId: string) {
    const r = await this.db.selectFrom("print_tariffs").selectAll().where("id", "=", id).where("partner_id", "=", partnerId).executeTakeFirst();
    return r ? asTariff(r) : null;
  }
  async addTariff(t: NewTariff) {
    return asTariff(
      await this.db
        .insertInto("print_tariffs")
        .values({ ...tariffValues(t), body: json(t.body) })
        .returningAll()
        .executeTakeFirstOrThrow(),
    );
  }
  async decide(id: string, d: TariffDecision) {
    const r = await this.db
      .updateTable("print_tariffs")
      .set({ status: d.status, decided_by: d.by, decided_at: d.at, comment: d.comment, valid_from: d.validFrom ?? null, valid_to: d.validTo ?? null })
      .where("id", "=", id)
      .where("status", "=", "proposed")
      .returningAll()
      .executeTakeFirst();
    return r ? asTariff(r) : null;
  }

  async rates() {
    const rows = await this.db.selectFrom("print_rates").distinctOn("currency").selectAll().orderBy("currency").orderBy("as_of", "desc").orderBy("id", "desc").execute();
    return rows.map((r) => ({ currency: r.currency, kztPerUnit: Number(r.kzt_per_unit), asOf: r.as_of, author: r.author }));
  }
  async addRate(r: { currency: string; kztPerUnit: number; asOf: string; author: string; at: string }) {
    await this.db.insertInto("print_rates").values({ currency: r.currency, kzt_per_unit: r.kztPerUnit, as_of: r.asOf, author: r.author, created_at: r.at }).execute();
  }

  async partnerExists(id: string) {
    return Boolean(await this.db.selectFrom("print_partners").select("id").where("id", "=", id).executeTakeFirst());
  }
  async partners(country: string, kind: PrintKind) {
    const rows = await this.db
      .selectFrom("print_partner_countries as c")
      .innerJoin("print_partners as p", "p.id", "c.partner_id")
      .select(["p.id", "p.name", "p.status"])
      .where("c.country", "=", country)
      .where("c.kind", "=", kind)
      .where("c.active", "=", true)
      .orderBy("c.priority")
      .orderBy("c.created_at")
      .orderBy("p.id")
      .execute();
    return rows.map((p) => ({ id: p.id, name: p.name, status: p.status as PartnerStatus }));
  }
  async order(printOrderId: string) {
    const r = await this.db
      .selectFrom("print_orders")
      .select(["country", "zone", "kind", "copies", "pages", "pages_bw", "pages_color", "pages_photo", "partner_id", "status"])
      .where("id", "=", printOrderId)
      .executeTakeFirst();
    return r ? asRouteOrder(r) : null;
  }
  async file(familyId: string, fileId: string) {
    const r = await this.db
      .selectFrom("print_files")
      .select(["id", "kind", "pages", "pages_bw", "pages_color", "pages_photo", "pages_blank"])
      .where("id", "=", fileId)
      .where("family_id", "=", familyId)
      .where("status", "=", "ready")
      .executeTakeFirst();
    const pages = r ? pagesOf(r, r.pages_blank) : null;
    return r && pages ? { id: r.id, kind: r.kind as PrintKind, pages } : null;
  }

  async lastQuote(a: QuoteAsk) {
    const r = await this.db
      .selectFrom("print_quotes")
      .selectAll()
      .where("family_id", "=", a.familyId)
      .where("country", "=", a.country)
      .where("zone", "=", a.zone)
      .where("kind", "=", a.kind)
      .where("copies", "=", a.copies)
      .where("status", "in", ["ok", "review"])
<<<<<<< HEAD
=======
      .where("file_id", a.typical ? "is" : "is not", null)
>>>>>>> p4-int
      .orderBy("created_at", "desc")
      .limit(1)
      .executeTakeFirst();
    return r ? asQuote(r) : null;
  }
  async quote(id: string, familyId: string) {
    const r = await this.db.selectFrom("print_quotes").selectAll().where("id", "=", id).where("family_id", "=", familyId).executeTakeFirst();
    return r ? asQuote(r) : null;
  }
  async addQuote(q: NewQuote) {
    return asQuote(
      await this.db
        .insertInto("print_quotes")
        .values({ ...quoteValues(q), snapshot: json(q.snapshot) })
        .returningAll()
        .executeTakeFirstOrThrow(),
    );
  }
  async setQuote(id: string, from: readonly QuoteStatus[], to: QuoteStatus) {
    const r = await this.db
      .updateTable("print_quotes")
      .set({ status: to })
      .where("id", "=", id)
      .where("status", "in", [...from])
      .returning("id")
      .executeTakeFirst();
    return Boolean(r);
  }

  async log(r: { actor: string; action: string; ref: string; at: string }) {
    await this.db.insertInto("print_log").values({ partner_id: null, side: "us", actor: r.actor, action: r.action, ref: r.ref, at: r.at }).execute();
  }
}
