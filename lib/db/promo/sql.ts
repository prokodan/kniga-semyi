// Л1f (флаг promo_v1): хранилище промокодов на Kysely (область promo, docs/REPOSITORY.md). Контракт — PromoStore
// (lib/payments/promo/store.ts), один контрактный тест с памятью — ./store.test.ts (PGlite). Бронь — одна транзакция под
// замком кода (advisory xact lock): погасить просроченные брони → проверить «использований < лимита» и бюджет → записать.
// Уникальные индексы (кампания, семья) и (кампания, аккаунт) по живым броням держат «один код кампании на семью и аккаунт».
import type { PromoCampaign, PromoCode, Redemption } from "@/lib/payments/promo/core";
import type { NewCampaign, NewCode, PromoStats, PromoStore, ReserveInput, ReserveResult } from "@/lib/payments/promo/store";
import { withTx, xactLock, type DbOrTx, type Tx } from "@/lib/db/sql/core";

const iso = (t: string | Date | null | undefined): string | null => (t ? new Date(t).toISOString() : null);

const asCampaign = (r: Record<string, unknown>): PromoCampaign =>
  ({
    ...(r as unknown as PromoCampaign),
    skus: Array.isArray(r.skus) ? (r.skus as string[]) : [],
    starts_at: iso(r.starts_at as string)!,
    ends_at: iso(r.ends_at as string | null),
    created_at: iso(r.created_at as string)!,
  }) as PromoCampaign;

const asCode = (r: Record<string, unknown>): PromoCode => ({ ...(r as unknown as PromoCode), created_at: iso(r.created_at as string)! });

const asRedemption = (r: Record<string, unknown>): Redemption =>
  ({
    ...(r as unknown as Redemption),
    reserved_at: iso(r.reserved_at as string)!,
    expires_at: iso(r.expires_at as string)!,
    consumed_at: iso(r.consumed_at as string | null),
    released_at: iso(r.released_at as string | null),
  }) as Redemption;

async function tagged<T>(table: string, run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (e) {
    throw new Error(`${table}: ${e instanceof Error ? e.message.slice(0, 160) : "ошибка базы"}`);
  }
}

const isUniqueViolation = (e: unknown) => /duplicate key|unique constraint|23505/i.test(e instanceof Error ? e.message : String(e));

export class SqlPromoStore implements PromoStore {
  readonly kind = "sql" as const;
  constructor(private db: DbOrTx) {}

  async createCampaign(c: NewCampaign) {
    return tagged("promo_campaigns", async () => {
      const values = { ...c, ...(c.skus ? { skus: c.skus } : {}) };
      const row = await this.db
        .insertInto("promo_campaigns")
        .values(values)
        .onConflict((oc) => oc.doNothing())
        .returningAll()
        .executeTakeFirst();
      if (row) return asCampaign(row);
      return asCampaign(await this.db.selectFrom("promo_campaigns").selectAll().where((eb) => eb.or([...(c.id ? [eb("id", "=", c.id)] : []), ...(c.slug ? [eb("slug", "=", c.slug)] : [])])).executeTakeFirstOrThrow());
    });
  }

  async getCampaign(id: string) {
    const r = await this.db.selectFrom("promo_campaigns").selectAll().where("id", "=", id).executeTakeFirst();
    return r ? asCampaign(r) : null;
  }

  async campaignBySlug(slug: string) {
    const r = await this.db.selectFrom("promo_campaigns").selectAll().where("slug", "=", slug).executeTakeFirst();
    return r ? asCampaign(r) : null;
  }

  async listCampaigns(limit: number) {
    const rows = await this.db.selectFrom("promo_campaigns").selectAll().orderBy("created_at", "desc").limit(limit).execute();
    return rows.map(asCampaign);
  }

  async setCampaignActive(id: string, active: boolean) {
    await this.db.updateTable("promo_campaigns").set({ active }).where("id", "=", id).execute();
  }

  async insertCode(c: NewCode) {
    return tagged("promo_codes", async () => {
      const row = await this.db
        .insertInto("promo_codes")
        .values(c)
        .onConflict((oc) => oc.column("code_hash").doNothing())
        .returningAll()
        .executeTakeFirst();
      return row ? asCode(row) : null;
    });
  }

