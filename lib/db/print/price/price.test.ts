// П1 (docs/v3/PRINT.md §3, §6): тарифы, режимы, курс и точная цена — один сценарий на память и на Kysely (PGlite, все миграции). У каждого
// теста своя страна со своими настройками: база общая, а версии не мешают друг другу.
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { json, type Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { createPricing, PrintAskError, type PricingDeps } from "@/lib/print/price/pricing";
import { createRules } from "@/lib/print/price/rules";
import type { PriceRule, TariffTerms } from "@/lib/print/price/settings";
import type { PriceStore } from "@/lib/print/price/store";
import { createTariffs } from "@/lib/print/price/tariffs";
import type { PartnerStatus, PrintKind, PrintPages } from "@/lib/print/types";
import { newPrintMemory, partnerRow, type PrintMemory, type Row } from "../memory";
import { MemoryPriceStore } from "./memory";
import { SqlPriceStore } from "./sql";

let pg: PGlite;
let db: Db;
beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
}, 60_000);
afterAll(async () => {
  await pg.close();
});

interface Kit {
  s: PriceStore;
  partner(country: string, o?: { name?: string; priority?: number; status?: PartnerStatus }): Promise<string>;
  status(id: string, status: PartnerStatus): Promise<void>;
  family(): Promise<string>;
  file(familyId: string, o?: { bw?: number; kind?: PrintKind; ready?: boolean }): Promise<string>;
  order(o: { country: string; partnerId: string | null; status: string; copies?: number }): Promise<string>;
  logs(ref: string): Promise<{ action: string; partner_id: string | null }[]>;
}

const fileOf = (familyId: string, o: { bw?: number; kind?: PrintKind; ready?: boolean }) => {
  const ready = o.ready ?? true;
  const bw = o.bw ?? 120;
  return {
    family_id: familyId,
    kind: o.kind ?? "standard",
    lang: "ru",
    book_hash: "h",
    status: ready ? "ready" : "building",
    ...(ready ? { block_path: "b.pdf", cover_path: "c.pdf", pages: bw, pages_bw: bw, pages_color: 0, pages_photo: 0, pages_blank: 0, ready_at: new Date(0).toISOString() } : {}),
  };
};

const kits: [string, () => Kit][] = [
  [
    "память",
    () => {
      const m: PrintMemory = newPrintMemory();
      return {
        s: new MemoryPriceStore(m),
        async partner(country, o = {}) {
          const row = partnerRow({ name: o.name ?? "Тестовая типография", status: o.status ?? "active" });
          m.print_partners.push(row);
          for (const kind of ["standard", "full"]) m.print_partner_countries.push({ partner_id: row.id, country, kind, priority: o.priority ?? 100, active: true, created_at: row.created_at });
          return row.id;
        },
        async status(id, status) {
          m.print_partners.find((p) => p.id === id)!.status = status;
        },
        family: async () => crypto.randomUUID(),
        async file(familyId, o = {}) {
          const id = crypto.randomUUID();
          const none = { pages: null, pages_bw: null, pages_color: null, pages_photo: null, pages_blank: null };
          m.print_files.push({ id, ...none, ...fileOf(familyId, o) } as unknown as Row<"print_files">);
          return id;
        },
        async order(o) {
          const id = crypto.randomUUID();
          const none = { pages: null, pages_bw: null, pages_color: null, pages_photo: null };
          m.print_orders.push({ id, country: o.country, zone: "main", kind: "standard", copies: o.copies ?? 1, partner_id: o.partnerId, status: o.status, ...none } as unknown as Row<"print_orders">);
          return id;
        },
        logs: async (ref) => m.print_log.filter((l) => l.ref?.startsWith(ref)),
      };
    },
  ],
  [
    "Kysely",
    () => ({
      s: new SqlPriceStore(db),
      async partner(country, o = {}) {
        const { id } = await db
          .insertInto("print_partners")
          .values({ name: o.name ?? "Тестовая типография", status: o.status ?? "active" })
          .returning("id")
          .executeTakeFirstOrThrow();
        for (const kind of ["standard", "full"]) await db.insertInto("print_partner_countries").values({ partner_id: id, country, kind, priority: o.priority ?? 100 }).execute();
        return id;
      },
      async status(id, status) {
        await db.updateTable("print_partners").set({ status }).where("id", "=", id).execute();
      },
      async family() {
        const id = crypto.randomUUID();
        await db.insertInto("families").values({ id, name: "Тест" }).execute();
        return id;
      },
      file: async (familyId, o = {}) =>
        (
          await db
            .insertInto("print_files")
            .values({ ...fileOf(familyId, o), spec: json({}) })
            .returning("id")
            .executeTakeFirstOrThrow()
        ).id,
      order: async (o) =>
        (
          await db
            .insertInto("print_orders")
            .values({ source: "family", order_id: crypto.randomUUID(), country: o.country, kind: "standard", copies: o.copies ?? 1, partner_id: o.partnerId, status: o.status })
            .returning("id")
            .executeTakeFirstOrThrow()
        ).id,
      logs: (ref) => db.selectFrom("print_log").select(["action", "partner_id"]).where("ref", "like", `${ref}%`).execute(),
    }),
  ],
];

