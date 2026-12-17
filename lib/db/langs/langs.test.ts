// Л4d (#1310 #1311 #1312): хранилище «Языков» на Kysely над PGlite со всеми миграциями — награды (upsert, носитель),
// перенос учёта из app_settings (миграция 20261217120000), агрегаты пилота и сигналов (демо-семьи не считаются), демо-главы.
import { readFileSync } from "node:fs";
import path from "node:path";
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { Db } from "@/lib/db/sql/core";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { SqlLangsStore } from "./sql";
import { editedCount, paragraphCount, sessionSignal } from "./types";

vi.mock("server-only", () => ({}));

let pg: PGlite;
let db: Db;
let s: SqlLangsStore;

beforeAll(async () => {
  pg = await migratedPglite();
  ({ db } = pgliteDb(pg));
  s = new SqlLangsStore(db);
}, 60_000);
afterAll(async () => {
  await pg.close();
});

const H = (n: number) => n.toString(16).padStart(64, "0");
const day = (d: number) => new Date(Date.now() - d * 86_400_000).toISOString();

async function link(): Promise<string> {
  const r = await db
    .insertInto("review_links")
    .values({ token_hash: crypto.randomUUID().replace(/-/g, ""), pair: "ru-ko", reviewer_label: "Н.", items_set: "n2:asr:5", expires_at: day(-14), kind: "asr" })
    .returning("id")
    .executeTakeFirstOrThrow();
  return r.id;
}

async function family(o: { demo?: boolean; labs?: string[] } = {}) {
  const f = await db.insertInto("families").values({ name: "Семья", is_demo: o.demo ?? false, labs: o.labs ?? [] }).returning("id").executeTakeFirstOrThrow();
  const st = await db.insertInto("storytellers").values({ family_id: f.id, name: "Рассказчик" }).returning("id").executeTakeFirstOrThrow();
  return { id: f.id, st: st.id };
}

describe("LangsStore: награды", () => {
  it("upsert по ссылке: почта до награды, потом принятие и стирание почты; носитель — счётчики", async () => {
    const id = await link();
    expect(await s.reward(id)).toBeNull();
    await s.saveReward(id, { mail_h: H(1), mail_enc: "v1.x" });
    expect((await s.reward(id))?.accepted_at).toBeNull();
    await s.saveReward(id, { accepted_at: day(0), accepted_by: "danil", status: "sent", holder: H(1), counted: true, mail_h: null, mail_enc: null });
    const r = (await s.reward(id))!;
    expect(r).toMatchObject({ status: "sent", holder: H(1), counted: true, mail_h: null, mail_enc: null, accepted_by: "danil" });
    expect((await s.rewards([id, "мусор"])).map((x) => x.link_id)).toEqual([id]);
    await s.saveHolder({ holder: H(1), accepted: 1, since_full: 1 });
    await s.saveHolder({ holder: H(1), accepted: 2, since_full: 0 });
    expect(await s.holder(H(1))).toEqual({ holder: H(1), accepted: 2, since_full: 0 });
  });

  it("статус и HMAC — только из списка (ограничения схемы)", async () => {
    const id = await link();
    await expect(s.saveReward(id, { status: "lost" as never })).rejects.toThrow(/review_rewards/);
    await expect(s.saveReward(id, { holder: "почта@пример" })).rejects.toThrow(/review_rewards/);
  });

  it("миграция переносит l2e.reward.* из app_settings и стирает почту оттуда", async () => {
    const a = await link();
    const b = await link();
    const put = (key: string, v: unknown) => db.insertInto("app_settings").values({ key, value: JSON.stringify(JSON.stringify(v)) as never, updated_at: day(0) }).execute();
    await put(`l2e.reward.link.${a}`, { accepted_at: day(1), by: "pin", status: "cooldown", holder: H(7), counted: true });
    await put(`l2e.reward.mail.${b}`, { h: H(8), enc: "v1.enc" });
    await put(`l2e.reward.holder.${H(7)}`, { accepted: 3, sinceFull: 1 });
    await db.insertInto("app_settings").values({ key: `l2e.reward.mail.${a}`, value: JSON.stringify("") as never, updated_at: day(0) }).execute();
    const sqlText = readFileSync(path.join(process.cwd(), "supabase/migrations/20261217120000_l4d_review_rewards.sql"), "utf8");
    await pg.exec(sqlText);
    expect(await s.reward(a)).toMatchObject({ status: "cooldown", holder: H(7), counted: true, accepted_by: "pin" });
    expect(await s.reward(b)).toMatchObject({ accepted_at: null, mail_h: H(8), mail_enc: "v1.enc" });
    expect(await s.holder(H(7))).toEqual({ holder: H(7), accepted: 3, since_full: 1 });
    const left = await db.selectFrom("app_settings").select("key").where("key", "like", "l2e.reward.mail.%").execute();
    expect(left).toEqual([]);
  });
});