  async codeByHash(hash: string) {
    const code = await this.db.selectFrom("promo_codes").selectAll().where("code_hash", "=", hash).executeTakeFirst();
    if (!code) return null;
    const campaign = await this.db.selectFrom("promo_campaigns").selectAll().where("id", "=", code.campaign_id).executeTakeFirst();
    return campaign ? { code: asCode(code), campaign: asCampaign(campaign) } : null;
  }

  async getCode(id: string) {
    const r = await this.db.selectFrom("promo_codes").selectAll().where("id", "=", id).executeTakeFirst();
    return r ? asCode(r) : null;
  }

  async codesOf(campaignId: string, limit: number) {
    const rows = await this.db.selectFrom("promo_codes").selectAll().where("campaign_id", "=", campaignId).orderBy("created_at", "desc").limit(limit).execute();
    return rows.map(asCode);
  }

  async setCodeActive(id: string, active: boolean) {
    await this.db.updateTable("promo_codes").set({ active }).where("id", "=", id).execute();
  }

  async lastHolderCode(holderHash: string, campaignIds: readonly string[]) {
    if (campaignIds.length === 0) return null;
    const r = await this.db
      .selectFrom("promo_codes")
      .select("created_at")
      .where("holder_hash", "=", holderHash)
      .where("campaign_id", "in", [...campaignIds])
      .orderBy("created_at", "desc")
      .limit(1)
      .executeTakeFirst();
    return iso(r?.created_at);
  }

  /** Погасить брони (reserved → released) и вернуть их использования и бюджет. */
  private async releaseRows(tx: Tx, rows: { id: string; code_id: string; campaign_id: string; discount_kzt: number }[], at: string) {
    for (const r of rows) {
      const done = await tx.updateTable("promo_redemptions").set({ status: "released", released_at: at }).where("id", "=", r.id).where("status", "=", "reserved").returning("id").executeTakeFirst();
      if (!done) continue;
      await tx.updateTable("promo_codes").set((eb) => ({ uses: eb.fn("greatest", [eb.val(0), eb("uses", "-", 1)]) })).where("id", "=", r.code_id).execute();
      if (r.discount_kzt > 0) {
        await tx
          .updateTable("promo_campaigns")
          .set((eb) => ({ budget_used_kzt: eb.fn("greatest", [eb.val(0), eb("budget_used_kzt", "-", r.discount_kzt)]) }))
          .where("id", "=", r.campaign_id)
          .execute();
      }
    }
  }

  async reserve(i: ReserveInput): Promise<ReserveResult> {
    return tagged("promo_redemptions", () =>
      withTx(this.db, async (tx) => {
        const code = await tx.selectFrom("promo_codes").selectAll().where("id", "=", i.codeId).executeTakeFirst();
        if (!code) return { ok: false as const, reason: "inactive" as const };
        // один замок на кампанию: лимит кода, бюджет кампании и «один код на семью» — без гонок
        await xactLock(tx, `promo:${code.campaign_id}`);
        const camp = await tx.selectFrom("promo_campaigns").selectAll().where("id", "=", code.campaign_id).executeTakeFirst();
        if (!camp || !camp.active || !code.active) return { ok: false as const, reason: "inactive" as const };
        const expired = await tx
          .selectFrom("promo_redemptions")
          .select(["id", "code_id", "campaign_id", "discount_kzt"])
          .where("code_id", "=", code.id)
          .where("status", "=", "reserved")
          .where("expires_at", "<=", i.at)
          .execute();
        await this.releaseRows(tx, expired, i.at);
        const mine = await tx
          .selectFrom("promo_redemptions")
          .select(["id", "code_id", "campaign_id", "discount_kzt", "status"])
          .where("campaign_id", "=", camp.id)
          .where("status", "in", ["reserved", "consumed"])
          .where((eb) => (i.accountId ? eb.or([eb("family_id", "=", i.familyId), eb("account_id", "=", i.accountId)]) : eb("family_id", "=", i.familyId)))
          .execute();
        if (mine.some((r) => r.status === "consumed")) return { ok: false as const, reason: "used_by_family" as const };
        const fresh = await tx.selectFrom("promo_codes").select("uses").where("id", "=", code.id).executeTakeFirstOrThrow();
        const prevUses = mine.filter((r) => r.code_id === code.id).length;
        const prevBudget = mine.reduce((s, r) => s + r.discount_kzt, 0);
        if (code.max_uses !== null && fresh.uses - prevUses >= code.max_uses) return { ok: false as const, reason: "used_up" as const };
        const budget = await tx.selectFrom("promo_campaigns").select(["budget_kzt", "budget_used_kzt"]).where("id", "=", camp.id).executeTakeFirstOrThrow();
        if (budget.budget_kzt !== null && budget.budget_used_kzt - prevBudget + i.discountKzt > budget.budget_kzt) return { ok: false as const, reason: "budget" as const };
        await this.releaseRows(tx, mine, i.at);
        await tx.updateTable("promo_codes").set((eb) => ({ uses: eb("uses", "+", 1) })).where("id", "=", code.id).execute();
        if (i.discountKzt > 0) await tx.updateTable("promo_campaigns").set((eb) => ({ budget_used_kzt: eb("budget_used_kzt", "+", i.discountKzt) })).where("id", "=", camp.id).execute();
        const row = await tx
          .insertInto("promo_redemptions")
          .values({
            code_id: code.id,
            campaign_id: camp.id,
            family_id: i.familyId,
            account_id: i.accountId,
            status: "reserved",
            discount_kzt: i.discountKzt,
            device_hash: i.deviceHash,
            ip_hash: i.ipHash,
            reserved_at: i.at,
            expires_at: i.expiresAt,
          })
          .returningAll()
          .executeTakeFirstOrThrow();
        return { ok: true as const, redemption: asRedemption(row) };
      }),
    ).catch((e: unknown) => {
      // параллельная бронь той же семьи успела первой (уникальный индекс) — как «уже используется»
      if (isUniqueViolation(e)) return { ok: false as const, reason: "used_by_family" as const };
      throw e;
    });
  }