const DAY = 86_400_000;
const RULE: PriceRule = {
  scope: "family", country: "KZ", kind: "standard", mode: "fixed", fixedKzt: 33_900, fixedCopyKzt: 17_900, profitKzt: 14_000, copyProfitKzt: 3_700, digitalCostKzt: 1_750,
  acquiringBp: 250, turnoverBp: 300, vatMode: "none", vatBp: 1_600, roundStep: 1_000, roundTail: 900, minPriceKzt: 19_900, maxPriceKzt: 79_900, minProfitKzt: 7_500,
  packagePages: null, setExtraKzt: null, quoteDays: 7, rateDays: 30,
};
const terms = (base = 12_500, o: Partial<TariffTerms> = {}): TariffTerms => ({
  currency: "KZT", vatIncluded: true, vatBp: 0, leadDays: 5, minPages: 40, maxPages: 300,
  body: { shape: "pages", base, includedPages: 120, extraBw: 20, extraColor: 60, photoPage: 50, runDiscounts: [], packaging: 700, delivery: [{ zone: "main", price: 2_200 }] },
  ...o,
});
const pages = (n: number): PrintPages => ({ total: n, bw: n, color: 0, photo: 0, blank: 0 });
let nth = 0;
/** AA, AB, … — страны, которых в стартовых настройках нет */
const freshCountry = () => {
  const n = nth++;
  return String.fromCharCode(65 + Math.floor(n / 26), 65 + (n % 26));
};

