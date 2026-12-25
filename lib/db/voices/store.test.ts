// В2b (#1485): один контрактный тест VoiceStore на память и на Kysely (PGlite, все миграции). Главное — лимит голосов на
// книгу (упавшие не считаются, гонка двух записей не обходит лимит), ссылка (действующая / отозванная), взятие в работу.
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { randomUUID } from "node:crypto";
import { MemoryVoiceStore, type NewVoice, type VoiceStore } from "@/lib/voices/store";
import type { Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { SqlVoiceStore } from "./sql";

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

async function newFamily(): Promise<string> {
  const id = randomUUID();
  await pg.query("insert into families (id, name) values ($1, $2)", [id, "Тест"]);
  return id;
}

const voice = (familyId: string, o: Partial<NewVoice> = {}): NewVoice => ({
  family_id: familyId,
  link_id: null,
  lang: "ru",
  mime: "audio/webm",
  duration_sec: 60,
  consent_version: "fv-1",
  consent_at: new Date().toISOString(),
  owner_key_hash: hex(),
  ...o,
});

function contract(name: string, make: () => VoiceStore, family: () => Promise<string>) {
  describe(`VoiceStore: ${name}`, () => {
    let s: VoiceStore;
    let F: string;
    beforeEach(async () => {
      s = make();
      F = await family();
    });

    it("ссылка: действующая находится по хэшу, отозванная — нет; новая — последняя", async () => {
      const h1 = hex();
      const l1 = await s.insertLink(F, randomUUID(), h1);
      expect(await s.activeLink(F)).toMatchObject({ id: l1.id });
      expect(await s.linkByHash(h1)).toMatchObject({ id: l1.id, family_id: F });
      expect(await s.revokeLinks(F)).toBe(1);
      expect(await s.linkByHash(h1)).toBeNull();
      expect(await s.activeLink(F)).toBeNull();
      const l2 = await s.insertLink(F, randomUUID(), hex());
      expect(await s.activeLink(F)).toMatchObject({ id: l2.id });
    });

    it("лимит: не больше max голосов; упавший не считается; удаление освобождает место", async () => {
      const a = await s.insertWithin(voice(F), 2);
      const b = await s.insertWithin(voice(F), 2);
      expect(a && b).toBeTruthy();
      expect(await s.insertWithin(voice(F), 2)).toBeNull();
      await s.update(F, a!.id, { status: "failed", error: "сбой" });
      const c = await s.insertWithin(voice(F), 2);
      expect(c).toBeTruthy();
      expect(await s.delete(F, b!.id)).toBe(true);
      expect(await s.insertWithin(voice(F), 2)).toBeTruthy();
      expect((await s.list(F)).map((v) => v.status).sort()).toEqual(["failed", "uploaded", "uploaded"]);
    });

    it("гонка: пять записей сразу при лимите 3 — ровно 3", async () => {
      const res = await Promise.all(Array.from({ length: 5 }, () => s.insertWithin(voice(F), 3)));
      expect(res.filter(Boolean)).toHaveLength(3);
      expect(await s.list(F)).toHaveLength(3);
    });

    it("#816: запись с этим id уже есть у семьи — возвращаем её, даже когда мест нет; второй строки нет", async () => {
      const id = randomUUID();
      const a = await s.insertWithin({ ...voice(F), id }, 1);
      expect(a!.id).toBe(id);
      expect(await s.insertWithin({ ...voice(F), id }, 1)).toMatchObject({ id, created_at: a!.created_at });
      expect(await s.list(F)).toHaveLength(1);
    });

    it("чужая семья: get / delete / update не трогают", async () => {
      const G = await family();
      const v = await s.insertWithin(voice(F), 3);
      expect(await s.get(G, v!.id)).toBeNull();
      expect(await s.delete(G, v!.id)).toBe(false);
      await s.update(G, v!.id, { status: "ready" });
      expect((await s.get(F, v!.id))!.status).toBe("uploaded");
    });

    it("claim: uploaded → processing один раз; зависший processing берётся снова; ready — нет", async () => {
      const v = await s.insertWithin(voice(F), 3);
      expect(await s.claim(F, v!.id, 60_000)).toBe(true);
      expect(await s.claim(F, v!.id, 60_000)).toBe(false);
      expect(await s.claim(F, v!.id, 60_000, new Date(Date.now() + 120_000))).toBe(true);
      expect((await s.get(F, v!.id))!.attempts).toBe(2);
      await s.update(F, v!.id, { status: "ready", lang: "ko" });
      expect(await s.claim(F, v!.id, 0, new Date(Date.now() + 600_000))).toBe(false);
      expect(await s.get(F, v!.id)).toMatchObject({ status: "ready", lang: "ko", duration_sec: 60 });
    });
  });
}

contract("память", () => new MemoryVoiceStore(), async () => randomUUID());
contract("Kysely (PGlite)", () => new SqlVoiceStore(db), newFamily);

describe("миграция", () => {
  it("строки уходят каскадом с семьёй; согласие без времени не вставить", async () => {
    const F = await newFamily();
    const s = new SqlVoiceStore(db);
    await s.insertLink(F, randomUUID(), hex());
    await s.insertWithin(voice(F), 3);
    await expect(pg.query("insert into family_voices (family_id, mime, duration_sec, consent_version, owner_key_hash) values ($1, 'audio/webm', 10, 'fv-1', $2)", [F, hex()])).rejects.toThrow();
    await pg.query("delete from families where id = $1", [F]);
    expect((await pg.query("select count(*)::int as n from family_voices where family_id = $1", [F])).rows).toEqual([{ n: 0 }]);
    expect((await pg.query("select count(*)::int as n from voice_links where family_id = $1", [F])).rows).toEqual([{ n: 0 }]);
  });
});