  async heldBy(campaignId: string, familyId: string, accountId: string | null) {
    const rows = await this.db
      .selectFrom("promo_redemptions")
      .select("discount_kzt")
      .where("campaign_id", "=", campaignId)
      .where("status", "=", "reserved")
      .where((eb) => (accountId ? eb.or([eb("family_id", "=", familyId), eb("account_id", "=", accountId)]) : eb("family_id", "=", familyId)))
      .execute();
    return rows.reduce((s, r) => s + r.discount_kzt, 0);
  }

  async usedBy(campaignId: string, familyId: string, accountId: string | null) {
    const r = await this.db
      .selectFrom("promo_redemptions")
      .select("id")
      .where("campaign_id", "=", campaignId)
      .where("status", "=", "consumed")
      .where((eb) => (accountId ? eb.or([eb("family_id", "=", familyId), eb("account_id", "=", accountId)]) : eb("family_id", "=", familyId)))
      .limit(1)
      .executeTakeFirst();
    return Boolean(r);
  }

  async attachOrder(redemptionId: string, orderId: string) {
    await this.db.updateTable("promo_redemptions").set({ order_id: orderId }).where("id", "=", redemptionId).execute();
  }

  async consume(orderId: string, at: string) {
    return tagged("promo_redemptions", () =>
      withTx(this.db, async (tx) => {
        const r = await tx.selectFrom("promo_redemptions").selectAll().where("order_id", "=", orderId).orderBy("reserved_at", "desc").limit(1).executeTakeFirst();
        if (!r) return null;
        await xactLock(tx, `promo:${r.campaign_id}`);
        const cur = await tx.selectFrom("promo_redemptions").selectAll().where("id", "=", r.id).executeTakeFirstOrThrow();
        if (cur.status === "consumed") return asRedemption(cur);
        if (cur.status === "released") {
          // оплата пришла после того, как бронь погасла: использование и бюджет — снова в счёт
          await tx.updateTable("promo_codes").set((eb) => ({ uses: eb("uses", "+", 1) })).where("id", "=", cur.code_id).execute();
          if (cur.discount_kzt > 0) await tx.updateTable("promo_campaigns").set((eb) => ({ budget_used_kzt: eb("budget_used_kzt", "+", cur.discount_kzt) })).where("id", "=", cur.campaign_id).execute();
        }
        const row = await tx.updateTable("promo_redemptions").set({ status: "consumed", consumed_at: at }).where("id", "=", cur.id).returningAll().executeTakeFirstOrThrow();
        return asRedemption(row);
      }),
    );
  }

