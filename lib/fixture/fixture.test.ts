// 2B / #1032: фикстура («Ким», «Ли») и предохранитель seed-fixture — облачная база только с SEED_FIXTURE_TARGET=staging
// (старое имя SEED_DEMO_TARGET читается, пока оно где-то стоит).
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { FIXTURE_FAMILY_IDS } from "@/fixtures/sample/family";
import { PROD_DEMO_IDS } from "@/lib/demo";
import { SEEDED_FIXTURE_IDS, isSeededFixture, notSeededFixtureFilter, seedFixtureBlocked, seedFixtureTarget } from ".";

describe("lib/fixture: списки", () => {
  it("фикстура = fixtures/sample/family.ts", () => {
    expect([...SEEDED_FIXTURE_IDS]).toEqual([...FIXTURE_FAMILY_IDS]);
  });

  it("регистр id не важен", () => {
    expect(isSeededFixture(SEEDED_FIXTURE_IDS[0]!.toUpperCase())).toBe(true);
  });

  it("фильтр скриптов отсеивает только фикстуру", () => {
    expect(notSeededFixtureFilter()).toBe(`id=not.in.(${SEEDED_FIXTURE_IDS.join(",")})`);
    for (const id of PROD_DEMO_IDS) expect(notSeededFixtureFilter()).not.toContain(id);
  });
});

describe("lib/fixture: seedFixtureBlocked — фикстура не создаётся в проде", () => {
  const cloud = "https://abcdefghij.supabase.co";
  it("сайт прода — отказ всегда (любым именем переменной)", () => {
    expect(seedFixtureBlocked({ VERCEL_ENV: "production" })).toMatch(/в проде/);
    expect(seedFixtureBlocked({ VERCEL_ENV: "production", SEED_FIXTURE_TARGET: "staging", NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321" })).toMatch(/в проде/);
    expect(seedFixtureBlocked({ VERCEL_ENV: "production", SEED_DEMO_TARGET: "staging", NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321" })).toMatch(/в проде/);
  });
  it("превью (staging) — можно", () => {
    expect(seedFixtureBlocked({ VERCEL_ENV: "preview", NEXT_PUBLIC_SUPABASE_URL: cloud })).toBeNull();
  });
  it("локальная база или без базы (CI e2e, npm run dev) — можно", () => {
    expect(seedFixtureBlocked({ NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321" })).toBeNull();
    expect(seedFixtureBlocked({ NEXT_PUBLIC_SUPABASE_URL: "http://localhost:54321/" })).toBeNull();
    expect(seedFixtureBlocked({})).toBeNull();
  });
  it("облачная база из CLI — только с SEED_FIXTURE_TARGET=staging (ключи прода в .env.local → отказ)", () => {
    expect(seedFixtureBlocked({ NEXT_PUBLIC_SUPABASE_URL: cloud })).toMatch(/SEED_FIXTURE_TARGET=staging/);
    expect(seedFixtureBlocked({ NEXT_PUBLIC_SUPABASE_URL: cloud, SEED_FIXTURE_TARGET: "prod" })).toMatch(/SEED_FIXTURE_TARGET/);
    expect(seedFixtureBlocked({ NEXT_PUBLIC_SUPABASE_URL: cloud, SEED_FIXTURE_TARGET: "staging" })).toBeNull();
  });
  it("#1032: старое имя SEED_DEMO_TARGET по-прежнему читается (обратная совместимость)", () => {
    expect(seedFixtureTarget({ SEED_DEMO_TARGET: " staging " })).toBe("staging");
    expect(seedFixtureBlocked({ NEXT_PUBLIC_SUPABASE_URL: cloud, SEED_DEMO_TARGET: "staging" })).toBeNull();
    expect(seedFixtureBlocked({ NEXT_PUBLIC_SUPABASE_URL: cloud, SEED_DEMO_TARGET: "prod" })).toMatch(/SEED_FIXTURE_TARGET/);
  });
  it("#1032: обе переменные — решает новая (даже если старая разрешает); пустая новая — смотрим старую", () => {
    expect(seedFixtureBlocked({ NEXT_PUBLIC_SUPABASE_URL: cloud, SEED_FIXTURE_TARGET: "prod", SEED_DEMO_TARGET: "staging" })).toMatch(/SEED_FIXTURE_TARGET/);
    expect(seedFixtureBlocked({ NEXT_PUBLIC_SUPABASE_URL: cloud, SEED_FIXTURE_TARGET: "staging", SEED_DEMO_TARGET: "prod" })).toBeNull();
    expect(seedFixtureBlocked({ NEXT_PUBLIC_SUPABASE_URL: cloud, SEED_FIXTURE_TARGET: "  ", SEED_DEMO_TARGET: "staging" })).toBeNull();
  });
});

describe("служебные скрипты не отсеивают демо по is_demo (иначе демо v2+ выпали бы из починок)", () => {
  const root = path.resolve(__dirname, "../..");
  for (const f of [
    "scripts/repair-chapters.ts",
    "scripts/entities-backfill.ts",
    "scripts/entity-aliases-backfill.ts",
    "scripts/spellings-backfill.ts",
    "scripts/entities-cleanup.ts",
    "scripts/diag-family.mjs",
  ]) {
    it(f, () => {
      const src = readFileSync(path.join(root, f), "utf8");
      expect(src).not.toContain("is_demo=eq.false");
    });
  }
});

describe("seed-fixture: workflow только staging", () => {
  const yml = readFileSync(path.resolve(__dirname, "../../.github/workflows/seed-fixture.yml"), "utf8");
  it("нет варианта prod, SEED_FIXTURE_TARGET=staging", () => {
    expect(yml).toMatch(/options: \[staging\]/);
    expect(yml).not.toMatch(/options: \[[^\]]*prod/);
    expect(yml).toMatch(/SEED_FIXTURE_TARGET: staging/);
  });
  it("старого workflow seed-demo.yml нет, ссылки бота ведут на seed-fixture", () => {
    expect(() => readFileSync(path.resolve(__dirname, "../../.github/workflows/seed-demo.yml"), "utf8")).toThrow();
    const bot = readFileSync(path.resolve(__dirname, "../bot/texts.ts"), "utf8");
    expect(bot).toContain('"seed-fixture"');
    expect(bot).not.toContain('"seed-demo"');
  });
});
