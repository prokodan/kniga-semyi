// П5 (docs/v3/PRINT.md §8): один контракт файлов для типографии на память и на Kysely (PGlite, все миграции).
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { json, type Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { DEFAULT_FILE_SPEC } from "@/lib/print/types";
import { newPrintMemory, type Row } from "../memory";
import { MemoryPrintOrders } from "../orders/memory";
import { SqlPrintOrders } from "../orders/sql";
import { MemoryPrintFiles } from "./memory";
import type { BuiltFile, FileAsk, PrintFileStore } from "./row";
import { SqlPrintFiles } from "./sql";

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
  s: PrintFileStore;
  family(): Promise<string>;
  /** Заказ печати с этим файлом; вернуть его номер */
  order(familyId: string, fileId: string): Promise<number>;
  quote(familyId: string, fileId: string, expires: Date): Promise<void>;
}

const FILE = { total: 20, bw: 18, color: 2, photo: 0 };
const newOrder = (familyId: string, id: string, orderId: string) => ({ source: "family" as const, orderId, familyId, country: "KZ", kind: "standard" as const, copies: 1, file: { id, pages: 20, bw: 18, color: 2, photo: 0 } });

const kits: [string, () => Kit][] = [
  [
    "память",
    () => {
      const m = newPrintMemory();
      const orders = new MemoryPrintOrders(m, async () => true);
      return {
        s: new MemoryPrintFiles(m),
        family: async () => crypto.randomUUID(),
        order: async (f, id) => Number((await orders.create(newOrder(f, id, crypto.randomUUID()))).order.number),
        async quote(f, id, expires) {
          m.print_quotes.push({ id: crypto.randomUUID(), family_id: f, file_id: id, expires_at: expires.toISOString() } as unknown as Row<"print_quotes">);
        },
      };
    },
  ],
  [
    "Kysely",
    () => ({
      s: new SqlPrintFiles(db),
      async family() {
        const id = crypto.randomUUID();
        await db.insertInto("families").values({ id, name: "Тест" }).execute();
        return id;
      },
      async order(f, id) {
        const paid = await db
          .insertInto("orders")
          .values({ family_id: f, status: "paid", amount_kzt: 33_900, price_version: "2026-12-05", provider: "demo", idempotency_key: `k-${crypto.randomUUID()}` })
          .returning("id")
          .executeTakeFirstOrThrow();
        return Number((await new SqlPrintOrders(db).create(newOrder(f, id, paid.id))).order.number);
      },
      async quote(f, id, expires) {
        const rule = await db.selectFrom("print_price_rules").select("id").where("scope", "=", "family").where("kind", "=", "standard").executeTakeFirstOrThrow();
        await db
          .insertInto("print_quotes")
          .values({ family_id: f, country: "KZ", kind: "standard", file_id: id, rule_id: rule.id, snapshot: json({}), first_kzt: 33_900, copy_kzt: 17_900, total_kzt: 33_900, expires_at: expires.toISOString() })
          .execute();
      },
    }),
  ],
];

const HASH = (c: string) => c.repeat(64);
const HOUR = 3_600_000;
const T0 = new Date("2026-12-31T06:00:00Z");
const at = (h: number) => new Date(T0.getTime() + h * HOUR);