describe.each(kits)("цена печати: %s", (_name, make) => {
  let k: Kit;
  let c: string;
  let now: number;
  const clock = () => new Date(now);
  const changed = vi.fn();
  const tariffs = () => createTariffs(k.s, clock, changed);
  const rules = () => createRules(k.s, clock, changed);
  const pricing = (o: Partial<PricingDeps> = {}) => createPricing({ store: k.s, clock, ...o });
  const ask = (o: object = {}) => ({ country: c, kind: "standard" as const, copies: 1, ...o });

  /** Тариф предложил партнёр, приняли мы */
  async function deal(partnerId: string, t: TariffTerms = terms(), o: { from?: number; to?: number; kind?: PrintKind } = {}) {
    const p = await tariffs().propose({ partnerId, country: c, kind: o.kind ?? "standard", side: "partner", author: "Мастер", terms: t });
    if (!p.ok) throw new Error(p.code);
    const a = await tariffs().answer({ id: p.tariff.id, partnerId, side: "us", author: "Админ", answer: "accept", validFrom: new Date(o.from ?? now), ...(o.to ? { validTo: new Date(o.to) } : {}) });
    if (!a.ok) throw new Error(a.code);
    return a.tariff;
  }
  async function mode(o: Partial<PriceRule>, from = now) {
    const last = (await rules().history("family", c, "standard"))[0]!;
    return rules().publish({ rule: { ...last, ...o }, validFrom: new Date(from), author: "Админ", after: last.version });
  }

  beforeEach(async () => {
    k = make();
    c = freshCountry();
    now = Date.parse("2026-12-31T06:00:00.000Z");
    changed.mockClear();
    await k.s.addRule({ ...RULE, country: c, version: 1, validFrom: new Date(0).toISOString(), author: "тест", note: null, reverts: null, at: new Date(0).toISOString() });
  });

  describe("согласование тарифа", () => {
    it("предложение → встречное → принято: видно, кто и когда; действует с даты начала", async () => {
      const partnerId = await k.partner(c);
      const ref = { partnerId, country: c, kind: "standard" as const };
      const p = await tariffs().propose({ ...ref, side: "partner", author: "Мастер", terms: terms(13_000), comment: "Бумага подорожала" });
      expect(p).toMatchObject({ ok: true, tariff: { version: 1, status: "proposed", proposedBy: "partner", author: "Мастер", validFrom: null } });
      if (!p.ok) return;
      expect(await tariffs().live(ref)).toBeNull();
      expect(await tariffs().propose({ ...ref, side: "us", author: null, terms: terms() })).toEqual({ ok: false, code: "open" });
      expect(await tariffs().answer({ id: p.tariff.id, partnerId, side: "partner", author: null, answer: "accept", validFrom: clock() })).toEqual({ ok: false, code: "own" });

      const back = await tariffs().answer({ id: p.tariff.id, partnerId, side: "us", author: "Админ", answer: "counter", terms: terms(12_500), comment: "Можем так" });
      expect(back).toMatchObject({ ok: true, tariff: { version: 2, status: "proposed", proposedBy: "us", replyTo: p.tariff.id, body: { base: 12_500 } } });
      if (!back.ok) return;
      const done = await tariffs().answer({ id: back.tariff.id, partnerId, side: "partner", author: "Мастер", answer: "accept", validFrom: new Date(now + 2 * DAY), comment: "Договорились" });
      expect(done).toMatchObject({ ok: true, tariff: { status: "accepted", validFrom: new Date(now + 2 * DAY).toISOString(), decidedAt: clock().toISOString() } });
      expect(done.ok && done.tariff.comment).toContain("Можем так");
      expect(done.ok && done.tariff.comment).toContain("Договорились");
      expect(changed).toHaveBeenCalledTimes(1);

      expect(await tariffs().answer({ id: back.tariff.id, partnerId, side: "partner", author: null, answer: "decline" })).toEqual({ ok: false, code: "decided" });
      expect((await tariffs().history(partnerId)).map((t) => [t.version, t.status])).toEqual([[2, "accepted"], [1, "countered"]]);
      expect(await tariffs().live(ref)).toBeNull();
      expect((await tariffs().live(ref, new Date(now + 3 * DAY)))?.version).toBe(2);
    });

    it("чужой тариф, неверный id и плохие цифры — отказ; отозвать может только автор", async () => {
      const partnerId = await k.partner(c);
      const other = await k.partner(c);
      const ref = { partnerId, country: c, kind: "standard" as const };
      expect(await tariffs().propose({ ...ref, side: "partner", author: null, terms: terms(-1) })).toEqual({ ok: false, code: "bad" });
      expect(await tariffs().propose({ ...ref, partnerId: crypto.randomUUID(), side: "partner", author: null, terms: terms() })).toEqual({ ok: false, code: "not_found" });
      const p = await tariffs().propose({ ...ref, side: "partner", author: null, terms: terms() });
      if (!p.ok) throw new Error(p.code);
      const id = p.tariff.id;
      expect(await tariffs().answer({ id, partnerId: other, side: "us", author: null, answer: "decline" })).toEqual({ ok: false, code: "not_found" });
      expect(await tariffs().answer({ id: "1 or 1=1", partnerId, side: "us", author: null, answer: "decline" })).toEqual({ ok: false, code: "not_found" });
      expect(await tariffs().answer({ id, partnerId, side: "us", author: null, answer: "accept", validFrom: new Date(Number.NaN) })).toEqual({ ok: false, code: "bad" });
      expect(await tariffs().withdraw({ id, partnerId, side: "us" })).toBe(false);
      expect(await tariffs().withdraw({ id, partnerId: other, side: "partner" })).toBe(false);
      expect(await tariffs().withdraw({ id, partnerId, side: "partner" })).toBe(true);
      expect(await tariffs().withdraw({ id, partnerId, side: "partner" })).toBe(false);
      // место свободно — можно предложить снова
      expect(await tariffs().propose({ ...ref, side: "us", author: null, terms: terms() })).toMatchObject({ ok: true, tariff: { version: 2 } });
    });

    it("два предложения и два ответа сразу — одно действие", async () => {
      const partnerId = await k.partner(c);
      const o = { partnerId, country: c, kind: "standard" as const, author: null, terms: terms() };
      const two = await Promise.all([tariffs().propose({ ...o, side: "partner" }), tariffs().propose({ ...o, side: "us" })]);
      expect(two.filter((r) => r.ok)).toHaveLength(1);
      const t = (await tariffs().history(partnerId))[0]!;
      const side = t.proposedBy === "us" ? "partner" : "us";
      const said = await Promise.all([
        tariffs().answer({ id: t.id, partnerId, side, author: null, answer: "accept", validFrom: clock() }),
        tariffs().answer({ id: t.id, partnerId, side, author: null, answer: "decline" }),
      ]);
      expect(said.filter((r) => r.ok)).toHaveLength(1);
    });

    it("новая версия кончилась — старая сама не возвращается", async () => {
      const partnerId = await k.partner(c);
      await deal(partnerId);
      await deal(partnerId, terms(14_000), { from: now + DAY, to: now + 3 * DAY });
      const at = async (d: number) => (await tariffs().live({ partnerId, country: c, kind: "standard" }, new Date(now + d * DAY)))?.version ?? null;
      expect([await at(0), await at(2), await at(4)]).toEqual([1, 2, null]);
    });

    it("в ответах порта партнёра нет ни нашей прибыли, ни цены для семьи", async () => {
      const partnerId = await k.partner(c);
      const t = await deal(partnerId);
      const seen = JSON.stringify([t, await tariffs().history(partnerId), tariffs().sum(terms(), { pages: pages(120), copies: 2 })]);
      expect(seen).not.toMatch(/profit|fixed|family|33.?900|digital|acquiring|minPrice|rule/i);
      expect(tariffs().sum(terms(), { pages: pages(120), copies: 2 })).toBe(28_600);
    });
  });

  describe("режимы", () => {
    it("«По тарифу» нельзя без действующего тарифа — и если он начнётся позже режима", async () => {
      const partnerId = await k.partner(c);
      expect(await mode({ mode: "tariff" })).toEqual({ ok: false, code: "no_tariff" });
      await deal(partnerId, terms(), { from: now + 2 * DAY });
      expect(await mode({ mode: "tariff" })).toEqual({ ok: false, code: "no_tariff" });
      expect(await mode({ mode: "tariff" }, now + 2 * DAY)).toMatchObject({ ok: true, rule: { version: 2, mode: "tariff" } });
      expect(await rules().live("family", c, "standard")).toMatchObject({ version: 1, mode: "fixed" });
      expect(await rules().live("family", c, "standard", new Date(now + 2 * DAY))).toMatchObject({ version: 2 });
      expect(await k.logs(`family:${c}:standard:v2`)).toEqual([expect.objectContaining({ action: "price_rule", partner_id: null })]);
    });

    it("вернуть прежний режим — новая версия; из старой вкладки не перезаписать", async () => {
      const first = (await rules().history("family", c, "standard"))[0]!;
      expect(await mode({ mode: "closed" })).toMatchObject({ ok: true });
      expect(await pricing().estimate(ask())).toEqual({ state: "closed", reason: "mode" });
      expect(await rules().publish({ rule: first, validFrom: clock(), author: "Админ", after: 1 })).toEqual({ ok: false, code: "stale" });
      expect(await rules().publish({ rule: first, validFrom: clock(), author: "Админ", reverts: crypto.randomUUID(), after: 2 })).toEqual({ ok: false, code: "bad" });
      expect(await rules().publish({ rule: first, validFrom: clock(), author: "Админ", reverts: first.id, after: 2 })).toMatchObject({ ok: true, rule: { version: 3, mode: "fixed", reverts: first.id } });
      expect(await pricing().estimate(ask())).toMatchObject({ state: "ok", mode: "fixed", totalKzt: 33_900 });
      expect((await k.logs(`family:${c}:standard:v3`)).map((l) => l.action)).toEqual(["price_revert"]);
    });

    it("тариф истёк или партнёр на паузе — оплата закрыта; фиксированная цена сама не подставляется", async () => {
      const partnerId = await k.partner(c);
      await deal(partnerId, terms(), { to: now + 5 * DAY });
      await mode({ mode: "tariff" });
      expect(await pricing().estimate(ask())).toMatchObject({ state: "ok", mode: "tariff", totalKzt: 33_900 });
      await k.status(partnerId, "paused");
      expect(await pricing().estimate(ask())).toEqual({ state: "closed", reason: "paused" });
      expect(await pricing().route(c, "standard")).toBeNull();
      await k.status(partnerId, "active");
      now += 6 * DAY;
      expect(await pricing().estimate(ask())).toEqual({ state: "closed", reason: "no_tariff" });
      // решение за нами: включили «Фиксированную» — снова продаём
      await mode({ mode: "fixed" });
      expect(await pricing().estimate(ask())).toMatchObject({ state: "ok", mode: "fixed" });
    });

    it("страна без настроек — «скоро»; «примерно» считает «Короткую» тоньше", async () => {
      expect(await pricing().estimate({ country: "ZZ", kind: "standard", copies: 1 })).toEqual({ state: "soon" });
      const partnerId = await k.partner(c);
      const t = terms(9_000);
      await deal(partnerId, { ...t, body: { ...t.body, includedPages: 80, extraBw: 90 } as TariffTerms["body"] });
      await mode({ mode: "tariff" });
      const short = await pricing().estimate(ask({ edition: "short" }));
      const std = await pricing().estimate(ask({ edition: "standard" }));
      expect(short).toMatchObject({ state: "ok", totalKzt: 29_900 });
      expect(std).toMatchObject({ state: "ok", totalKzt: 33_900 });
    });

    it("второй партнёр: первый по приоритету, на паузе — следующий", async () => {
      const second = await k.partner(c, { priority: 200, name: "Вторая тестовая" });
      const first = await k.partner(c, { priority: 10 });
      await deal(second, terms(13_000));
      expect(await pricing().route(c, "standard")).toBe(second); // у первого тарифа ещё нет
      await deal(first);
      expect(await pricing().route(c, "standard")).toBe(first);
      await k.status(first, "paused");
      expect(await pricing().route(c, "standard")).toBe(second);
    });

    it("валюта: без курса и со старым курсом — закрыто; свежий открывает", async () => {
      const partnerId = await k.partner(c);
      const usd = terms(24, { currency: "USD", body: { shape: "pages", base: 24, includedPages: 120, extraBw: 0.04, extraColor: 0.12, photoPage: 0.1, runDiscounts: [], packaging: 1.35, delivery: [{ zone: "main", price: 4.23 }] } });
      await deal(partnerId, usd);
      await mode({ mode: "tariff" });
      expect(await pricing().estimate(ask())).toEqual({ state: "closed", reason: "no_rate" });
      const rate = (asOf: string, kztPerUnit = 520.5) => rules().setRate({ currency: "USD", kztPerUnit, asOf, author: "Админ" });
      await expect(rate("2027-02-01")).rejects.toThrow("print_rate_bad");
      await expect(rate("2026-12-31", 0)).rejects.toThrow("print_rate_bad");
      await rate("2026-12-31");
      expect(await pricing().estimate(ask())).toMatchObject({ state: "ok", totalKzt: 33_900 });
      expect((await rules().rates()).find((r) => r.currency === "USD")).toMatchObject({ kztPerUnit: 520.5, asOf: "2026-12-31" });
      now += 32 * DAY;
      expect(await pricing().estimate(ask())).toEqual({ state: "closed", reason: "no_rate" });
    });
  });

  describe("точная цена", () => {
    async function open(base = 12_500) {
      const partnerId = await k.partner(c);
      const tariff = await deal(partnerId, terms(base));
      await mode({ mode: "tariff" });
      const family = await k.family();
      return { partnerId, tariff, family, file: await k.file(family) };
    }

    it("держится 7 дней: тариф вырос — прежняя; срок вышел — новая и «было»", async () => {
      const { partnerId, tariff, family, file } = await open();
      const q = await pricing().quote(family, ask(), file);
      expect(q).toMatchObject({ price: { state: "ok", totalKzt: 33_900 }, beforeKzt: null, expiresAt: new Date(now + 7 * DAY).toISOString() });
      now += 1_000;
      expect((await pricing().quote(family, ask(), file)).id).toBe(q.id);

      now += DAY;
      await deal(partnerId, terms(20_500));
      expect(await pricing().quote(family, ask(), file)).toMatchObject({ id: q.id, price: { totalKzt: 33_900 } });
      const kept = await k.s.quote(q.id, family);
      expect(kept).toMatchObject({ tariffId: tariff.id, partnerId, snapshot: { v: 1, mode: "tariff", pages: pages(120), tariff: { version: 1 }, rule: { version: 2 }, parts: { first: { printKzt: 12_500, profitKzt: expect.any(Number) } } } });

      now += 7 * DAY;
      const next = await pricing().quote(family, ask(), file);
      expect(next).toMatchObject({ price: { state: "ok", totalKzt: 41_900 }, beforeKzt: 33_900 });
      expect(next.id).not.toBe(q.id);
      expect(await k.s.quote(q.id, family)).toMatchObject({ status: "replaced" });
      // чужая семья чужой расчёт не читает
      expect(await k.s.quote(next.id, await k.family())).toBeNull();
    });

    it("подешевело — новая цена сразу", async () => {
      const { partnerId, family, file } = await open();
      await pricing().quote(family, ask(), file);
      now += 1_000;
      await deal(partnerId, terms(5_300));
      expect(await pricing().quote(family, ask(), file)).toMatchObject({ price: { totalKzt: 25_900 }, beforeKzt: 33_900 });
    });

    it("книга изменилась — новый файл, новая цена, «было / стало»", async () => {
      const { family, file } = await open();
      await pricing().quote(family, ask(), file);
      now += 1_000;
      const longer = await k.file(family, { bw: 200 });
      expect(await pricing().quote(family, ask(), longer)).toMatchObject({ price: { totalKzt: 34_900 }, beforeKzt: 33_900 });
    });

    it("режим закрыли — обещанная цена тоже закрыта", async () => {
      const { family, file } = await open();
      await pricing().quote(family, ask(), file);
      await mode({ mode: "closed" });
      expect(await pricing().quote(family, ask(), file)).toMatchObject({ id: "", price: { state: "closed", reason: "mode" } });
    });

    it("вне границ — «уточняем» и одно сообщение команде без семьи; исправили — цена", async () => {
      const { family, file } = await open(60_000);
      const onReview = vi.fn(async () => {});
      const p = pricing({ onReview });
      const q = await p.quote(family, ask(), file);
      expect(q).toMatchObject({ price: { state: "review", reason: "above_max" }, beforeKzt: null });
      now += 1_000;
      expect((await p.quote(family, ask(), file)).id).toBe(q.id);
      expect(onReview.mock.calls).toEqual([[{ kind: "standard", country: c, reason: "above_max" }]]);
      await mode({ maxPriceKzt: 150_000 });
      expect(await p.quote(family, ask(), file)).toMatchObject({ price: { state: "ok" } });
    });

    it("чужой, несобранный, другого вида и устаревший файл — отказ", async () => {
      const { family, file } = await open();
      const other = await k.family();
      const err = (p: Promise<unknown>) => p.then(() => null, (e: unknown) => (e instanceof PrintAskError ? e.code : e));
      expect(await err(pricing().quote(other, ask(), file))).toBe("file");
      expect(await err(pricing().quote(family, ask(), await k.file(family, { ready: false })))).toBe("file");
      expect(await err(pricing().quote(family, ask(), await k.file(family, { kind: "full" })))).toBe("file");
      expect(await err(pricing().quote(family, ask(), "../etc"))).toBe("file");
      const stale = pricing({ files: () => ({ byId: async () => ({ stale: true }) }) as unknown as ReturnType<NonNullable<PricingDeps["files"]>> });
      expect(await err(stale.quote(family, ask(), file))).toBe("file");
    });

    it("страну, вид, тираж и зону не из списка в расчёт не пускаем", async () => {
      const { family, file } = await open();
      const err = (o: object) => pricing().quote(family, ask(o) as never, file).then(() => null, (e: unknown) => (e instanceof PrintAskError ? e.code : e));
      expect(await Promise.all([{ country: "kz" }, { kind: "gold" }, { copies: 0 }, { copies: 21 }, { copies: 1.5 }, { copies: "2" }, { zone: "';--" }].map(err))).toEqual(["country", "kind", "copies", "copies", "copies", "copies", "zone"]);
      // присланная цена не читается вовсе
      expect(await pricing().quote(family, ask({ totalKzt: 1, pages: 1 }) as never, file)).toMatchObject({ price: { totalKzt: 33_900 } });
    });

    it("два запроса сразу — один расчёт", async () => {
      const { family, file } = await open();
      const [a, b] = await Promise.all([pricing().quote(family, ask(), file), pricing().quote(family, ask(), file)]);
      expect(a.id).toBe(b.id);
    });
  });

  it("передать заказ: без нынешнего партнёра, сумма — по тарифу каждого", async () => {
    const a = await k.partner(c, { name: "Первая тестовая" });
    const b = await k.partner(c, { name: "Вторая тестовая", priority: 200 });
    await deal(a);
    const tb = await deal(b, terms(13_000));
    const id = await k.order({ country: c, partnerId: a, status: "accepted", copies: 2 });
    expect(await pricing().assignees(id)).toEqual([{ partnerId: b, name: "Вторая тестовая", tariffId: tb.id, sum: 29_600, currency: "KZT", leadDays: 5 }]);
    const refused = await k.order({ country: c, partnerId: a, status: "declined" });
    expect((await pricing().assignees(refused)).map((x) => x.partnerId)).toEqual([a, b]);
    expect(await pricing().assignees(crypto.randomUUID())).toEqual([]);
  });

  it("калькулятор: настройки и тариф с экрана поверх действующих, обратный расчёт", async () => {
    const o = { scope: "family" as const, country: c, kind: "standard" as const, copies: 1, pages: [pages(120), pages(200)] };
    const rule: PriceRule = { ...RULE, country: c, mode: "tariff" };
    expect(await pricing().preview({ ...o, rule })).toEqual([{ price: { state: "soon" }, parts: null }, { price: { state: "soon" }, parts: null }]);
    const r = await pricing().preview({ ...o, rule, terms: terms() });
    expect(r.map((x) => x.price)).toMatchObject([{ totalKzt: 33_900 }, { totalKzt: 34_900 }]);
    expect(r[0]!.parts).toMatchObject({ printKzt: 12_500, packagingKzt: 700, deliveryKzt: 2_200, digitalKzt: 1_750 });
    // за границей цены разбор всё равно виден
    expect((await pricing().preview({ ...o, rule: { ...rule, maxPriceKzt: 30_000 }, terms: terms() }))[0]).toMatchObject({ price: { state: "review", reason: "above_max" }, parts: { printKzt: 12_500 } });
    expect(await pricing().profitAt({ ...o, pages: pages(120), familyKzt: 33_900, terms: terms() })).toBe(14_886);
    expect(await pricing().profitAt({ ...o, pages: pages(120), familyKzt: 33_900 })).toBeNull();
  });
});

