// Р6а: счётчик скидок и зачёты Рода на Kysely (область rod). Заказы читаем той же транзакцией — решение и запись не расходятся.
import { SqlPaymentsStore } from "@/lib/db/payments/sql";
import { withTx, xactLock, type DbOrTx } from "@/lib/db/sql/core";
import type { RodSlot, RodTie } from "@/lib/payments/rod/rules";
import type { RodCredit } from "@/lib/types";
import type { NewSlot, RodMoneyReader, RodMoneyStore, RodMoneyTx, SlotScope } from "./money";
import { iso, LOCK } from "./sql";

const CREDIT = ["id", "account_id", "family_id", "rod_id", "order_id", "amount_kzt", "state", "created_at", "activated_at", "expires_at", "used_order_id", "held_until"] as const;

class SqlRodMoneyReader implements RodMoneyReader {
  readonly payments: SqlPaymentsStore;
  constructor(protected readonly db: DbOrTx) {
    this.payments = new SqlPaymentsStore(db);
  }

  async owner(familyId: string) {
    const r = await this.db.selectFrom("family_members").select("account_id").where("family_id", "=", familyId).where("role", "=", "owner").executeTakeFirst();
    return r?.account_id ?? null;
  }

  async ties(familyId: string): Promise<RodTie[]> {
    const rows = await this.db
      .selectFrom("rod_members as m")
      .leftJoin("family_members as o", (j) => j.onRef("o.family_id", "=", "m.sponsor_family").on("o.role", "=", "owner"))
      .select(["m.rod_id", "m.state", "m.requested_at", "m.joined_at", "m.sponsor_family", "o.account_id as sponsor_account"])
      .where("m.family_id", "=", familyId)
      .execute();
    return rows.map((r) => ({ ...r, state: r.state as RodTie["state"], requested_at: iso(r.requested_at), joined_at: iso(r.joined_at) }));
  }

  async slots(q: SlotScope): Promise<RodSlot[]> {
    const rows = await this.db
      .selectFrom("rod_discounts as d")
      .leftJoin("orders as o", "o.id", "d.order_id")
      .select(["d.rod_id", "d.family_id", "d.order_id", "d.created_at", "d.sponsor_family", "d.sponsor_account", "d.account_id", "d.held_until", "o.status"])
      .where((eb) =>
        eb.or([
          eb("d.account_id", "=", q.account),
          ...(q.rods.length ? [eb("d.rod_id", "in", q.rods)] : []),
          ...(q.sponsors.length ? [eb("d.sponsor_family", "in", q.sponsors)] : []),
          ...(q.sponsorAccounts.length ? [eb("d.sponsor_account", "in", q.sponsorAccounts)] : []),
        ]),
      )
      .execute();
    return rows.map((r) => ({ ...r, status: r.status as RodSlot["status"], created_at: iso(r.created_at), held_until: iso(r.held_until) }));
  }

  async builtAt(familyId: string) {
    const r = await this.db
      .selectFrom("books")
      .select("built_at")
      .where("family_id", "=", familyId)
      .where("status", "=", "ready")
      .where("built_at", "is not", null)
      .orderBy("built_at", "desc")
      .limit(1)
      .executeTakeFirst();
    return iso(r?.built_at ?? null);
  }

  async credit(accountId: string) {
    const r = await this.db.selectFrom("rod_credits").select(CREDIT).where("account_id", "=", accountId).executeTakeFirst();
    return r ? creditRow(r) : null;
  }
  async creditsOf(orderId: string) {
    const rows = await this.db
      .selectFrom("rod_credits")
      .select(CREDIT)
      .where((eb) => eb.or([eb("order_id", "=", orderId), eb("used_order_id", "=", orderId)]))
      .execute();
    return rows.map(creditRow);
  }
}

const creditRow = (r: { [K in keyof RodCredit]: K extends "state" ? string : RodCredit[K] }): RodCredit => ({
  ...r,
  state: r.state as RodCredit["state"],
  created_at: iso(r.created_at),
  activated_at: iso(r.activated_at),
  expires_at: iso(r.expires_at),
  held_until: iso(r.held_until),
});

class SqlRodMoneyTx extends SqlRodMoneyReader implements RodMoneyTx {
  async putSlot(s: NewSlot) {
    const r = await this.db.updateTable("rod_discounts").set({ held_until: s.held_until }).where("order_id", "=", s.order_id).executeTakeFirst();
    if (Number(r.numUpdatedRows) === 0) await this.db.insertInto("rod_discounts").values(s).execute();
  }
  async putCredit(c: RodCredit) {
    const { id: _id, account_id: _account, ...set } = c;
    await this.db
      .insertInto("rod_credits")
      .values(c)
      .onConflict((oc) => oc.column("account_id").doUpdateSet(set))
      .execute();
  }
}

export class SqlRodMoneyStore extends SqlRodMoneyReader implements RodMoneyStore {
  change<T>(fn: (tx: RodMoneyTx) => Promise<T>): Promise<T> {
    return withTx(this.db, async (tx) => {
      await xactLock(tx, LOCK);
      return fn(new SqlRodMoneyTx(tx));
    });
  }
}
