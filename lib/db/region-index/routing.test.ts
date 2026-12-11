// А2г-2 (#980, #981): маршрутизация по региону на двух базах PGlite — «eu» (она же глобальная часть с индексами) и «kz1».
// kz1 в реестре пока planned: тест делает его active подменой реестра и подставляет PGlite вместо KZ1_DATABASE_URL
// (setRegionSqlForTests). Перенаправление глобального хоста — на моке next/navigation.redirect.
// Флаги в тестах включены все (FLAGS_ON не задан, не Production) — regions_v1 и repo_sql тоже.
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const redirects: string[] = [];
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    redirects.push(to);
    throw new Error(`REDIRECT ${to}`);
  },
}));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined }),
  headers: async () => new Headers(),
}));
// Т9: вход аккаунтов здесь не проверяется — флаг accounts_v1 «выключен» (ссылка = прежние права, без запросов аккаунта)
vi.mock("@/lib/auth/server", () => ({ currentAccount: async () => null, accountsOn: () => false, authService: () => ({ ok: false }) }));

// kz1 → active (только в этом файле): правило «planned → eu» иначе не пустит туда новые семьи
vi.mock("@/lib/regions/registry", async (orig) => {
  const a = await orig<typeof import("@/lib/regions/registry")>();
  const REGIONS = a.REGIONS.map((r) => (r.id === "kz1" ? { ...r, status: "active" as const } : r));
  return {
    ...a,
    REGIONS,
    regionInfo: (id: string) => REGIONS.find((r) => r.id === id) ?? null,
    activeRegions: () => REGIONS.filter((r) => r.status === "active"),
    isRegionId: (v: unknown) => typeof v === "string" && REGIONS.some((r) => r.id === v),
  };
});

import { requireFamily } from "@/app/api/_family/http";
import { familyForAction } from "@/lib/authz/server";
import { familyIdByToken, familyMatchesToken, getFamilyStore, reissueFamilyLink, type NewFamily } from "@/lib/db/access";
import { familyDbStore } from "@/lib/db/family";
import { RegionUnavailableError, getDbOrNullFor } from "@/lib/db";
import { interviewRepo } from "@/lib/db/interview";
import { familyRegion, outsideRegionScopeForTests, runInRegion } from "@/lib/db/region-scope";
import { setRegionSqlForTests, sqlFor, type Db } from "@/lib/db/sql";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { hashToken, systemToken } from "@/lib/db/token-core";
import { parseRegionHosts, regionRedirectUrl } from "@/lib/regions/hosts";
import { familyRegionUrl, loginRegionUrl, toFamilyRegion } from "@/lib/regions/redirect";
import {
  indexAccount,
  loginHmac,
  moveFamilyIndex,
  regionForFamily,
  regionForLogin,
  regionForToken,
  regionIndexStore,
  setRegionIndexForTests,
  tokenHmac,
  MemoryRegionIndex,
  SqlRegionIndex,
  type RegionIndexStore,
} from "./index";

const PEPPER = "test-pepper-0123456789abcdef-0123456789";
const AUTH_PEPPER = "auth-pepper-0123456789abcdef-012345678";
const ACCOUNT_KEY = "11".repeat(32);

let pgEu: PGlite;
let pgKz: PGlite;
let eu: Db;
let kz: Db;

const saved = { ...process.env };

beforeAll(async () => {
  [pgEu, pgKz] = await Promise.all([migratedPglite(), migratedPglite()]);
  eu = pgliteDb(pgEu).db;
  kz = pgliteDb(pgKz).db;
  // новые семьи из KZ → kz1 (в глобальной части и в копии региона)
  for (const pg of [pgEu, pgKz]) await pg.exec("update public.region_defaults set region_id = 'kz1' where country = 'KZ'");
}, 120_000);

afterAll(async () => {
  await Promise.all([pgEu.close(), pgKz.close()]);
});

beforeEach(() => {
  process.env.TOKEN_PEPPER = PEPPER;
  process.env.AUTH_PEPPER = AUTH_PEPPER;
  process.env.ACCOUNT_KEY = ACCOUNT_KEY;
  delete process.env.FLAGS_ON;
  delete process.env.DATA_REGION;
  delete process.env.REGION_HOSTS;
  setRegionSqlForTests("eu", eu);
  setRegionSqlForTests("kz1", kz);
  setRegionIndexForTests(null); // индекс — по окружению: область regionIndex → Kysely на «eu»
  redirects.length = 0;
});

