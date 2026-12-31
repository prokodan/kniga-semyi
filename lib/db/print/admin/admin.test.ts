// П3 (#2163): один контракт админки печати на память и на Kysely (PGlite, все миграции): партнёры, страны, состояния, журнал, «уточняем цену».
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { json, type Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import type { PrintAdminStore } from "@/lib/print/admin/store";
import type { PrintKind, PrintOrderStatus } from "@/lib/print/types";
import { newPrintMemory, type PrintMemory } from "../memory";
import { MemoryPrintOrders } from "../orders/memory";
import { SqlPrintOrders } from "../orders/sql";
import { MemoryPrintAdmin } from "./memory";
import { SqlPrintAdmin } from "./sql";

let pg: PGlite;
let db: Db;
beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
}, 60_000);
afterAll(async () => {
  await pg.close();
});

interface QuoteIn {
  family: string;
  kind?: PrintKind;
  status: "ok" | "review" | "used";
  at: string;
  expires?: string;
  total?: number | null;
}
interface Kit {
  s: PrintAdminStore;
  family(): Promise<string>;
  quote(q: QuoteIn): Promise<string>;
  /** Заказ у партнёра в этом состоянии */
  order(partnerId: string, status: Extract<PrintOrderStatus, "new" | "printing" | "cancelled">): Promise<string>;
  interest(country: string, family: string): Promise<void>;
  access(orderId: string): Promise<number>;
}

const steps = { new: [], printing: ["accept", "file_ok", "start_print"], cancelled: ["cancel"] } as const;
const kits: [string, () => Kit][] = [
  [
    "память",
    () => {
      const m: PrintMemory = newPrintMemory();
      const orders = new MemoryPrintOrders(m, async () => true);
      return {
        s: new MemoryPrintAdmin(m),
        family: async () => crypto.randomUUID(),
        async quote(q) {
          const id = crypto.randomUUID();
          m.print_quotes.push(quoteRow(id, q, m.print_price_rules[0]!.id) as (typeof m.print_quotes)[number]);
          return id;
        },
        order: (partnerId, status) => placed(orders, partnerId, status, { orderId: crypto.randomUUID(), familyId: crypto.randomUUID() }),
        async interest(country, family_id) {
          m.print_interest.push({ country, family_id, created_at: new Date().toISOString(), notified_at: null });
        },
        access: async (id) => m.print_access.filter((x) => x.print_order_id === id).length,
      };
    },
  ],
  [
    "Kysely",
    () => ({
      s: new SqlPrintAdmin(db),
      async family() {
        const id = crypto.randomUUID();
        await db.insertInto("families").values({ id, name: "Тест" }).execute();
        return id;
      },
      async quote(q) {
        const id = crypto.randomUUID();
        const rule = await db.selectFrom("print_price_rules").select("id").where("scope", "=", "family").limit(1).executeTakeFirstOrThrow();
        await db
          .insertInto("print_quotes")
          .values({ ...quoteRow(id, q, rule.id), snapshot: json({}) })
          .execute();
        return id;
      },
      order: async (partnerId, status) => placed(new SqlPrintOrders(db), partnerId, status, await paid()),
      async interest(country, family_id) {
        await db.insertInto("print_interest").values({ country, family_id }).execute();
      },
      access: async (id) => (await db.selectFrom("print_access").select("id").where("print_order_id", "=", id).execute()).length,
    }),
  ],
];

function quoteRow(id: string, q: QuoteIn, rule_id: string) {
  return {
    id,
    family_id: q.family,
    country: "KZ",
    zone: "main",
    kind: q.kind ?? "standard",
    copies: 1,
    file_id: null,
    status: q.status,
    review_reason: q.status === "review" ? "low_profit" : null,
    first_kzt: null,
    copy_kzt: null,
    total_kzt: q.total === undefined ? 33_900 : q.total,
    partner_id: null,
    tariff_id: null,
    rule_id,
    snapshot: {},
    expires_at: q.expires ?? "2099-01-01T00:00:00.000Z",
    created_at: q.at,
  };
}

