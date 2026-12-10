// 2B: демо прода «Пак» и «Хан» (lib/demo). Фикстура и предохранитель seed-fixture — lib/fixture/fixture.test.ts (#1032).
import { describe, expect, it } from "vitest";
import { SEEDED_FIXTURE_IDS, isSeededFixture } from "@/lib/fixture";
import { PROTECTED_IDS } from "@/scripts/delete-families.plan";
import { PROD_DEMO, PROD_DEMO_IDS, isProdDemo } from ".";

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

  it("демо прода и фикстура не пересекаются", () => {
    for (const id of SEEDED_FIXTURE_IDS) expect(isProdDemo(id)).toBe(false);
    for (const id of PROD_DEMO_IDS) expect(isSeededFixture(id)).toBe(false);
  });

  it("delete-families защищает ровно демо прода", () => {
    expect([...PROTECTED_IDS].sort()).toEqual([...PROD_DEMO_IDS].sort());
  });

  it("регистр id не важен", () => {
    expect(isProdDemo(PROD_DEMO_IDS[0]!.toUpperCase())).toBe(true);
  });
});
