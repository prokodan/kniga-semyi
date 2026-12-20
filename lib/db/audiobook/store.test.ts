// А1 (#1519): один контрактный тест AudiobookStore на память и на Kysely (PGlite, все миграции): одна строка на дорожку и
// язык (гонка двух оплат), условный переход статуса, взятие сборки (одна сборка за раз, зависшая — перехват), главы jsonb.
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { randomUUID } from "node:crypto";
import { MemoryAudiobookStore, type AudiobookStore } from "@/lib/audiobook/store";
import type { Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { SqlAudiobookStore } from "./sql";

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

async function newFamily(): Promise<string> {
  const id = randomUUID();
  await pg.query("insert into families (id, name) values ($1, $2)", [id, "Тест"]);
  return id;
}

const stores: [string, () => AudiobookStore][] = [
  ["память", () => new MemoryAudiobookStore()],
  ["Kysely", () => new SqlAudiobookStore(db)],
];

describe.each(stores)("AudiobookStore (%s)", (_name, make) => {
  it("ensure: одна строка на (семья, дорожка, язык) — и при двух оплатах одновременно", async () => {
    const s = make();
    const fam = await newFamily();
    const [a, b] = await Promise.all([
      s.ensure({ family_id: fam, lang: "ru", track: "B", status: "queued", voice: "Gacrux", edition: "standard" }),
      s.ensure({ family_id: fam, lang: "ru", track: "B", status: "queued", voice: "Gacrux", edition: "standard" }),
    ]);
    expect(a.row.id).toBe(b.row.id);
    expect([a.created, b.created].filter(Boolean)).toHaveLength(1);
    const other = await s.ensure({ family_id: fam, lang: "ru", track: "A", status: "awaiting_confirm" });
    expect(other.row.id).not.toBe(a.row.id);
    expect(other.row).toMatchObject({ status: "awaiting_confirm", chapters: [], chapters_total: 0, redo_count: 0, voice: null, edition: null });
    expect((await s.list(fam)).map((r) => r.track).sort()).toEqual(["A", "B"]);
    expect(await s.find(fam, "A", "kk")).toBeNull();
  });

  it("update: условный переход статуса, главы jsonb, чужая семья не видит строку", async () => {
    const s = make();
    const fam = await newFamily();
    const { row } = await s.ensure({ family_id: fam, lang: "ko", track: "B", status: "queued" });
    expect(await s.update(fam, row.id, { status: "ready" }, ["awaiting_confirm"])).toBe(false);
    const chapters = [{ n: 1, id: "roots", blocks: ["roots"], items: 2, done: true, duration_sec: 61.5, m4a: "x/ch-01.m4a", mp3: "x/ch-01.mp3" }];
    expect(await s.update(fam, row.id, { status: "building", chapters, chapters_total: 1, chapters_done: 1 }, ["queued"])).toBe(true);
    const got = await s.get(fam, row.id);
    expect(got).toMatchObject({ status: "building", chapters_total: 1, chapters_done: 1 });
    expect(got!.chapters).toEqual(chapters);
    expect(await s.get(await newFamily(), row.id)).toBeNull();
  });

  it("Ф1 (#1620): версия и прежняя версия (live jsonb) — запись, чтение и сброс в null", async () => {
    const s = make();
    const fam = await newFamily();
    const { row } = await s.ensure({ family_id: fam, lang: "ru", track: "A", status: "ready" });
    expect(row).toMatchObject({ ver: 0, live: null });
    const live = { ver: 0, chapters: [{ n: 1, id: "roots", blocks: ["roots"], items: 1, done: true, duration_sec: 3, m4a: "x/ch-01.m4a", mp3: "x/ch-01.mp3" }], chapters_total: 1, chapters_done: 1, duration_sec: 3, ready_at: null, confirmed_at: null, edition: null, voice: null, redo_count: 0 };
    expect(await s.update(fam, row.id, { status: "awaiting_confirm", ver: 1, live }, ["ready"])).toBe(true);
    expect(await s.get(fam, row.id)).toMatchObject({ ver: 1, live });
    expect(await s.update(fam, row.id, { live: null })).toBe(true);
    expect((await s.get(fam, row.id))!.live).toBeNull();
  });

  it("claim: одна сборка за раз; зависшая (дольше staleMs) — перехват, попытки считаются", async () => {
    const s = make();
    const fam = await newFamily();
    const { row } = await s.ensure({ family_id: fam, lang: "ru", track: "B", status: "queued" });
    const first = await s.claim(fam, row.id, 60_000);
    expect(first).toMatchObject({ status: "building", attempts: 1 });
    expect(await s.claim(fam, row.id, 60_000)).toBeNull();
    const later = new Date(Date.now() + 10 * 60_000);
    expect(await s.claim(fam, row.id, 60_000, later)).toMatchObject({ status: "building", attempts: 2 });
    const wait = await s.ensure({ family_id: fam, lang: "ru", track: "A", status: "awaiting_confirm" });
    expect(await s.claim(fam, wait.row.id, 0)).toBeNull(); // A без подтверждения не собирается
  });

  it("scan (Х1, #1569): строки в статусах, не менявшиеся с момента, — старые первыми, не больше limit", async () => {
    const s = make();
    const fam = await newFamily();
    const q = await s.ensure({ family_id: fam, lang: "ru", track: "B", status: "queued" });
    const r = await s.ensure({ family_id: fam, lang: "kk", track: "B", status: "ready" });
    await s.ensure({ family_id: fam, lang: "ru", track: "A", status: "awaiting_confirm" });
    const future = new Date(Date.now() + 60_000);
    const got = (await s.scan(["queued", "ready"], future, 100)).filter((x) => x.family_id === fam);
    expect(got.map((x) => x.id).sort()).toEqual([q.row.id, r.row.id].sort());
    expect((await s.scan(["queued"], new Date(Date.now() - 60_000), 100)).some((x) => x.family_id === fam)).toBe(false);
    expect(await s.scan(["queued"], future, 0)).toEqual([]);
  });
});