afterEach(() => {
  setRegionSqlForTests("eu", null);
  setRegionSqlForTests("kz1", null);
  setRegionIndexForTests(null);
  for (const k of Object.keys(process.env)) if (!(k in saved)) delete process.env[k];
  Object.assign(process.env, saved);
});

const input = (region: string): NewFamily => ({
  name: "Семья Р.",
  gift_date: null,
  contact: null,
  storyteller: { name: "Рассказчик", name_ko: null, birth_year: 1950, birth_place: null },
  photo: null,
  region,
});

/** Новая семья через ручку-подобный вход: своя область, как отдельный запрос. */
const create = (country: string) => outsideRegionScopeForTests(() => getFamilyStore().createFamily(input(country)));

/** Один «запрос» по ссылке: область открывается входом, дальше селекторы — без явного региона. */
function request<T>(fn: () => Promise<T>): Promise<T> {
  return outsideRegionScopeForTests(fn);
}

async function count(pg: PGlite, sql: string, params: unknown[] = []): Promise<number> {
  const r = await pg.query<{ n: number }>(`select count(*)::int as n from ${sql}`, params);
  return r.rows[0]!.n;
}

// ---------------------------------------------------------------- порт индекса: память = Kysely

function indexContract(name: string, make: () => Promise<RegionIndexStore>) {
  describe(`RegionIndexStore: ${name}`, () => {
    const fam = () => crypto.randomUUID();
    const h = (n: number) => n.toString(16).padStart(64, "a");

    it("семья: запись «если нет», повтор не перезаписывает регион; нет строки — null", async () => {
      const s = await make();
      const id = fam();
      expect(await s.family(id)).toBeNull();
      await s.putFamily(id, "kz1");
      await s.putFamily(id, "eu");
      expect(await s.family(id)).toEqual({ region: "kz1", epoch: 0, state: "active" });
    });

    it("ссылки и аккаунты: только HMAC-SHA256, регион не перезаписывается; мусор — ошибка без значения", async () => {
      const s = await make();
      await s.putTokens([h(1), h(2), h(1)], "kz1");
      await s.putTokens([h(1)], "eu");
      expect(await s.token(h(1))).toBe("kz1");
      expect(await s.token(h(3))).toBeNull();
      await s.putAccount(h(4), "kz1");
      await s.putAccount(h(4), "eu");
      expect(await s.account(h(4))).toBe("kz1");
      await expect(s.putTokens(["открытый-токен"], "eu")).rejects.toThrow(/HMAC/);
      await expect(s.putAccount("user@example.com", "eu")).rejects.toThrow(/HMAC/);
      await expect(s.putFamily(fam(), "Mars 9")).rejects.toThrow(/региона/);
    });

    it("переезд: сравнение-и-замена по (регион, epoch); ссылки и аккаунты — туда же; повтор со старым epoch — false", async () => {
      const s = await make();
      const id = fam();
      await s.putFamily(id, "eu");
      await s.putTokens([h(11), h(12)], "eu");
      await s.putAccount(h(13), "eu");
      expect(await s.move({ familyId: id, from: "kz1", to: "eu", epoch: 0, tokenHmacs: [] })).toBe(false);
      expect(await s.move({ familyId: id, from: "eu", to: "kz1", epoch: 0, tokenHmacs: [h(11), h(12)], loginHmacs: [h(13)] })).toBe(true);
      expect(await s.family(id)).toEqual({ region: "kz1", epoch: 1, state: "active" });
      expect([await s.token(h(11)), await s.token(h(12)), await s.account(h(13))]).toEqual(["kz1", "kz1", "kz1"]);
      expect(await s.move({ familyId: id, from: "eu", to: "kz1", epoch: 0, tokenHmacs: [h(11)] })).toBe(false);
      expect((await s.family(id))?.epoch).toBe(1);
    });
  });
}

