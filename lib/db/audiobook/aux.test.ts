// Х1 (#1570): контрактный тест замков и номера ссылки родных — память и Kysely (PGlite, все миграции).
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { MemoryAudiobookLocks, MemoryAudiobookShares, type AudiobookLocks, type AudiobookShares } from "@/lib/audiobook/aux";
import type { Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { SqlAudiobookLocks, SqlAudiobookShares } from "./aux";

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

const stores: [string, () => { locks: AudiobookLocks; shares: AudiobookShares }][] = [
  ["память", () => ({ locks: new MemoryAudiobookLocks(), shares: new MemoryAudiobookShares() })],
  ["Kysely", () => ({ locks: new SqlAudiobookLocks(db), shares: new SqlAudiobookShares(db) })],
];

let n = 0;

describe.each(stores)("замки и ссылки аудиокниги (%s)", (_name, make) => {
  it("замок: из десяти одновременных берёт один; истёк — снова можно; снятый — сразу", async () => {
    const { locks } = make();
    const key = `names:${++n}`;
    const t = new Date("2026-12-19T10:00:00Z");
    const got = await Promise.all(Array.from({ length: 10 }, () => locks.lock(key, 60_000, t)));
    expect(got.filter(Boolean)).toHaveLength(1);
    expect(await locks.lock(key, 60_000, new Date(t.getTime() + 30_000))).toBe(false);
    expect(await locks.lock(key, 60_000, new Date(t.getTime() + 61_000))).toBe(true);
    await locks.unlock(key);
    expect(await locks.lock(key, 60_000, new Date(t.getTime() + 62_000))).toBe(true);
  });

  it("ссылка родных: без строки 0, отзыв +1, семьи независимы", async () => {
    const { shares } = make();
    const a = `aaaaaaaa-aaaa-4aaa-8aaa-${String(++n).padStart(12, "0")}`;
    const b = `bbbbbbbb-bbbb-4bbb-8bbb-${String(n).padStart(12, "0")}`;
    expect(await shares.rev(a)).toBe(0);
    expect(await shares.bump(a)).toBe(1);
    expect(await shares.bump(a)).toBe(2);
    expect(await shares.rev(a)).toBe(2);
    expect(await shares.rev(b)).toBe(0);
  });
});
