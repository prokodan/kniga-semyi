// А2г: точки выбора адаптера по региону данных (getDbFor / objectStoreFor / jobStoreFor) — рубильник regions_v1.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({})); // в тестах нет сборки Next с условием react-server
import { getDb, getDbFor, RegionUnavailableError, routedRegion } from "./index";
import { objectStore, objectStoreFor } from "./storage/server";

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://127.0.0.1:54321");
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test-service-key");
  vi.stubEnv("STORAGE_DRIVER", "");
});
afterEach(() => vi.unstubAllEnvs());

describe("regions_v1 выключен (Production)", () => {
  beforeEach(() => vi.stubEnv("FLAGS_ON", "none"));

  it("любой data_region → eu: тот же клиент и то же хранилище, что раньше", () => {
    expect(routedRegion("kz1")).toBe("eu");
    expect(getDbFor("kz1")).toBe(getDb());
    expect(getDbFor(null)).toBe(getDb());
    expect(objectStoreFor("kz1").constructor).toBe(objectStore().constructor);
  });
});

describe("regions_v1 включён", () => {
  beforeEach(() => vi.stubEnv("FLAGS_ON", "regions_v1"));

  it("eu → прежний клиент", () => {
    expect(getDbFor("eu")).toBe(getDb());
  });

  it("planned-регион (kz1) и неизвестный — явная ошибка, не чтение базы eu", () => {
    expect(() => getDbFor("kz1")).toThrow(RegionUnavailableError);
    expect(() => getDbFor("mars9")).toThrow(/mars9/);
    expect(() => objectStoreFor("kz1")).toThrow(RegionUnavailableError);
  });
});