describe("LangsStore: пилот и сигналы", () => {
  it("пилот: только семьи с меткой, без демо, только готовые главы языка; наружу — счётчики", async () => {
    const p = await family({ labs: ["book_native_lang"] });
    const demo = await family({ demo: true, labs: ["book_native_lang"] });
    const other = await family();
    const ch = (f: { id: string; st: string }, lang: string, status = "ready", manual: unknown = [], block = "roots") =>
      db
        .insertInto("book_chapters")
        .values({ family_id: f.id, storyteller_id: f.st, block, lang, text: "А.\n\nБ.\n\nВ.\n\nГ.", source_hash: crypto.randomUUID(), status, manual: JSON.stringify(manual) as never })
        .execute();
    await ch(p, "ko", "ready", [{ paragraph: 1, text: "x" }, { paragraph: 1, text: "y" }, { paragraph: 3, text: "z" }]);
    await ch(p, "ko", "assembling", [], "childhood");
    await ch(p, "en");
    await ch(demo, "ko");
    await ch(other, "ko");
    const rows = await s.pilotChapters("ko", "book_native_lang");
    expect(rows).toEqual([{ family: p.id, paragraphs: 4, edited: 2 }]);
  });

  it("сигналы: язык семьи по последней сессии, демо-семьи не считаются", async () => {
    const f = await family();
    const d = await family({ demo: true });
    const sess = (x: { id: string; st: string }, state: unknown, at: string) =>
      db.insertInto("sessions").values({ family_id: x.id, storyteller_id: x.st, state: JSON.stringify(state) as never, started_at: at }).execute();
    await sess(f, {}, day(60));
    await sess(f, { phrase_lang: "ko", skipped_question_ids: ["roots-01"], answered_question_ids: ["roots-02", "roots-03"], name_checked: ["s1"] }, day(2));
    await sess(d, { phrase_lang: "ko", skipped_question_ids: ["roots-02"] }, day(1));
    await db.insertInto("voice_events").values([
      { family_id: f.id, kind: "library", outcome: "synth" },
      { family_id: f.id, kind: "live", outcome: "browser" },
      { family_id: d.id, kind: "live", outcome: "browser" },
    ]).execute();
    await db.insertInto("family_spellings").values([{ family_id: f.id, from_ru: "а", to_ru: "б" }, { family_id: d.id, from_ru: "в", to_ru: "г" }]).execute();
    const r = await s.signalRows(30);
    const mine = r.sessions.filter((x) => x.family === f.id);
    expect(mine).toEqual([{ family: f.id, lang: "ko", skipped: ["roots-01"], answered: ["roots-02", "roots-03"], reasks: 1 }]);
    expect(r.sessions.some((x) => x.family === d.id)).toBe(false);
    expect(r.familyLang.get(f.id)).toBe("ko");
    expect(r.events.filter((e) => e.family === f.id)).toHaveLength(2);
    expect(r.events.some((e) => e.family === d.id)).toBe(false);
    expect(r.spellings).toContain(f.id);
    expect(r.spellings).not.toContain(d.id);
  });

  it("демо-главы — только is_demo; isDemoFamily", async () => {
    const d = await family({ demo: true });
    const live = await family();
    for (const x of [d, live])
      await db.insertInto("book_chapters").values({ family_id: x.id, storyteller_id: x.st, block: "childhood", lang: "ru", source_hash: crypto.randomUUID(), status: "ready" }).execute();
    const rows = await s.demoChapters(50);
    expect(rows.some((r) => r.family_id === d.id && r.block === "childhood")).toBe(true);
    expect(rows.some((r) => r.family_id === live.id)).toBe(false);
    expect(await s.isDemoFamily(d.id)).toBe(true);
    expect(await s.isDemoFamily(live.id)).toBe(false);
    expect(await s.isDemoFamily("нет")).toBeNull();
  });
});

describe("чистые помощники", () => {
  it("абзацы, правки, состояние сессии", () => {
    expect(paragraphCount("А\n\nБ\n \nВ")).toBe(3);
    expect(paragraphCount(null)).toBe(0);
    expect(editedCount([{ paragraph: 0 }, { paragraph: 0 }, { paragraph: 9 }, { paragraph: -1 }, "x"], 3)).toBe(1);
    expect(sessionSignal("f", { phrase_lang: "en", skipped_question_ids: ["a-1", "Плохой id"] })).toEqual({ family: "f", lang: "en", skipped: ["a-1"], answered: [], reasks: 0 });
    expect(sessionSignal("f", null).lang).toBe("ru");
  });
});