indexContract("память", async () => new MemoryRegionIndex());
indexContract("Kysely (PGlite eu)", async () => new SqlRegionIndex(eu));

// ---------------------------------------------------------------- создание и индекс

describe("создание семьи: строки — в регионе по region_defaults, индекс — в глобальной части (eu)", () => {
  it("KZ → kz1: семья только в базе kz1; family_index и token_index — в eu, только HMAC", async () => {
    const { family } = await create("KZ");
    expect(family.data_region).toBe("kz1");
    expect(await count(pgKz, "public.families where id = $1", [family.id])).toBe(1);
    expect(await count(pgEu, "public.families where id = $1", [family.id])).toBe(0);

    const fi = await pgEu.query<{ region: string; epoch: number }>("select region, epoch from public.family_index where family_id = $1", [family.id]);
    expect(fi.rows).toEqual([{ region: "kz1", epoch: 0 }]);
    const ti = await pgEu.query<{ token_hmac: string; region: string }>("select token_hmac, region from public.token_index");
    const mine = ti.rows.find((r) => r.token_hmac === hashToken(family.access_token, PEPPER));
    expect(mine?.region).toBe("kz1");
    // приватность №1: открытого токена в индексе нет; у индекса нет id семьи
    expect(ti.rows.some((r) => r.token_hmac === family.access_token)).toBe(false);
    expect(Object.keys(ti.rows[0]!)).toEqual(["token_hmac", "region"]);
    // индексы живут только в глобальной части
    expect(await count(pgKz, "public.family_index")).toBe(0);
    expect(await count(pgKz, "public.token_index")).toBe(0);
  });

  it("KG → eu: прежнее поведение, база eu", async () => {
    const { family } = await create("KG");
    expect(family.data_region).toBe("eu");
    expect(await count(pgEu, "public.families where id = $1", [family.id])).toBe(1);
    expect(await count(pgKz, "public.families where id = $1", [family.id])).toBe(0);
    expect(await regionForFamily(family.id)).toBe("eu");
  });

  it("перевыпуск ссылки: новая ссылка — в token_index региона семьи", async () => {
    const { family } = await create("KZ");
    const { token } = await request(async () => {
      await getFamilyStore().getFamilyById(family.id); // ставит регион запроса по family_index
      return reissueFamilyLink(family.id);
    });
    expect(await regionForToken(token)).toBe("kz1");
  });
});

// ---------------------------------------------------------------- ручки по ссылке