describe("«от N ₸»", () => {
  it("самая тонкая книга вида, запоминается до смены цены; закрыто — нет строки", async () => {
    const s = new MemoryPriceStore(newPrintMemory());
    const kept = new Map<PrintKind, number | null>();
    const p = createPricing({ store: s, cache: { get: (kind) => kept.get(kind), set: (kind, v) => void kept.set(kind, v) } });
    expect([await p.from("standard"), await p.from("full")]).toEqual([33_900, 42_900]);
    const last = (await s.rules("family", "KZ", "standard"))[0]!;
    const r = createRules(s, undefined, () => kept.clear());
    await s.addRule({ ...last, version: 2, mode: "closed", validFrom: new Date(1).toISOString(), at: new Date(1).toISOString() });
    expect(await p.from("standard")).toBe(33_900); // ещё помним
    expect(await r.publish({ rule: { ...last, mode: "closed" }, validFrom: new Date(), author: "Админ", after: 2 })).toMatchObject({ ok: true });
    expect(await p.from("standard")).toBeNull();
  });
});

describe("порты и флаг", () => {
  it("флаг выключен — портов нет, таблицы не читаются", async () => {
    vi.resetModules();
    vi.doMock("@/lib/print/on", () => ({ printPartnersOn: () => false }));
    const { printPricing } = await import("@/lib/print/price");
    const { printTariffs, printRules } = await import("@/lib/print/price/settings");
    expect([printPricing(), printTariffs(), printRules()]).toEqual([null, null, null]);
    vi.doUnmock("@/lib/print/on");
  });
});
