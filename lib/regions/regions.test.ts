// А2г: реестр регионов и правила выбора — без базы.
import { describe, expect, it } from "vitest";
import { dataRegion } from "@/lib/hosting";
import {
  activeRegions,
  ADAPTER_ENV,
  DEFAULT_DATA_REGION,
  defaultRegionFor,
  defaultsMap,
  isRegionConfigured,
  kCount,
  missingRegionEnv,
  REGION_ID_RE,
  REGIONS,
  regionEnvName,
  regionEnvSource,
  regionInfo,
  resolveRegion,
} from "./index";
import { GATE_REGION_OPTIONS } from "@/lib/family-region";

const eu = regionInfo("eu")!;
const kz1 = regionInfo("kz1")!;

describe("реестр регионов", () => {
  it("eu — единственный активный и регион по умолчанию; kz1, ru1 — planned; id в формате миграции", () => {
    expect(DEFAULT_DATA_REGION).toBe("eu");
    expect(activeRegions().map((r) => r.id)).toEqual(["eu"]);
    expect(regionInfo("kz1")?.status).toBe("planned");
    expect(regionInfo("ru1")?.status).toBe("planned");
    for (const r of REGIONS) expect(r.id).toMatch(REGION_ID_RE);
    expect(new Set(REGIONS.map((r) => r.envPrefix)).size).toBe(REGIONS.length);
  });

  it("eu принимает все страны /start", () => {
    for (const o of GATE_REGION_OPTIONS) expect(eu.countries).toContain(o.id);
  });

  it("имена переменных: eu — сегодняшние, kz1 — с префиксом", () => {
    expect(regionEnvName(eu, "SUPABASE_URL")).toBe("NEXT_PUBLIC_SUPABASE_URL");
    expect(regionEnvName(eu, "S3_ENDPOINT")).toBe("S3_ENDPOINT");
    expect(regionEnvName(eu, "DATABASE_URL")).toBe("DATABASE_URL");
    expect(regionEnvName(kz1, "DATABASE_URL")).toBe("KZ1_DATABASE_URL");
    expect(regionEnvName(kz1, "S3_ENDPOINT")).toBe("KZ1_S3_ENDPOINT");
    expect(regionEnvName(kz1, "SUPABASE_URL")).toBe("KZ1_SUPABASE_URL");
  });

  it("окружение kz1 в плоском виде — имена адаптеров eu, без чужих переменных", () => {
    const src = { KZ1_SUPABASE_URL: "https://kz", KZ1_STORAGE_DRIVER: "s3", KZ1_S3_ENDPOINT: "https://s3.kz", S3_ENDPOINT: "https://eu", OTHER: "x" };
    expect(regionEnvSource(kz1, src)).toEqual({ NEXT_PUBLIC_SUPABASE_URL: "https://kz", STORAGE_DRIVER: "s3", S3_ENDPOINT: "https://s3.kz" });
    expect(regionEnvSource(eu, src)).toBe(src);
  });

  it("настроен ли регион — по обязательным переменным базы; ответ без значений", () => {
    expect(isRegionConfigured(kz1, {})).toBe(false);
    expect(missingRegionEnv(kz1, {})).toEqual(["KZ1_SUPABASE_URL", "KZ1_SUPABASE_SERVICE_ROLE_KEY"]);
    expect(isRegionConfigured(kz1, { KZ1_SUPABASE_URL: "u", KZ1_SUPABASE_SERVICE_ROLE_KEY: "k" })).toBe(true);
    expect(isRegionConfigured(eu, { NEXT_PUBLIC_SUPABASE_URL: "u", SUPABASE_SERVICE_ROLE_KEY: "k" })).toBe(true);
    expect(ADAPTER_ENV.database.required).toContain("SUPABASE_SERVICE_ROLE_KEY");
  });
});

describe("регион по умолчанию и регион семьи", () => {
  const seed = defaultsMap(["KZ", "RU", "KG", "UZ", "KR", "ZZ"].map((country) => ({ country, region_id: "eu" })));

  it("seed миграции: все страны → eu; без таблицы и без страны — eu", () => {
    for (const o of GATE_REGION_OPTIONS) expect(defaultRegionFor(o.id, seed)).toBe("eu");
    expect(defaultRegionFor(null, seed)).toBe("eu");
    expect(defaultRegionFor("KZ", defaultsMap(null))).toBe("eu");
  });

  it("страна вне таблицы — строка ZZ; регистр не важен", () => {
    const m = defaultsMap([{ country: "ZZ", region_id: "eu" }]);
    expect(defaultRegionFor("de", m)).toBe("eu");
  });

  it("planned / неизвестный регион в таблице новые семьи не получают — eu", () => {
    const m = defaultsMap([
      { country: "KZ", region_id: "kz1" },
      { country: "RU", region_id: "mars9" },
    ]);
    expect(defaultRegionFor("KZ", m)).toBe("eu");
    expect(defaultRegionFor("RU", m)).toBe("eu");
  });

  it("resolveRegion: записанный data_region главнее страны (даже planned — данные уже там); нет / чужой — по стране", () => {
    expect(resolveRegion({ region: "KZ", data_region: "eu" }, seed)).toBe("eu");
    expect(resolveRegion({ region: "KZ", data_region: "kz1" }, seed)).toBe("kz1");
    expect(resolveRegion({ region: "KZ" }, seed)).toBe("eu");
    expect(resolveRegion({ region: "KZ", data_region: "???" }, seed)).toBe("eu");
  });

  it("порог k: 1–2 → «<3», 0 и ≥ 3 — как есть", () => {
    expect(kCount(0)).toBe("0");
    expect(kCount(1)).toBe("<3");
    expect(kCount(2)).toBe("<3");
    expect(kCount(3)).toBe("3");
  });
});

describe("lib/hosting: dataRegion", () => {
  it("DATA_REGION → id; нет / мусор — eu", () => {
    expect(dataRegion({})).toBe("eu");
    expect(dataRegion({ DATA_REGION: "KZ1" })).toBe("kz1");
    expect(dataRegion({ DATA_REGION: "kz 1; drop" })).toBe("eu");
  });
});