describe("ручки семьи: регион по ссылке → все селекторы дальше идут в базу региона", () => {
  it("requireFamily(ссылка kz1) → familyRegion() = kz1, селекторы читают kz1; ссылка eu — eu", async () => {
    const kzFam = (await create("KZ")).family;
    const euFam = (await create("KG")).family;

    const kzSeen = await request(async () => {
      const view = await requireFamily(kzFam.access_token, "read");
      return { id: view.family.id, region: familyRegion(), byId: await familyDbStore()!.getFamilyById(kzFam.id), repo: interviewRepo() !== null };
    });
    expect(kzSeen).toMatchObject({ id: kzFam.id, region: "kz1", repo: true });
    expect(kzSeen.byId?.family.id).toBe(kzFam.id);

    const euSeen = await request(async () => {
      const view = await requireFamily(euFam.access_token, "read");
      return { id: view.family.id, region: familyRegion(), kzVisible: await familyDbStore()!.getFamilyById(kzFam.id) };
    });
    expect(euSeen).toMatchObject({ id: euFam.id, region: "eu", kzVisible: null });
  });

  it("server action (familyForAction) и лёгкие входы по ссылке ставят тот же регион", async () => {
    const { family } = await create("KZ");
    expect(await request(async () => ((await familyForAction(family.access_token, "edit"))?.family.id ?? null) + "|" + familyRegion())).toBe(
      `${family.id}|kz1`,
    );
    expect(await request(async () => (await familyIdByToken(family.access_token)) + "|" + familyRegion())).toBe(`${family.id}|kz1`);
  });

  it("служебный токен (kick) — регион по family_index", async () => {
    const { family } = await create("KZ");
    process.env.CRON_SECRET = "cron-secret-0123456789";
    const ok = await request(async () => [await familyMatchesToken(family.id, systemToken("cron-secret-0123456789", family.id)), familyRegion()]);
    expect(ok).toEqual([true, "kz1"]);
  });

  it("два запроса одновременно — области не смешиваются", async () => {
    const a = (await create("KZ")).family;
    const b = (await create("KG")).family;
    const run = (token: string, delay: number) =>
      request(async () => {
        await requireFamily(token, "read");
        await new Promise((r) => setTimeout(r, delay));
        const seen = familyRegion();
        await new Promise((r) => setTimeout(r, delay));
        return [seen, familyRegion()];
      });
    const [ra, rb] = await Promise.all([run(a.access_token, 15), run(b.access_token, 5)]);
    expect(ra).toEqual(["kz1", "kz1"]);
    expect(rb).toEqual(["eu", "eu"]);
  });

  it("ссылки нет в индексе (семья до индекса) — eu, как раньше", async () => {
    const { family } = await create("KG");
    await pgEu.exec("delete from public.token_index");
    setRegionIndexForTests(null); // сброс кэша поиска
    const seen = await request(async () => [(await requireFamily(family.access_token, "read")).family.id, familyRegion()]);
    expect(seen).toEqual([family.id, "eu"]);
  });

  it("флаг regions_v1 выключен: индекс не пишется и не читается, всё в eu", async () => {
    process.env.FLAGS_ON = "repo_sql"; // Kysely (PGlite) — да, маршрутизация — нет
    const before = await count(pgEu, "public.family_index");
    const { family } = await create("KZ");
    expect(family.data_region).toBe("eu"); // без маршрутизации строки физически в eu — и data_region eu, не kz1 из region_defaults
    expect(await count(pgEu, "public.families where id = $1", [family.id])).toBe(1);
    expect(await count(pgEu, "public.family_index")).toBe(before);
    expect(await regionForToken(family.access_token)).toBeNull();
    expect(await request(async () => [(await requireFamily(family.access_token, "read")).family.id, familyRegion()])).toEqual([family.id, "eu"]);
  });
});

// ---------------------------------------------------------------- выбор базы

describe("sqlFor(area, region) и getDbOrNullFor", () => {
  it("eu / без региона — прежний выбор; kz1 — база региона; регион без окружения — явная ошибка", () => {
    expect(sqlFor("family")).toBe(eu);
    expect(sqlFor("family", "eu")).toBe(eu);
    expect(sqlFor("family", "kz1")).toBe(kz);
    setRegionSqlForTests("kz1", null);
    expect(() => sqlFor("family", "kz1")).toThrow(RegionUnavailableError); // KZ1_* не заданы
    expect(() => getDbOrNullFor("kz1")).toThrow(RegionUnavailableError);
    expect(() => sqlFor("family", "ru1")).toThrow(/planned/);
  });

  it("флаг выключен — любой регион идёт в eu", () => {
    process.env.FLAGS_ON = "repo_sql";
    expect(sqlFor("family", "kz1")).toBe(eu);
    expect(runInRegion("kz1", () => familyRegion())).toBe("kz1"); // область помнит регион, но база — eu (routedRegion)
  });
});

// ---------------------------------------------------------------- перенос

describe("переезд семьи обновляет индекс", () => {
  it("eu → kz1: family_index (epoch + 1) и все ссылки семьи; поиск видит новый регион сразу", async () => {
    const { family } = await create("KG");
    const h = tokenHmac(family.access_token)!;
    expect(await regionForToken(family.access_token)).toBe("eu");
    const rows = await pgEu.query<{ token_hash: string }>("select token_hash from public.family_tokens where family_id = $1", [family.id]);
    const moved = await moveFamilyIndex({ familyId: family.id, from: "eu", to: "kz1", epoch: 0, tokenHmacs: rows.rows.map((r) => r.token_hash) });
    expect(moved).toBe(true);
    expect(rows.rows.map((r) => r.token_hash)).toContain(h);
    expect(await regionForToken(family.access_token)).toBe("kz1");
    expect(await regionForFamily(family.id)).toBe("kz1");
    expect(await moveFamilyIndex({ familyId: family.id, from: "eu", to: "kz1", epoch: 0, tokenHmacs: [h] })).toBe(false);
  });
});