  async release(redemptionId: string, at: string) {
    await withTx(this.db, async (tx) => {
      const r = await tx.selectFrom("promo_redemptions").select(["id", "code_id", "campaign_id", "discount_kzt"]).where("id", "=", redemptionId).executeTakeFirst();
      if (!r) return;
      await xactLock(tx, `promo:${r.campaign_id}`);
      await this.releaseRows(tx, [r], at);
    });
  }

  async sweepExpired(at: string, limit: number, codeId?: string) {
    let q = this.db
      .selectFrom("promo_redemptions")
      .select(["id", "code_id", "campaign_id", "discount_kzt"])
      .where("status", "=", "reserved")
      .where("expires_at", "<=", at);
    if (codeId) q = q.where("code_id", "=", codeId);
    const rows = await q
      .orderBy("expires_at")
      .limit(limit)
      .execute();
    for (const r of rows) await this.release(r.id, at);
    return rows.length;
  }

  async redemptionByOrder(orderId: string) {
    const r = await this.db.selectFrom("promo_redemptions").selectAll().where("order_id", "=", orderId).orderBy("reserved_at", "desc").limit(1).executeTakeFirst();
    return r ? asRedemption(r) : null;
  }

  async redemptionsOf(campaignId: string, limit: number) {
    const rows = await this.db
      .selectFrom("promo_redemptions")
      .selectAll()
      .where("campaign_id", "=", campaignId)
      .where("status", "!=", "released")
      .orderBy("reserved_at", "desc")
      .limit(limit)
      .execute();
    return rows.map(asRedemption);
  }

  async recordAttempt(keys: readonly string[], ok: boolean, at: string) {
    if (keys.length === 0) return;
    await this.db
      .insertInto("promo_attempts")
      .values(keys.map((key_hash) => ({ key_hash, ok, at })))
      .execute();
  }

  async failuresSince(keys: readonly string[], since: string) {
    const out: Record<string, number> = Object.fromEntries(keys.map((k) => [k, 0]));
    if (keys.length === 0) return out;
    const rows = await this.db
      .selectFrom("promo_attempts")
      .select((eb) => ["key_hash", eb.fn.countAll<string>().as("n")])
      .where("key_hash", "in", [...keys])
      .where("ok", "=", false)
      .where("at", ">=", since)
      .groupBy("key_hash")
      .execute();
    for (const r of rows) out[r.key_hash] = Number(r.n) || 0;
    return out;
  }

  async stats(limit: number): Promise<PromoStats> {
    const [issued, used, fams] = await Promise.all([
      this.db.selectFrom("promo_codes").select((eb) => eb.fn.countAll<string>().as("n")).executeTakeFirst(),
      this.db
        .selectFrom("promo_redemptions")
        .select((eb) => [eb.fn.countAll<string>().as("n"), eb.fn.sum<string>("discount_kzt").as("kzt")])
        .where("status", "=", "consumed")
        .executeTakeFirst(),
      this.db
        .selectFrom("promo_redemptions")
        .select(["family_id", "consumed_at", "reserved_at", "order_id"])
        .where("status", "=", "consumed")
        .orderBy("consumed_at")
        .limit(limit)
        .execute(),
    ]);
    return {
      issued: Number(issued?.n ?? 0),
      activated: Number(used?.n ?? 0),
      discountKzt: Number(used?.kzt ?? 0),
      families: fams.map((r) => ({ family_id: r.family_id, since: iso(r.consumed_at) ?? iso(r.reserved_at)!, order_id: r.order_id })),
    };
  }

  async deviceFlags(minFamilies: number) {
    const rows = await this.db
      .selectFrom("promo_redemptions")
      .select((eb) => ["device_hash", eb.fn.count<string>("family_id").distinct().as("n"), eb.fn.max("reserved_at").as("last")])
      .where("device_hash", "is not", null)
      .where("status", "!=", "released")
      .groupBy("device_hash")
      .having((eb) => eb.fn.count("family_id").distinct(), ">=", minFamilies)
      .execute();
    return rows
      .map((r) => ({ device_hash: r.device_hash!, families: Number(r.n) || 0, last_at: iso(r.last as string)! }))
      .sort((a, b) => b.families - a.families);
  }
}
