// С1 (country_gate_v1): страны, шаг до имён, отказ сервера, счётчик, сторож хранилища и сторож входов.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { SqlCountryGateStore, countryGateStore, MemoryCountryGateStore, type CountryGateStore } from "@/lib/db/country-gate";
import { getFamilyStore, type NewFamily } from "@/lib/db/access";
import type { Db } from "@/lib/db/sql";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { GATE_REGION_OPTIONS, REGION_OPTIONS, isFamilyRegion, parseRegion, regionFromCountry, regionOptions } from "@/lib/family-region";
import { connectionCountry, countryRefusal, countryStep, isClosedCountry, refusalStatus } from "./country-gate";
import { closedCountryTotals, countClosedCountry, gateDay } from "./country-gate-server";
import { defaultRegionFor, defaultsMap, regionInfo } from "./index";

afterEach(() => vi.unstubAllEnvs());

describe("список стран", () => {
  it("с флагом — ещё Турция, Украина, США, Германия и «Другая страна ЕС»; без флага — прежний", () => {
    expect(regionOptions(false)).toBe(REGION_OPTIONS);
    expect(REGION_OPTIONS.map((o) => o.id)).toEqual(["KZ", "RU", "KG", "UZ", "KR", "ZZ"]);
    expect(regionOptions(true).map((o) => o.id)).toEqual(["KZ", "RU", "KG", "UZ", "KR", "TR", "UA", "US", "DE", "EU", "ZZ"]);
    for (const id of ["TR", "UA", "US", "DE", "EU"]) {
      expect(isFamilyRegion(id)).toBe(false);
      expect(isFamilyRegion(id, true)).toBe(true);
      expect(parseRegion(id)).toBe("invalid");
      expect(parseRegion(id, true)).toBe(id);
    }
  });

  it("данные всех стран — в eu", () => {
    for (const o of GATE_REGION_OPTIONS) {
      expect(regionInfo("eu")!.countries).toContain(o.id);
      expect(defaultRegionFor(o.id, defaultsMap(null))).toBe("eu");
    }
  });

  it("подсказка по IP: страна ЕС не из списка — «Другая страна ЕС», прочие — «Другая страна»", () => {
    expect(regionFromCountry("FR", true)).toBe("EU");
    expect(regionFromCountry("PL", true)).toBe("EU");
    expect(regionFromCountry("DE", true)).toBe("DE");
    expect(regionFromCountry("GB", true)).toBe("ZZ");
    expect(regionFromCountry("FR")).toBe("ZZ"); // флаг выключен — как было
    expect(regionFromCountry(null, true)).toBe("KZ");
  });
});

describe("шаг страны", () => {
  it("нет ответа или чужой код — вопрос", () => {
    for (const answer of [null, undefined, "", "Нарния", "FR"]) expect(countryStep({ answer, sure: false, near: "RU" }).kind).toBe("ask");
  });
  it("ответ совпал или страна подключения неизвестна — сразу дальше", () => {
    expect(countryStep({ answer: "KZ", sure: false, near: "KZ" })).toEqual({ kind: "form", country: "KZ" });
    expect(countryStep({ answer: "kz", sure: false, near: null })).toEqual({ kind: "form", country: "KZ" });
  });
  it("расхождение — один вопрос, после «Да» верим ответу; российский IP не блокирует", () => {
    expect(countryStep({ answer: "KZ", sure: false, near: "RU" })).toEqual({ kind: "confirm", country: "KZ" });
    expect(countryStep({ answer: "KZ", sure: true, near: "RU" })).toEqual({ kind: "form", country: "KZ" });
  });
  it("Россия — закрыто, откуда бы ни подключались", () => {
    expect(countryStep({ answer: "RU", sure: false, near: "RU" })).toEqual({ kind: "closed", country: "RU" });
    expect(countryStep({ answer: "RU", sure: false, near: null }).kind).toBe("closed");
    expect(countryStep({ answer: "RU", sure: true, near: "KZ" }).kind).toBe("closed");
  });
  it("страна подключения: мусор и «неизвестно» — null", () => {
    for (const h of [null, undefined, "", "XX", "T1", "мусор"]) expect(connectionCountry(h)).toBeNull();
    expect(connectionCountry("ru")).toBe("RU");
    expect(connectionCountry("FR")).toBe("EU");
  });
  it("отказ сервера: нет страны — 400, Россия — 403, остальные — можно", () => {
    expect(countryRefusal(undefined)).toBe("country_required");
    expect(countryRefusal("Нарния")).toBe("country_required");
    expect(countryRefusal(" ru ")).toBe("country_closed");
    expect(refusalStatus("country_required")).toBe(400);
    expect(refusalStatus("country_closed")).toBe(403);
    for (const o of GATE_REGION_OPTIONS) expect(countryRefusal(o.id)).toBe(o.id === "RU" ? "country_closed" : null);
    expect(isClosedCountry(null)).toBe(false);
  });
});

