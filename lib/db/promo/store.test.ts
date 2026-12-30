// Л1f: один контрактный тест PromoStore на память и на Kysely (PGlite, все миграции). Главное — бронь: гонка двух броней,
// лимит, бюджет, «один код кампании на семью и аккаунт», бронь гаснет без оплаты, поздняя оплата погасшей брони.
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryPromoStore, type PromoStore, type ReserveInput } from "@/lib/payments/promo/store";
import type { Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { SqlPromoStore } from "./sql";

vi.mock("server-only", () => ({}));

let pg: PGlite;
let db: Db;

beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
}, 60_000);
afterAll(async () => {
  await pg.close();
});

const hex = (n = 64) => Array.from({ length: n }, () => "0123456789abcdef"[Math.floor(Math.random() * 16)]).join("");
const T0 = new Date("2027-01-10T10:00:00Z");
const at = (min: number) => new Date(T0.getTime() + min * 60_000).toISOString();

function contract(name: string, make: () => PromoStore) {
  describe(`PromoStore: ${name}`, () => {
    let s: PromoStore;
    beforeEach(() => {
      s = make();
    });

    async function camp(o: Partial<Parameters<PromoStore["createCampaign"]>[0]> = {}) {
      return s.createCampaign({ kind: "campaign", title: "Зима", discount_kind: "pct", discount_value: 20, starts_at: at(-60), ...o });
    }
    const res = (codeId: string, familyId: string, o: Partial<ReserveInput> = {}): ReserveInput => ({
      codeId,
      familyId,
      accountId: null,
      discountKzt: 1000,
      deviceHash: null,
      ipHash: null,
      at: at(0),
      expiresAt: at(30),
      ...o,
    });

    it("кампания и код: хэш уникален, поиск по хэшу с кампанией, slug — та же кампания", async () => {
      const c = await camp({ skus: ["book.digital", "extra.lang"] });
      expect(c.skus).toEqual(["book.digital", "extra.lang"]);
      const h = hex();
      const code = await s.insertCode({ campaign_id: c.id, code_hash: h, code_text: "ZIMA-2027", max_uses: 50 });
      expect(code).toMatchObject({ uses: 0, max_uses: 50, code_text: "ZIMA-2027", active: true });
      expect(await s.insertCode({ campaign_id: c.id, code_hash: h })).toBeNull();
      expect(await s.codeByHash(h)).toMatchObject({ code: { id: code!.id }, campaign: { id: c.id, title: "Зима" } });
      expect(await s.codeByHash(hex())).toBeNull();
      const slug = `t_${hex(8)}`;
      const a = await camp({ slug });
      const b = await camp({ slug, title: "другая" });
      expect(b.id).toBe(a.id);
      expect((await s.campaignBySlug(slug))?.id).toBe(a.id);
    });

    it("гонка двух броней на код с лимитом 1: проходит ровно одна", async () => {
      const c = await camp({ kind: "personal" });
      const code = (await s.insertCode({ campaign_id: c.id, code_hash: hex(), max_uses: 1 }))!;
      const [a, b] = await Promise.all([s.reserve(res(code.id, crypto.randomUUID())), s.reserve(res(code.id, crypto.randomUUID()))]);
      expect([a.ok, b.ok].filter(Boolean)).toHaveLength(1);
      expect([a, b].find((r) => !r.ok)).toMatchObject({ ok: false, reason: "used_up" });
      expect((await s.getCode(code.id))?.uses).toBe(1);
    });

    it("лимит кода: 2 из 2 — третья бронь не проходит; бронь гаснет без оплаты и освобождает место", async () => {
      const c = await camp();
      const code = (await s.insertCode({ campaign_id: c.id, code_hash: hex(), max_uses: 2 }))!;
      expect((await s.reserve(res(code.id, crypto.randomUUID()))).ok).toBe(true);
      expect((await s.reserve(res(code.id, crypto.randomUUID()))).ok).toBe(true);
      expect(await s.reserve(res(code.id, crypto.randomUUID()))).toMatchObject({ ok: false, reason: "used_up" });
      // через 31 минуту обе брони погасли — код снова свободен
      const later = await s.reserve(res(code.id, crypto.randomUUID(), { at: at(31), expiresAt: at(61) }));
      expect(later.ok).toBe(true);
      expect((await s.getCode(code.id))?.uses).toBe(1);
    });

    it("бюджет кампании: бронь сверх остатка не проходит; погашенная бронь возвращает бюджет", async () => {
      const c = await camp({ budget_kzt: 5000 });
      const code = (await s.insertCode({ campaign_id: c.id, code_hash: hex(), max_uses: 50 }))!;
      const a = await s.reserve(res(code.id, crypto.randomUUID(), { discountKzt: 3000 }));
      expect(a.ok).toBe(true);
      expect(await s.reserve(res(code.id, crypto.randomUUID(), { discountKzt: 2500 }))).toMatchObject({ ok: false, reason: "budget" });
      expect((await s.reserve(res(code.id, crypto.randomUUID(), { discountKzt: 2000 }))).ok).toBe(true);
      expect((await s.getCampaign(c.id))?.budget_used_kzt).toBe(5000);
      if (a.ok) await s.release(a.redemption.id, at(1));
      expect((await s.getCampaign(c.id))?.budget_used_kzt).toBe(2000);
    });

    it("сколько бюджета уже держит сама семья (или её аккаунт): только живые брони", async () => {
      const c = await camp({ budget_kzt: 5000 });
      const code = (await s.insertCode({ campaign_id: c.id, code_hash: hex(), max_uses: 50 }))!;
      const fam = crypto.randomUUID();
      const acc = crypto.randomUUID();
      const a = await s.reserve(res(code.id, fam, { accountId: acc, discountKzt: 3000 }));
      expect(await s.heldBy(c.id, fam, null)).toBe(3000);
      expect(await s.heldBy(c.id, crypto.randomUUID(), acc)).toBe(3000);
      expect(await s.heldBy(c.id, crypto.randomUUID(), null)).toBe(0);
      if (a.ok) await s.release(a.redemption.id, at(1));
      expect(await s.heldBy(c.id, fam, null)).toBe(0);
    });

    it("один код кампании на семью и на аккаунт: повтор брони той же семьи — замена; после оплаты — нельзя", async () => {
      const c = await camp();
      const code = (await s.insertCode({ campaign_id: c.id, code_hash: hex(), max_uses: 50 }))!;
      const fam = crypto.randomUUID();
      const acc = crypto.randomUUID();
      const a = await s.reserve(res(code.id, fam, { accountId: acc }));
      const b = await s.reserve(res(code.id, fam, { accountId: acc, discountKzt: 2000 }));
      expect(a.ok && b.ok).toBe(true);
      expect((await s.getCode(code.id))?.uses).toBe(1); // прежняя бронь заменена, а не добавлена
      const order = crypto.randomUUID();
      if (b.ok) await s.attachOrder(b.redemption.id, order);
      expect(await s.consume(order, at(5))).toMatchObject({ status: "consumed", discount_kzt: 2000 });
      expect(await s.consume(order, at(6))).toMatchObject({ status: "consumed" }); // повтор — та же строка
      expect(await s.usedBy(c.id, fam, null)).toBe(true);
      expect(await s.reserve(res(code.id, fam))).toMatchObject({ ok: false, reason: "used_by_family" });
      // другая семья того же аккаунта — тоже нельзя
      expect(await s.reserve(res(code.id, crypto.randomUUID(), { accountId: acc }))).toMatchObject({ ok: false, reason: "used_by_family" });
      expect(await s.usedBy(c.id, crypto.randomUUID(), acc)).toBe(true);
    });

    it("оплата пришла после того, как бронь погасла: всё равно «оплачено», использование и бюджет снова в счёте", async () => {
      const c = await camp({ budget_kzt: 10_000 });
      const code = (await s.insertCode({ campaign_id: c.id, code_hash: hex(), max_uses: 5 }))!;
      const r = await s.reserve(res(code.id, crypto.randomUUID(), { discountKzt: 1500 }));
      const order = crypto.randomUUID();
      if (r.ok) await s.attachOrder(r.redemption.id, order);
      expect(await s.sweepExpired(at(40), 100)).toBeGreaterThanOrEqual(1);
      expect((await s.getCode(code.id))?.uses).toBe(0);
      expect(await s.consume(order, at(45))).toMatchObject({ status: "consumed" });
      expect((await s.getCode(code.id))?.uses).toBe(1);
      expect((await s.getCampaign(c.id))?.budget_used_kzt).toBe(1500);
      expect(await s.consume(crypto.randomUUID(), at(45))).toBeNull();
    });

    it("выключенный код или кампания — бронь не проходит", async () => {
      const c = await camp();
      const code = (await s.insertCode({ campaign_id: c.id, code_hash: hex(), max_uses: 5 }))!;
      await s.setCodeActive(code.id, false);
      expect(await s.reserve(res(code.id, crypto.randomUUID()))).toMatchObject({ ok: false, reason: "inactive" });
      await s.setCodeActive(code.id, true);
      await s.setCampaignActive(c.id, false);
      expect(await s.reserve(res(code.id, crypto.randomUUID()))).toMatchObject({ ok: false, reason: "inactive" });
    });

    it("попытки: неудачи по ключам за окно; держатель — последний код за месяц", async () => {
      const k1 = hex(32);
      const k2 = hex(32);
      await s.recordAttempt([k1, k2], false, at(0));
      await s.recordAttempt([k1], false, at(1));
      await s.recordAttempt([k1], true, at(2));
      await s.recordAttempt([k1], false, at(-30));
      expect(await s.failuresSince([k1, k2, hex(32)], at(-10))).toMatchObject({ [k1]: 2, [k2]: 1 });
      const c = await camp({ kind: "personal" });
      const holder = hex(32);
      expect(await s.lastHolderCode(holder, [c.id])).toBeNull();
      await s.insertCode({ campaign_id: c.id, code_hash: hex(), holder_hash: holder, max_uses: 1 });
      expect(await s.lastHolderCode(holder, [c.id])).toBeTruthy();
      expect(await s.lastHolderCode(holder, [crypto.randomUUID()])).toBeNull();
    });

    it("сводка и пометки устройств: выдано, активировано, ₸ скидки; одно устройство — 3 книги", async () => {
      const c = await camp();
      const code = (await s.insertCode({ campaign_id: c.id, code_hash: hex(), max_uses: 50 }))!;
      const dev = hex(32);
      const before = await s.stats(1000);
      for (let i = 0; i < 3; i++) {
        const r = await s.reserve(res(code.id, crypto.randomUUID(), { deviceHash: dev, discountKzt: 1000 + i }));
        const order = crypto.randomUUID();
        if (r.ok) await s.attachOrder(r.redemption.id, order);
        await s.consume(order, at(1));
      }
      const after = await s.stats(1000);
      expect(after.issued - before.issued).toBe(0);
      expect(after.activated - before.activated).toBe(3);
      expect(after.discountKzt - before.discountKzt).toBe(3003);
      expect(after.families.length - before.families.length).toBe(3);
      expect((await s.deviceFlags(3)).find((d) => d.device_hash === dev)).toMatchObject({ families: 3 });
      expect((await s.redemptionsOf(c.id, 10)).length).toBe(3);
    });
  });
}

contract("память", () => new MemoryPromoStore());
contract("Kysely (PGlite)", () => new SqlPromoStore(db));

describe("Л1f: миграция промокодов", () => {
  it("orders.mode принимает promo (заказ на 0 ₸ без провайдера)", async () => {
    const fam = crypto.randomUUID();
    await db.insertInto("families").values({ id: fam, name: "Тест" }).execute();
    await expect(
      db
        .insertInto("orders")
        .values({ family_id: fam, mode: "promo", amount_kzt: 0, price_version: "2026-12-05", provider: "promo", idempotency_key: `k-${crypto.randomUUID()}` })
        .execute(),
    ).resolves.toBeTruthy();
    await expect(
      db
        .insertInto("orders")
        .values({ family_id: fam, mode: "free", amount_kzt: 0, price_version: "2026-12-05", provider: "promo", idempotency_key: `k-${crypto.randomUUID()}` })
        .execute(),
    ).rejects.toThrow();
  });
});
