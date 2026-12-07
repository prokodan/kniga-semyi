// 2B: демо в одном месте — демо прода «Пак» и «Хан», фикстура демо v1 и предохранитель seed-demo.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { DEMO_FAMILY_IDS } from "@/fixtures/demo/family";
import { PROTECTED_IDS } from "@/scripts/delete-families.plan";
import { PROD_DEMO, PROD_DEMO_IDS, SEEDED_DEMO_IDS, isProdDemo, isSeededDemo, notSeededDemoFilter, seedDemoBlocked } from ".";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

describe("lib/demo: списки", () => {
  it("демо прода — ровно «Пак» (приглашение) и «Хан» (киоск), полные id в нижнем регистре", () => {
    expect(PROD_DEMO.map((d) => [d.key, d.source])).toEqual([
      ["pak", "family"],
      ["han", "kiosk"],
    ]);
    for (const id of PROD_DEMO_IDS) expect(id).toMatch(UUID);
    expect(PROD_DEMO_IDS).toEqual(["c3dc4316-3e73-468e-9c3e-67eb84b27df8", "a95cf79f-8b1a-419a-86c9-de6a468b99e0"]);
  });

  it("подписи — без токенов (ссылки семьи только в /admin/families)", () => {
    for (const d of PROD_DEMO) expect(d.label).not.toMatch(/[0-9a-f]{32,}/);
  });

  it("фикстура демо v1 = fixtures/demo/family.ts и не пересекается с демо прода", () => {
    expect([...SEEDED_DEMO_IDS]).toEqual([...DEMO_FAMILY_IDS]);
    for (const id of SEEDED_DEMO_IDS) expect(isProdDemo(id)).toBe(false);
    for (const id of PROD_DEMO_IDS) expect(isSeededDemo(id)).toBe(false);
  });

  it("delete-families защищает ровно демо прода", () => {
    expect([...PROTECTED_IDS].sort()).toEqual([...PROD_DEMO_IDS].sort());
  });

  it("регистр id не важен", () => {
    expect(isProdDemo(PROD_DEMO_IDS[0]!.toUpperCase())).toBe(true);
    expect(isSeededDemo(SEEDED_DEMO_IDS[0]!.toUpperCase())).toBe(true);
  });

  it("фильтр скриптов отсеивает только фикстуру", () => {
    expect(notSeededDemoFilter()).toBe(`id=not.in.(${SEEDED_DEMO_IDS.join(",")})`);
    for (const id of PROD_DEMO_IDS) expect(notSeededDemoFilter()).not.toContain(id);
  });
});

describe("lib/demo: seedDemoBlocked — демо v1 не создаётся в проде", () => {
  const cloud = "https://abcdefghij.supabase.co";
  it("сайт прода — отказ всегда", () => {
    expect(seedDemoBlocked({ VERCEL_ENV: "production" })).toMatch(/в проде/);
    expect(seedDemoBlocked({ VERCEL_ENV: "production", SEED_DEMO_TARGET: "staging", NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321" })).toMatch(/в проде/);
  });
  it("превью (staging) — можно", () => {
    expect(seedDemoBlocked({ VERCEL_ENV: "preview", NEXT_PUBLIC_SUPABASE_URL: cloud })).toBeNull();
  });
  it("локальная база или без базы (CI e2e, npm run dev) — можно", () => {
    expect(seedDemoBlocked({ NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321" })).toBeNull();
    expect(seedDemoBlocked({ NEXT_PUBLIC_SUPABASE_URL: "http://localhost:54321/" })).toBeNull();
    expect(seedDemoBlocked({})).toBeNull();
  });
  it("облачная база из CLI — только с SEED_DEMO_TARGET=staging (ключи прода в .env.local → отказ)", () => {
    expect(seedDemoBlocked({ NEXT_PUBLIC_SUPABASE_URL: cloud })).toMatch(/SEED_DEMO_TARGET=staging/);
    expect(seedDemoBlocked({ NEXT_PUBLIC_SUPABASE_URL: cloud, SEED_DEMO_TARGET: "prod" })).toMatch(/SEED_DEMO_TARGET/);
    expect(seedDemoBlocked({ NEXT_PUBLIC_SUPABASE_URL: cloud, SEED_DEMO_TARGET: "staging" })).toBeNull();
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

describe("seed-demo: workflow только staging", () => {
  it("нет варианта prod, SEED_DEMO_TARGET=staging", () => {
    const yml = readFileSync(path.resolve(__dirname, "../../.github/workflows/seed-demo.yml"), "utf8");
    expect(yml).toMatch(/options: \[staging\]/);
    expect(yml).not.toMatch(/options: \[[^\]]*prod/);
    expect(yml).toMatch(/SEED_DEMO_TARGET: staging/);
  });
});