describe("счётчик: страна и день", () => {
  let db: Db;
  let close: () => Promise<void> = async () => {};
  beforeAll(async () => {
    const pg = await migratedPglite();
    db = pgliteDb(pg).db;
    close = () => pg.close();
  }, 60_000);
  afterAll(() => close());

  const cases: [string, () => CountryGateStore][] = [
    ["память", () => new MemoryCountryGateStore()],
    ["SQL", () => new SqlCountryGateStore(db)],
  ];
  it.each(cases)("%s: складывает по дню, сумма с даты", async (_n, make) => {
    const s = make();
    await s.add("RU", "2026-11-01");
    await s.add("RU", "2026-12-22");
    await s.add("RU", "2026-12-22");
    expect(await s.totals("2026-12-01")).toEqual([{ country: "RU", shown: 2 }]);
    expect(await s.totals("2026-10-01")).toEqual([{ country: "RU", shown: 3 }]);
    expect(await s.totals("2027-01-01")).toEqual([]);
  });

  it("день — по Алматы; открытые страны и выключенный флаг не считаются", async () => {
    expect(gateDay(new Date("2026-12-22T19:30:00Z"))).toBe("2026-12-23");
    const mem = countryGateStore() as MemoryCountryGateStore;
    mem.rows.clear();
    const now = new Date("2026-12-22T10:00:00Z");
    await countClosedCountry("KZ", now);
    vi.stubEnv("FLAGS_ON", "none");
    await countClosedCountry("RU", now);
    vi.unstubAllEnvs();
    expect(mem.rows.size).toBe(0);
    await countClosedCountry("RU", now);
    expect([...mem.rows]).toEqual([["2026-12-22 RU", 1]]);
    expect(await closedCountryTotals(30, now)).toEqual([{ country: "RU", shown: 1 }]);
  });
});

describe("последний рубеж — хранилище семей", () => {
  const input = (region?: string): NewFamily => ({
    name: "Тест",
    gift_date: null,
    contact: null,
    storyteller: { name: "Рассказчик", name_ko: null, birth_year: null, birth_place: null },
    photo: null,
    ...(region ? { region } : {}),
  });
  it("RU — отказ, KZ — создаётся; флаг выключен — RU создаётся как раньше", async () => {
    vi.stubEnv("FLAGS_ON", "country_gate_v1");
    await expect(getFamilyStore().createFamily(input("RU"))).rejects.toMatchObject({ code: "forbidden" });
    await expect(getFamilyStore().createFamily(input("KZ"))).resolves.toBeTruthy();
    vi.stubEnv("FLAGS_ON", "none");
    await expect(getFamilyStore().createFamily(input("RU"))).resolves.toBeTruthy();
  });
});

describe("сторож входов", () => {
  // Новый вход, создающий книгу, обязан сначала проверить страну (countryRefusal). Появился — проверка и тест, потом строка сюда.
  const ENTRIES = ["app/api/families/route.ts", "app/api/kiosk/families/route.ts"];
  const STORES = ["app/api/kiosk/_lib/store.ts"]; // киоск в памяти: createElder → createFamily, зовёт ручка киоска

  const files = (dir: string): string[] =>
    readdirSync(dir).flatMap((n) => {
      const p = join(dir, n);
      return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(n) && !/\.test\.tsx?$/.test(n) ? [p] : [];
    });

  it("книгу создают только две ручки, и обе проверяют страну до разбора полей", () => {
    const root = process.cwd();
    const found = files(join(root, "app"))
      .filter((p) => /\.(createFamily|createElder)\(/.test(readFileSync(p, "utf8")))
      .map((p) => relative(root, p).split("\\").join("/"))
      .filter((p) => !STORES.includes(p))
      .sort();
    expect(found).toEqual(ENTRIES);
    for (const p of ENTRIES) {
      const src = readFileSync(join(root, p), "utf8");
      expect(src.indexOf("countryRefusal(get(")).toBeGreaterThan(0);
      expect(src.indexOf("countryRefusal(get(")).toBeLessThan(src.indexOf("Fields.parse("));
    }
  });
});