// ---------------------------------------------------------------- перенаправление глобального хоста

describe("глобальный хост: 307 на хост региона (REGION_HOSTS), мок redirect", () => {
  it("ссылка семьи kz1 на eu-хосте → https://kz…/f/<token>; семья eu — без перенаправления", async () => {
    process.env.REGION_HOSTS = "kz1=https://kz.example.test/ignored?x=1, eu=https://eu.example.test";
    const kzFam = (await create("KZ")).family;
    const euFam = (await create("KG")).family;
    await expect(toFamilyRegion(kzFam.access_token, `/f/${kzFam.access_token}`)).rejects.toThrow(/REDIRECT/);
    expect(redirects).toEqual([`https://kz.example.test/f/${kzFam.access_token}`]);
    await toFamilyRegion(euFam.access_token, `/f/${euFam.access_token}`);
    expect(redirects).toHaveLength(1);
  });

  it("на хосте самого региона (DATA_REGION=kz1) и без REGION_HOSTS — не перенаправляет", async () => {
    const kzFam = (await create("KZ")).family;
    expect(await familyRegionUrl(kzFam.access_token, "/f/x")).toBeNull(); // REGION_HOSTS не задан
    process.env.REGION_HOSTS = "kz1=https://kz.example.test";
    process.env.DATA_REGION = "kz1";
    expect(await familyRegionUrl(kzFam.access_token, "/f/x")).toBeNull();
  });

  it("вход: аккаунт kz1 → адрес входа там, без почты в адресе; в индексе — только HMAC почты", async () => {
    process.env.REGION_HOSTS = "kz1=https://kz.example.test";
    const email = "Owner@Example.com";
    expect(await indexAccount(email, "kz1")).toBe(true);
    expect(await regionForLogin("owner@example.com")).toBe("kz1");
    const url = await loginRegionUrl(email);
    expect(url).toBe("https://kz.example.test/login");
    expect(url).not.toMatch(/example\.com|owner/i);
    const rows = await pgEu.query<{ login_hmac: string }>("select login_hmac from public.account_index");
    expect(rows.rows.map((r) => r.login_hmac)).toContain(loginHmac(email));
    expect(rows.rows.some((r) => r.login_hmac.includes("@"))).toBe(false);
    expect(await loginRegionUrl("stranger@example.com")).toBeNull(); // нет в индексе — входим здесь
  });
});

describe("REGION_HOSTS и правило перенаправления — без базы", () => {
  it("только https-origin известных регионов; http — только localhost; мусор пропускается", () => {
    const m = parseRegionHosts("kz1=https://kz.example.test/path, ru1=http://ru.example.test, eu=http://localhost:3001, mars9=https://x.test, =https://y.test, kz1x");
    expect([...m.entries()]).toEqual([
      ["kz1", "https://kz.example.test"],
      ["eu", "http://localhost:3001"],
    ]);
    expect(parseRegionHosts(undefined).size).toBe(0);
    expect(parseRegionHosts("kz1=https://user:pw@kz.example.test").size).toBe(0);
  });

  it("свой регион, нет хоста, нет региона, чужой путь — null", () => {
    const hosts = parseRegionHosts("kz1=https://kz.example.test");
    expect(regionRedirectUrl({ region: "kz1", current: "eu", hosts, path: "/f/abc" })).toBe("https://kz.example.test/f/abc");
    expect(regionRedirectUrl({ region: "kz1", current: "kz1", hosts, path: "/f/abc" })).toBeNull();
    expect(regionRedirectUrl({ region: "ru1", current: "eu", hosts, path: "/f/abc" })).toBeNull();
    expect(regionRedirectUrl({ region: null, current: "eu", hosts, path: "/f/abc" })).toBeNull();
    expect(regionRedirectUrl({ region: "kz1", current: "eu", hosts, path: "//evil.test/x" })).toBeNull();
    expect(regionRedirectUrl({ region: "kz1", current: "eu", hosts, path: "https://evil.test" })).toBeNull();
  });

  it("хранилище индекса по окружению — глобальная часть (eu)", () => {
    expect(regionIndexStore()).toBeInstanceOf(SqlRegionIndex);
  });
});
