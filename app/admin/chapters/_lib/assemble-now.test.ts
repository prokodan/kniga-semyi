import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { assembleFamilyNow, chapterKeys, FIRE_BATCH, resetPlan } from "./assemble-now";

const FAM = "d2b1c47f-e5af-40de-97ca-1fa3db27ccb2";
const ST = "5f2194db-a5f5-4d2e-b3fa-09d14f903b71";

/** Заглушка Supabase: таблица → строки; запоминает delete / update. */
function fakeDb(tables: Record<string, Record<string, unknown>[]>) {
  const writes: { table: string; op: string; ids: string[]; patch?: unknown }[] = [];
  const from = (table: string) => {
    let rows = [...(tables[table] ?? [])];
    let op: "select" | "delete" | "update" = "select";
    let patch: unknown;
    const q = {
      select: () => q,
      delete: () => ((op = "delete"), q),
      update: (p: unknown) => ((op = "update"), (patch = p), q),
      eq: (k: string, v: unknown) => ((rows = rows.filter((r) => r[k] === v)), q),
      is: (k: string, v: unknown) => ((rows = rows.filter((r) => (r[k] ?? null) === v)), q),
      not: (k: string) => ((rows = rows.filter((r) => r[k] != null)), q),
      in: (k: string, v: unknown[]) => {
        rows = rows.filter((r) => v.includes(r[k]));
        if (op !== "select") writes.push({ table, op, ids: rows.map((r) => String(r.id)), patch });
        return q;
      },
      maybeSingle: async () => ({ data: rows[0] ?? null, error: null }),
      then: (ok: (v: { data: unknown[]; error: null }) => unknown) => Promise.resolve({ data: rows, error: null }).then(ok),
    };
    return q;
  };
  return { db: { from } as never, writes };
}

const story = (block: string | null, extra: Record<string, unknown> = {}) => ({ family_id: FAM, storyteller_id: ST, block, status: "ready", parent_story_id: null, ...extra });

afterEach(() => vi.unstubAllEnvs());

describe("#464 / #497 «Собрать главы семьи сейчас»", () => {
  it("ключи глав — разделы с готовой историей, по карте жизни, без повторов и без «без раздела»", () => {
    const keys = chapterKeys([story("youth"), story("roots"), story("roots"), story(null), story("нет такого")]);
    expect(keys.map((k) => k.block)).toEqual(["roots", "youth"]);
    expect(keys[0]).toEqual({ familyId: FAM, storytellerId: ST, block: "roots" });
  });

  it("без галочки ничего не сбрасываем; «заново» — русским строкам обнуляем хэш, переводы удаляем", () => {
    const rows = [
      { id: "a", lang: "ru" as const },
      { id: "b", lang: "kk" as const },
      { id: "c", lang: "ru" as const },
    ];
    expect(resetPlan(rows, false)).toEqual({ rehash: [], remove: [] });
    expect(resetPlan(rows, true)).toEqual({ rehash: ["a", "c"], remove: ["b"] });
  });

  it("запускает все разделы тем же вызовом, что таймер (fireChapter), пачками; готовое не трогает", async () => {
    const { db, writes } = fakeDb({
      families: [{ id: FAM, name: "Книга семьи Ахметқызы", labs: [], book_langs: ["ru", "kk", "ko"] }],
      stories: [...["roots", "childhood", "youth", "work", "love", "hardship"].map((b) => story(b)), story("roots"), story("legacy", { status: "editing" }), story("legacy", { parent_story_id: "x" })],
      book_chapters: [{ id: "c1", family_id: FAM, lang: "ru" }],
    });
    const fired: string[] = [];
    let parallel = 0;
    let peak = 0;
    const fire = vi.fn(async (origin: string, secret: string, key: { block: string }) => {
      peak = Math.max(peak, ++parallel);
      await new Promise((r) => setTimeout(r, 5));
      parallel--;
      fired.push(`${origin}|${secret}|${key.block}`);
    });
    const res = await assembleFamilyNow(db, FAM, { origin: "https://stg.example", secret: "s3", fire });
    expect(res.ok).toBe(true);
    expect(res.fired).toBe(6);
    expect(fired.map((f) => f.split("|")[2]).sort()).toEqual(["childhood", "hardship", "love", "roots", "work", "youth"]);
    expect(fired.every((f) => f.startsWith("https://stg.example|s3|"))).toBe(true);
    expect(peak).toBeLessThanOrEqual(FIRE_BATCH);
    expect(writes).toEqual([]);
    expect(res.message).toContain("запущено разделов — 6");
    expect(res.message).toContain("ru, kk"); // языки главы — как у таймера
  });

  it("«заново»: сброс строк семьи перед запуском", async () => {
    const { db, writes } = fakeDb({
      families: [{ id: FAM, name: "Семья", labs: [], book_langs: ["ru", "kk"] }],
      stories: [story("roots")],
      book_chapters: [
        { id: "c1", family_id: FAM, lang: "ru" },
        { id: "c2", family_id: FAM, lang: "kk" },
        { id: "c3", family_id: "другая", lang: "ru" },
      ],
    });
    const res = await assembleFamilyNow(db, FAM, { origin: "o", secret: "s", force: true, fire: vi.fn(async () => {}) });
    expect(res.ok).toBe(true);
    expect(writes).toEqual([
      { table: "book_chapters", op: "delete", ids: ["c2"], patch: undefined },
      { table: "book_chapters", op: "update", ids: ["c1"], patch: { source_hash: "" } },
    ]);
  });

  it("флаг выключен у семьи (Production без labs) — ничего не запускаем и говорим почему; нет историй — тоже", async () => {
    const fire = vi.fn(async () => {});
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("FLAGS_ON", "v1"); // чат 2A: Production до 07.12 — флаги v2+ не по умолчанию
    const off = fakeDb({ families: [{ id: FAM, name: "Семья", labs: [], book_langs: ["ru"] }], stories: [story("roots")] });
    const r1 = await assembleFamilyNow(off.db, FAM, { origin: "o", secret: "s", fire });
    expect(r1.ok).toBe(false);
    expect(r1.message).toContain("флаг book_assembler выключен");
    const on = fakeDb({ families: [{ id: FAM, name: "Семья", labs: ["book_assembler"], book_langs: ["ru"] }], stories: [] });
    const r2 = await assembleFamilyNow(on.db, FAM, { origin: "o", secret: "s", fire });
    expect(r2.ok).toBe(false);
    expect(r2.message).toContain("нет готовых историй");
    expect(fire).not.toHaveBeenCalled();
    expect((await assembleFamilyNow(fakeDb({}).db, FAM, { origin: "o", secret: "s", fire })).message).toBe("Семья не найдена.");
  });
});
