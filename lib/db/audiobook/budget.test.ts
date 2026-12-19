// А2 (#1553): контрактный тест суток бюджета синтеза аудиокниг — память и Kysely (PGlite, все миграции): атомарная
// прибавка (вызовы одновременно не теряют расход), одна тревога в сутки, сутки независимы.
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { MemoryTtsBudgetStore, type TtsBudgetStore } from "@/lib/audiobook/budget";
import type { Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { SqlTtsBudgetStore } from "./budget";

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

const stores: [string, () => TtsBudgetStore][] = [
  ["память", () => new MemoryTtsBudgetStore()],
  ["Kysely", () => new SqlTtsBudgetStore(db)],
];

let n = 0;
const freshDay = () => `2026-12-${String(10 + n++).padStart(2, "0")}`;

describe.each(stores)("TtsBudgetStore (%s)", (_name, make) => {
  it("пустые сутки — нули; прибавка копится, параллельные вызовы не теряют расход", async () => {
    const s = make();
    const day = freshDay();
    expect(await s.get(day)).toEqual({ day, spent_usd: 0, calls: 0, chars: 0, alerted_at: null });
    await Promise.all(Array.from({ length: 5 }, () => s.add(day, 0.0135, 1000)));
    const d = await s.get(day);
    expect(d.calls).toBe(5);
    expect(d.chars).toBe(5000);
    expect(d.spent_usd).toBeCloseTo(0.0675, 4);
    // другие сутки — отдельно
    const other = freshDay();
    expect((await s.add(other, 1, 10)).spent_usd).toBe(1);
    expect((await s.get(day)).calls).toBe(5);
  });

  it("тревога — ровно одна за сутки, даже если двое отмечают одновременно", async () => {
    const s = make();
    const day = freshDay();
    await s.add(day, 13, 100);
    const at = new Date("2026-12-19T10:00:00Z");
    const res = await Promise.all([s.markAlerted(day, at), s.markAlerted(day, at)]);
    expect(res.filter(Boolean)).toHaveLength(1);
    expect((await s.get(day)).alerted_at).toBe(at.toISOString());
  });

  it("Х1 (#1570): reserve атомарен — параллельные сборки не займут больше лимита; settle досчитывает факт и вызов", async () => {
    const s = make();
    const day = freshDay();
    const res = await Promise.all(Array.from({ length: 10 }, () => s.reserve(day, 0.3, 1)));
    expect(res.filter(Boolean)).toHaveLength(3);
    expect((await s.get(day)).spent_usd).toBeCloseTo(0.9, 4);
    expect(await s.reserve(day, 2, 1)).toBe(false);
    const d = await s.settle(day, -0.1, 500);
    expect(d.spent_usd).toBeCloseTo(0.8, 4);
    expect(d.calls).toBe(1);
    expect((await s.settle(day, -5, 0)).spent_usd).toBe(0);
    const fresh = freshDay();
    expect(await s.reserve(fresh, 0.5, 0.4)).toBe(false);
    expect((await s.get(fresh)).spent_usd).toBe(0);
  });
});