describe.each(kits)("файлы для типографии: %s", (_, make) => {
  let k: Kit;
  let s: PrintFileStore;
  let fam: string;
  beforeEach(async () => {
    k = make();
    s = k.s;
    fam = await k.family();
  });
  const ask = (o: Partial<FileAsk> = {}): FileAsk => ({ familyId: fam, kind: "standard", lang: "ru+kk", bookHash: HASH("a"), spec: DEFAULT_FILE_SPEC, ...o });
  const built = (id: string, o: Partial<BuiltFile> = {}): BuiltFile => ({
    bookHash: HASH("a"), lang: "ru+kk", blockPath: `${fam}/print/${id}/block.pdf`, coverPath: `${fam}/print/${id}/cover.pdf`, pages: { ...FILE, blank: 2 }, photos: 3, photosSmall: 1, spineMm: 1.8, bytes: 900, sha256: HASH("f"), ...o,
  });
  const ready = async (o: Partial<FileAsk> = {}, now = T0) => {
    const { row } = await s.take(ask(o), now);
    await s.start(row.id);
    expect(await s.finish(row.id, built(row.id, { bookHash: o.bookHash ?? HASH("a") }), now)).toBe(true);
    return row.id;
  };

  it("два запроса сразу — одна сборка; готовый такой же файл второй раз не собирается", async () => {
    const [a, b] = await Promise.all([s.take(ask()), s.take(ask())]);
    expect(a.row.id).toBe(b.row.id);
    expect([a.created, b.created].filter(Boolean)).toHaveLength(1);
    expect((await s.start(a.row.id))?.attempts).toBe(1);
    expect((await s.start(a.row.id))?.attempts).toBe(2); // повтор после сбоя
    await s.finish(a.row.id, built(a.row.id));
    expect(await s.start(a.row.id)).toBeNull();
    const again = await s.take(ask());
    expect(again).toMatchObject({ created: false, row: { id: a.row.id, status: "ready", pages: { ...FILE, blank: 2 }, spineMm: 1.8, photosSmall: 1 } });
  });

  it("другая книга, другие требования, другой вид — новый файл; начатый в очереди собирается по новой книге", async () => {
    const id = await ready();
    const other = await s.take(ask({ bookHash: HASH("b") }), at(1));
    expect(other.created).toBe(true);
    const moved = await s.take(ask({ bookHash: HASH("c") }), at(2));
    expect(moved).toMatchObject({ created: false, row: { id: other.row.id, bookHash: HASH("c") } });
    await s.fail(other.row.id, "сборка не прошла");
    expect((await s.take(ask({ spec: { ...DEFAULT_FILE_SPEC, pageMultiple: 16 } }), at(3))).created).toBe(true);
    expect((await s.take(ask({ kind: "full" }), at(3))).created).toBe(true);
    expect((await s.list(fam, "standard")).map((f) => f.status)).toEqual(["queued", "failed", "ready"]);
    expect((await s.get(id))?.bookHash).toBe(HASH("a"));
  });

  it("подтвердить можно только готовый файл своей семьи; время первого подтверждения остаётся", async () => {
    const { row } = await s.take(ask());
    expect(await s.confirm(fam, row.id, "a1", T0)).toBe(false);
    await s.start(row.id);
    await s.finish(row.id, built(row.id));
    expect(await s.confirm(crypto.randomUUID(), row.id, "a1", T0)).toBe(false);
    expect(await s.confirm(fam, row.id, "a1", T0)).toBe(true);
    expect(await s.confirm(fam, row.id, "a2", at(5))).toBe(true);
    expect(Date.parse((await s.get(row.id))!.confirmedAt!)).toBe(T0.getTime());
  });

  it("прежний файл убираем, если он не нужен: заказ, расчёт цены и свежее подтверждение его держат", async () => {
    const plain = await ready({ bookHash: HASH("1") }, at(0));
    const ordered = await ready({ bookHash: HASH("2") }, at(1));
    const quoted = await ready({ bookHash: HASH("3") }, at(2));
    const fresh = await ready({ bookHash: HASH("4") }, at(3));
    const number = await k.order(fam, ordered);
    await k.quote(fam, quoted, at(24 * 7));
    await s.confirm(fam, fresh, "a1", at(90));
    const last = await ready({ bookHash: HASH("5") }, at(100));

    expect((await s.replace(last, at(100))).sort()).toEqual([`${fam}/print/${plain}/block.pdf`, `${fam}/print/${plain}/cover.pdf`]);
    expect(await s.get(plain)).toMatchObject({ status: "failed", blockPath: null, pages: FILE });
    expect((await s.list(fam, "standard")).map((f) => f.id)).toEqual([last, fresh, quoted, ordered]);
    // срок расчёта и сутки после подтверждения прошли; файл заказа остаётся навсегда
    expect(await s.replace(last, at(24 * 30))).toHaveLength(4);
    expect(await s.get(ordered)).toMatchObject({ status: "ready", blockPath: `${fam}/print/${ordered}/block.pdf` });
    expect(await s.inOrder(ordered)).toBe(number);
    expect(await s.inOrder(last)).toBeNull();
  });

  it("книгу удалили, пока файл собирался, — дописать нельзя", async () => {
    expect(await s.finish(crypto.randomUUID(), built("x"))).toBe(false);
    expect(await s.fail(crypto.randomUUID(), "x")).toBe(false);
    const { row } = await s.take(ask());
    await s.start(row.id);
    expect(await s.fail(row.id, "я".repeat(400))).toBe(true);
    expect(await s.finish(row.id, built(row.id))).toBe(false);
  });
});