/** Оплаченный заказ семьи: печать начинается, только пока деньги у нас. */
async function paid(): Promise<{ orderId: string; familyId: string }> {
  const familyId = crypto.randomUUID();
  await db.insertInto("families").values({ id: familyId, name: "Тест" }).execute();
  const values = { family_id: familyId, status: "paid", amount_kzt: 33_900, price_version: "2026-12-05", provider: "demo", idempotency_key: `k-${crypto.randomUUID()}` } as const;
  return { orderId: (await db.insertInto("orders").values(values).returning("id").executeTakeFirstOrThrow()).id, familyId };
}

async function placed(orders: MemoryPrintOrders | SqlPrintOrders, partnerId: string, status: keyof typeof steps, by: { orderId: string; familyId: string }): Promise<string> {
  const { order } = await orders.create({ source: "family", ...by, country: "KZ", kind: "standard", copies: 1, assign: { partnerId, tariffId: null, sum: 15_400, currency: "KZT", leadDays: 5 } });
  for (const move of steps[status]) {
    const r = await orders.move({ id: order.id, move, side: "us", key: crypto.randomUUID(), reason: "проверка" });
    if (!r.ok) throw new Error(`${move}: ${r.code}`);
  }
  return order.id;
}

const SPEC = { pageMultiple: 8, bleedMm: 3.5, trimWidthMm: 170, trimHeightMm: 240, sheetUm: 130, coverUm: 700, imageDpi: 250 };

