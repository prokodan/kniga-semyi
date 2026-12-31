// Ф1 (#2166): один контракт фото у глав на память и на Kysely (PGlite, все миграции): повтор загрузки, одно печатное фото на главу, предел,
// перестановка при дополнении книги, уборка снятых.
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { photoPaths } from "@/lib/photos/rules";
import type { BookPhotoStore, NewBookPhoto } from "@/lib/photos/store";
import { newPrintMemory } from "../print/memory";
import { MemoryBookPhotos } from "./memory";
import { SqlBookPhotos } from "./sql";

let pg: PGlite;
let db: Db;
beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
}, 60_000);
afterAll(async () => {
  await pg.close();
});

const kits: [string, () => { s: BookPhotoStore; family(): Promise<string> }][] = [
  ["память", () => ({ s: new MemoryBookPhotos(newPrintMemory()), family: async () => crypto.randomUUID() })],
  [
    "Kysely",
    () => ({
      s: new SqlBookPhotos(db),
      family: async () => (await db.insertInto("families").values({ id: crypto.randomUUID(), name: "Тест" }).returning("id").executeTakeFirstOrThrow()).id,
    }),
  ],
];

const sha = (n: number) => n.toString(16).padStart(64, "0");
let n = 0;
const photo = (family: string, o: Partial<NewBookPhoto> = {}): NewBookPhoto => {
  const id = crypto.randomUUID();
  const p = photoPaths(family, id);
  return { id, family_id: family, slot: "roots", screen_path: p.screen, print_path: p.print, width: 1600, height: 1200, bytes: 1000, sha256: sha(++n), ...o };
};
const max = { perSlot: 2 };

describe.each(kits)("фото у глав: %s", (_, make) => {
  let s: BookPhotoStore;
  let f: string;
  beforeEach(async () => {
    const k = make();
    s = k.s;
    f = await k.family();
  });
  const add = async (o: Partial<NewBookPhoto> = {}) => {
    const p = photo(f, o);
    await s.begin(p);
    const r = await s.activate(f, p.id, max);
    if (!r.ok) throw new Error(r.code);
    return r.photo;
  };

  it("пока файлы не записаны, фото в книге нет; потом — печатается в своей главе", async () => {
    const p = photo(f, { captions: { ko: "가족" }, caption: "Семья", caption_lang: "ru" });
    await s.begin(p);
    expect(await s.list(f)).toEqual([]);
    expect(await s.get(f, p.id)).toBeNull();
    expect(await s.activate(f, p.id, max)).toMatchObject({ ok: true, same: false, photo: { id: p.id, slot: "roots", in_print: true, removed_at: null, captions: { ko: "가족" } } });
    expect((await s.list(f)).map((x) => x.id)).toEqual([p.id]);
    expect(await s.activate(f, crypto.randomUUID(), max)).toEqual({ ok: false, code: "gone" });
  });

  it("тот же снимок дважды — одно фото, даже если обе загрузки шли сразу", async () => {
    const [a, b] = [photo(f, { sha256: sha(900_001) }), photo(f, { sha256: sha(900_001) })];
    await s.begin(a);
    await s.begin(b);
    const r = await Promise.all([s.activate(f, a.id, max), s.activate(f, b.id, max)]);
    expect(r.map((x) => x.ok && x.same).sort()).toEqual([false, true]);
    const list = await s.list(f);
    expect(list).toHaveLength(1);
    expect((await s.bySha(f, sha(900_001)))?.id).toBe(list[0]!.id);
  });

  it("второе фото главы не печатается, пока семья не выберет; третьему места нет", async () => {
    const a = await add();
    const b = await add();
    expect([a.in_print, b.in_print]).toEqual([true, false]);
    const c = photo(f);
    await s.begin(c);
    expect(await s.activate(f, c.id, max)).toEqual({ ok: false, code: "full" });
    // фото рассказа (Ф2) предел не занимает
    expect(await s.print(f, b.id)).toBe(true);
    expect((await s.list(f)).map((x) => [x.id, x.in_print])).toEqual([[a.id, false], [b.id, true]]);
    expect(await s.print(f, crypto.randomUUID())).toBe(false);
  });

  it("порядок фото — как добавляли, даже если добавили разом", async () => {
    const ids: string[] = [];
    for (let i = 0; i < 8; i++) ids.push((await add({ slot: ["roots", "childhood", "love", "work"][i % 4] })).id);
    expect((await s.list(f)).map((x) => x.id)).toEqual(ids);
  });

  it("сняли печатное — глава без фото, описание стёрто, другое само в печать не встаёт", async () => {
    const a = await add({ caption: "Свадьба", caption_lang: "ru" });
    const b = await add();
    expect(await s.remove(f, a.id)).toMatchObject({ id: a.id, caption: null, in_print: false });
    expect(await s.remove(f, a.id)).toBeNull();
    expect(await s.patch(f, a.id, { caption: "снова" })).toBeNull();
    expect((await s.list(f)).map((x) => [x.id, x.in_print])).toEqual([[b.id, false]]);
    // тот же снимок можно добавить снова
    expect((await add({ sha256: a.sha256 })).in_print).toBe(true);
  });

  it("уборка видит только снятые и давние; живое не удалить", async () => {
    const a = await add();
    await s.remove(f, a.id);
    const mine = async (d: Date) => (await s.removed(d, 1000)).filter((x) => x.family_id === f).map((x) => x.id);
    expect(await mine(new Date(Date.now() - 60_000))).toEqual([]);
    expect(await mine(new Date(Date.now() + 60_000))).toEqual([a.id]);
    const b = await add();
    await s.purge(f, a.id);
    await s.purge(f, b.id);
    expect(await mine(new Date(Date.now() + 60_000))).toEqual([]);
    expect((await s.list(f)).map((x) => x.id)).toEqual([b.id]);
  });

  it("место: фото рассказа встаёт в свободную главу, в занятой ждёт выбора; при дополнении книги печатное остаётся печатным", async () => {
    const story = await add({ slot: null });
    expect(story).toMatchObject({ slot: null, in_print: false });
    expect(await s.print(f, story.id)).toBe(false);
    expect(await s.place(f, story.id, "love", "fill")).toMatchObject({ slot: "love", in_print: true });
    const second = await add({ slot: null });
    expect(await s.place(f, second.id, "love", "fill")).toMatchObject({ slot: "love", in_print: false });
    const merged = await add({ slot: "childhood_youth" });
    expect(await s.place(f, merged.id, "childhood", "keep")).toMatchObject({ slot: "childhood", in_print: true });
    expect(await s.place(f, second.id, "war", "keep")).toMatchObject({ slot: "war", in_print: false });
    expect(await s.place(f, crypto.randomUUID(), "war", "keep")).toBeNull();
  });

  it("описание и переводы меняются, чужая книга фото не видит", async () => {
    const a = await add();
    expect(await s.patch(f, a.id, { caption: "На даче", caption_lang: "ru", captions: { ko: "별장에서" } })).toMatchObject({ caption: "На даче", captions: { ko: "별장에서" } });
    expect(await s.patch(f, a.id, { caption: null, caption_lang: null, captions: {} })).toMatchObject({ caption: null, captions: {} });
    const other = crypto.randomUUID();
    expect(await s.get(other, a.id)).toBeNull();
    expect(await s.remove(other, a.id)).toBeNull();
    expect(await s.print(other, a.id)).toBe(false);
  });
});