describe.each(kits)("админка печати: %s", (_, make) => {
  let k: Kit;
  let s: PrintAdminStore;
  const partner = async (name = "Тестовая типография", currency = "KZT") => (await s.create({ id: crypto.randomUUID(), name, currency, by: "s-1" })).id;
  beforeEach(() => {
    k = make();
    s = k.s;
  });

  it("новый партнёр — черновик; второе нажатие той же формы не заводит второго", async () => {
    const id = crypto.randomUUID();
    expect(await s.create({ id, name: "Тестовая типография", currency: "KZT", by: "s-1" })).toEqual({ id, created: true });
    expect(await s.create({ id, name: "Другая", currency: "RUB", by: "s-1" })).toEqual({ id, created: false });
    const c = await s.card(id);
    expect(c?.partner).toMatchObject({ name: "Тестовая типография", status: "draft", currency: "KZT" });
    expect(c).toMatchObject({ countries: [], members: { manager: 0, staff: 0 }, invites: 0, openOrders: 0, hasTariffs: false });
    expect((await s.journal({ partnerId: id, limit: 10 })).map((l) => l.action)).toEqual(["partner_created"]);
  });

  it("карточка и требования к файлу сохраняются, чужого id нет", async () => {
    const id = await partner();
    expect(await s.save(id, { name: "Тестовая типография 2", currency: "RUB", spec: SPEC, fileNote: "  FOGRA39  " }, "s-1")).toBe(true);
    const p = (await s.card(id))!.partner;
    expect(p).toMatchObject({ name: "Тестовая типография 2", currency: "RUB", fileNote: "FOGRA39" });
    expect(p.spec).toEqual(SPEC);
    expect(await s.save(crypto.randomUUID(), { name: "x", currency: "KZT", spec: SPEC, fileNote: null }, "s-1")).toBe(false);
  });

  it("страна и вид: приоритет меняется, вторая страна рядом, каждая правка — в журнале", async () => {
    const id = await partner();
    await s.setCountry(id, { country: "KZ", kind: "standard", priority: 10, active: true }, "s-1");
    await s.setCountry(id, { country: "KG", kind: "standard", priority: 20, active: true }, "s-1");
    await s.setCountry(id, { country: "KZ", kind: "standard", priority: 5, active: false }, "s-1");
    expect((await s.card(id))!.countries).toEqual([
      { country: "KG", kind: "standard", priority: 20, active: true },
      { country: "KZ", kind: "standard", priority: 5, active: false },
    ]);
    expect((await s.journal({ partnerId: id, limit: 10 })).map((l) => l.ref)).toEqual(["KZ standard off", "KG standard 20", "KZ standard 10", null]);
    expect(await s.setCountry(crypto.randomUUID(), { country: "KZ", kind: "full", priority: 1, active: true }, "s-1")).toBe(false);
  });

  it("состояния: пауза с причиной, снять паузу стирает причину; закрыть с заказами в работе нельзя", async () => {
    const id = await partner();
    expect(await s.setStatus(id, "paused", "рано", "s-1")).toBe("not_allowed");
    expect(await s.setStatus(id, "active", null, "s-1")).toBe("ok");
    expect(await s.setStatus(id, "active", null, "s-1")).toBe("same");
    expect(await s.setStatus(id, "paused", "отпуск", "s-1")).toBe("ok");
    expect((await s.card(id))!.partner).toMatchObject({ status: "paused", pauseReason: "отпуск" });
    expect(await s.setStatus(id, "active", null, "s-1")).toBe("ok");
    expect((await s.card(id))!.partner.pauseReason).toBeNull();
    await k.order(id, "printing");
    expect((await s.card(id))!.openOrders).toBe(1);
    expect(await s.setStatus(id, "closed", null, "s-1")).toBe("open_orders");
    expect(await s.setStatus(crypto.randomUUID(), "active", null, "s-1")).toBe("not_found");
  });

  it("отменённый заказ закрыть партнёра не мешает", async () => {
    const id = await partner();
    await s.setStatus(id, "active", null, "s-1");
    await k.order(id, "cancelled");
    expect(await s.setStatus(id, "closed", null, "s-1")).toBe("ok");
  });

  it("«уточняем цену»: задача одна на семью и вид, новая цена её снимает", async () => {
    const [a, b] = [await k.family(), await k.family()];
    const old = await k.quote({ family: a, status: "review", at: "2026-12-30T08:00:00.000Z", total: null });
    const fresh = await k.quote({ family: a, status: "review", at: "2026-12-30T09:00:00.000Z" });
    const other = await k.quote({ family: b, status: "review", at: "2026-12-30T08:30:00.000Z", kind: "full" });
    const mine = async () => (await s.reviews(50)).map((t) => t.id).filter((id) => [old, fresh, other].includes(id));
    expect(await mine()).toEqual([other, fresh]);
    expect(await s.review(fresh)).toMatchObject({ familyId: a, reason: "low_profit", kind: "standard", copies: 1, fileId: null, totalKzt: 33_900 });
    await k.quote({ family: a, status: "ok", at: "2026-12-30T10:00:00.000Z" });
    expect(await mine()).toEqual([other]);
  });

  it("корзины: семьи с действующей ценой, без оплаченных и просроченных, семья — один раз", async () => {
    const now = new Date("2030-01-05T00:00:00.000Z");
    const [a, b, c] = [await k.family(), await k.family(), await k.family()];
    const before = await s.carts("KZ", "full", now);
    const soon = "2030-01-06T00:00:00.000Z";
    await k.quote({ family: a, kind: "full", status: "ok", at: "2030-01-01T00:00:00.000Z", expires: soon });
    await k.quote({ family: a, kind: "full", status: "ok", at: "2030-01-02T00:00:00.000Z", expires: soon });
    await k.quote({ family: b, kind: "full", status: "used", at: "2030-01-01T00:00:00.000Z", expires: soon });
    await k.quote({ family: c, kind: "full", status: "ok", at: "2029-12-01T00:00:00.000Z", expires: "2030-01-04T00:00:00.000Z" });
    expect((await s.carts("KZ", "full", now)) - before).toBe(1);
  });

  it("«Сообщить мне» — только число семей по странам", async () => {
    await k.interest("DE", await k.family());
    await k.interest("DE", await k.family());
    await k.interest("PL", await k.family());
    expect(await s.interest()).toEqual([
      { country: "DE", families: 2 },
      { country: "PL", families: 1 },
    ]);
  });

  it("файл заказа открыли — строка в журнале доступа", async () => {
    const order = await k.order(await partner(), "new");
    await s.logAccess({ orderId: order, actor: "s-1", what: "block" });
    expect(await k.access(order)).toBe(1);
  });
});
