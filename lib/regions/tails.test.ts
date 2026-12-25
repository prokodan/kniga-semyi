// А2ж: хвосты регионов по решениям Данила 11.12 (#1067–#1071) на двух базах PGlite — «eu» (она же глобальная часть с
// индексами и база входа выкладки) и «kz1». kz1 сделан active подменой реестра, вместо KZ1_DATABASE_URL — PGlite
// (setRegionSqlForTests). Перенаправления — на моке next/navigation.redirect, cookie — на моке next/headers.
// Флаги в тестах включены все (FLAGS_ON не задан, не Production) — regions_v1, accounts_v1, jobs_v2, repo_sql тоже.
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const redirects: string[] = [];
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    redirects.push(to);
    throw new Error(`REDIRECT ${to}`);
  },
  notFound: () => {
    throw new Error("NOT_FOUND");
  },
}));

const jar = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (n: string) => (jar.has(n) ? { name: n, value: jar.get(n)! } : undefined),
    set: (n: string, v: string, o?: { maxAge?: number }) => {
      if (o?.maxAge === 0 || v === "") jar.delete(n);
      else jar.set(n, v);
    },
    delete: (n: string) => jar.delete(n),
  }),
  headers: async () => new Headers({ "x-forwarded-for": "10.0.0.7", "user-agent": "Mozilla/5.0 (iPhone)" }),
}));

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

import { POST as codePOST } from "@/app/api/auth/code/route";
import { POST as handoffPOST } from "@/app/api/auth/handoff/route";
import { POST as verifyPOST } from "@/app/api/auth/verify/route";
import { POST as assemblePOST } from "@/app/api/cron/assemble/route";
import { POST as familiesPOST } from "@/app/api/families/route";
import { POST as processPOST } from "@/app/api/stories/[id]/process/route";
import { parseAuthEnv } from "@/lib/auth/config";
import { emailHmac } from "@/lib/auth/core";
import { emailAad, encryptField } from "@/lib/auth/crypto";
import { openHandoff, sealHandoff } from "@/lib/auth/handoff";
import { SqlAuthStore } from "@/lib/db/auth/sql";
import { getFamilyStore, type NewFamily } from "@/lib/db/access";
import { outsideRegionScopeForTests } from "@/lib/db/region-scope";
import { setRegionSqlForTests, type Db } from "@/lib/db/sql";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { memoryJobStore } from "@/lib/jobs/memory-store";
import { enqueueWith, JobRegistry, runTick } from "@/lib/jobs/queue";
import { sqlJobStore } from "@/lib/jobs/sql-store";
import type { JobDef } from "@/lib/jobs/types";
import { LIFE_BLOCKS } from "@/lib/types";
import { CopiedRegionIndex, indexAccount, ReadOnlyRegionIndex, regionForToken, regionIndexStore, setRegionIndexForTests, SqlRegionIndex } from "@/lib/db/region-index";
import { signIndexBody } from "@/lib/db/region-index/signing";
import { centerLinkToken, hashToken } from "@/lib/db/token-core";
import { COMMUNITY_PCT } from "@/lib/payments/catalog";
import { jobRoute, setRegionQueueForTests } from "./background";
import { regionHostsInfo } from "./hosts";
import { LINK_TICKET_TTL_MS, openLinkTicket } from "./link-ticket";
import { startRegionUrl } from "./redirect";
import { REGIONS } from "./registry";
import { regionsHealth } from "./server";

const PEPPER = "test-pepper-0123456789abcdef-0123456789";
const AUTH_PEPPER = "auth-pepper-0123456789abcdef-012345678";
const ACCOUNT_KEY = "11".repeat(32);
const KZ1_ACCOUNT_KEY = "33".repeat(32); // А2з (#1095 п. 2): у kz1 свой ключ почты
const KZ_HOST = "https://kz.example.kz";
const SITE = "https://site.test";

let pgEu: PGlite;
let pgKz: PGlite;
let eu: Db;
let kz: Db;
const saved = { ...process.env };

beforeAll(async () => {
  [pgEu, pgKz] = await Promise.all([migratedPglite(), migratedPglite()]);
  eu = pgliteDb(pgEu).db;
  kz = pgliteDb(pgKz).db;
  for (const pg of [pgEu, pgKz]) await pg.exec("update public.region_defaults set region_id = 'kz1' where country = 'KZ'");
}, 120_000);

afterAll(async () => {
  await Promise.all([pgEu.close(), pgKz.close()]);
});

beforeEach(() => {
  process.env.TOKEN_PEPPER = PEPPER;
  process.env.AUTH_PEPPER = AUTH_PEPPER;
  process.env.ACCOUNT_KEY = ACCOUNT_KEY;
  process.env.KZ1_ACCOUNT_KEY = KZ1_ACCOUNT_KEY;
  process.env.DATABASE_URL = "postgres://unused.invalid/db"; // вход выкладки — Kysely; адрес подменён PGlite «eu»
  process.env.CRON_SECRET = "cron-secret-for-tests";
  process.env.REGION_HOSTS = `kz1=${KZ_HOST}`;
  delete process.env.FLAGS_ON;
  delete process.env.DATA_REGION;
  delete process.env.KZ1_APP_ORIGIN;
  delete process.env.GLOBAL_INDEX_DATABASE_URL;
  setRegionSqlForTests("eu", eu);
  setRegionSqlForTests("kz1", kz);
  setRegionIndexForTests(null);
  setRegionQueueForTests((r) => (r === "kz1" ? sqlJobStore(pgKz) : null));
  redirects.length = 0;
  jar.clear();
});

afterEach(() => {
  setRegionSqlForTests("eu", null);
  setRegionSqlForTests("kz1", null);
  setRegionIndexForTests(null);
  setRegionQueueForTests(null);
  for (const k of Object.keys(process.env)) if (!(k in saved)) delete process.env[k];
  Object.assign(process.env, saved);
});

const input = (country: string): NewFamily => ({
  name: "Семья Т.",
  gift_date: null,
  contact: null,
  storyteller: { name: "Рассказчик", name_ko: null, birth_year: 1950, birth_place: null },
  photo: null,
  region: country,
});
const create = (country: string) => outsideRegionScopeForTests(() => getFamilyStore().createFamily(input(country)));
const request = <T>(fn: () => Promise<T>) => outsideRegionScopeForTests(fn);

async function count(pg: PGlite, sql: string, params: unknown[] = []): Promise<number> {
  const r = await pg.query<{ n: number }>(`select count(*)::int as n from ${sql}`, params);
  return r.rows[0]!.n;
}

const post = (path: string, body: unknown, headers: Record<string, string> = {}) =>
  new Request(`${SITE}${path}`, {
    method: "POST",
    headers: { origin: SITE, host: "site.test", "content-type": "application/json", ...headers },
    body: JSON.stringify(body),
  });

const mail = () => `t${crypto.randomUUID().slice(0, 8)}@example.org`;

/** Аккаунт, который живёт в kz1: строка в базе kz1 + account_index → kz1 (в глобальной части). */
async function kzAccount(email: string) {
  const e = parseAuthEnv({ AUTH_PEPPER, ACCOUNT_KEY: KZ1_ACCOUNT_KEY });
  if (!e.ok) throw new Error("env");
  const eh = emailHmac(e.keys.pepper, email);
  await new SqlAuthStore(kz).createAccount(eh, encryptField(e.keys.key, email, emailAad(eh)), new Date().toISOString());
  expect(await indexAccount(email, "kz1")).toBe(true);
  return eh;
}

// ---------------------------------------------------------------- #1069: один источник хоста

describe("#1069: REGION_HOSTS — единственный источник, <ПРЕФИКС>APP_ORIGIN — запасной с предупреждением", () => {
  it("REGION_HOSTS главный; KZ1_APP_ORIGIN читается, только если kz1 нет в REGION_HOSTS; PROD_URL у eu не читается", () => {
    const only = regionHostsInfo({ REGION_HOSTS: `kz1=${KZ_HOST}`, PROD_URL: "https://eu.example.eu" }, REGIONS);
    expect([...only.hosts]).toEqual([["kz1", KZ_HOST]]);
    expect(only.sources).toEqual({ kz1: "REGION_HOSTS" });
    expect(only.warnings).toEqual([]);

    const fallback = regionHostsInfo({ KZ1_APP_ORIGIN: `${KZ_HOST}/path?x=1` }, REGIONS);
    expect(fallback.hosts.get("kz1")).toBe(KZ_HOST);
    expect(fallback.sources).toEqual({ kz1: "APP_ORIGIN" });
    expect(fallback.warnings.join(" ")).toMatch(/KZ1_APP_ORIGIN.*REGION_HOSTS/);
    expect(fallback.warnings.join(" ")).not.toContain("kz.example.kz"); // в health — только имена

    const both = regionHostsInfo({ REGION_HOSTS: `kz1=${KZ_HOST}`, KZ1_APP_ORIGIN: "https://other.example.kz" }, REGIONS);
    expect(both.hosts.get("kz1")).toBe(KZ_HOST);
    expect(both.warnings.join(" ")).toMatch(/расходится/);

    const bad = regionHostsInfo({ KZ1_APP_ORIGIN: "http://kz.example.kz" }, REGIONS);
    expect(bad.hosts.size).toBe(0);
    expect(bad.warnings.join(" ")).toMatch(/не https/);
  });

  it("/api/health → regions.hosts (источник, без адресов) и предупреждение про запасной хост", () => {
    const h = regionsHealth({ KZ1_APP_ORIGIN: KZ_HOST });
    expect(h.hosts).toEqual({ kz1: "APP_ORIGIN" });
    expect(h.index).toBe("local");
    expect(JSON.stringify(h)).not.toContain("kz.example.kz");
    expect(h.warnings?.some((w) => w.includes("KZ1_APP_ORIGIN"))).toBe(true);
    expect(regionsHealth({ REGION_HOSTS: `kz1=${KZ_HOST}`, REGIONS_SECRET: "s".repeat(32) }).warnings).toBeUndefined();
  });

  it("перенаправление страницы семьи работает и с запасного KZ1_APP_ORIGIN", async () => {
    delete process.env.REGION_HOSTS;
    process.env.KZ1_APP_ORIGIN = KZ_HOST;
    const { family } = await create("KZ");
    const { familyRegionUrl } = await import("./redirect");
    expect(await familyRegionUrl(family.access_token, `/f/${family.access_token}`)).toBe(`${KZ_HOST}/f/${family.access_token}`);
  });
});

// ---------------------------------------------------------------- #1068: регион читает глобальный индекс напрямую

describe("#1068: выкладка региона читает глобальную базу индекса только на чтение", () => {
  it("DATA_REGION=kz1 без GLOBAL_INDEX_DATABASE_URL — индекса нет (всё eu), запись не идёт в базу региона, health предупреждает", async () => {
    const { family } = await create("KZ"); // индекс записан в глобальной части (eu)
    process.env.DATA_REGION = "kz1";
    expect(regionIndexStore()).toBeInstanceOf(ReadOnlyRegionIndex);
    expect(await request(() => regionForToken(`${family.access_token}`))).toBeNull();
    expect(await indexAccount(mail(), "kz1")).toBe(false); // запись отказана — строка в лог, вход не падает
    expect(await count(pgKz, "public.account_index")).toBe(0);
    const h = regionsHealth({ DATA_REGION: "kz1" });
    expect(h.index).toBe("missing");
    expect(h.warnings?.join(" ")).toMatch(/GLOBAL_INDEX_DATABASE_URL/);
    expect(regionsHealth({ DATA_REGION: "kz1", GLOBAL_INDEX_DATABASE_URL: "postgres://x" }).index).toBe("global_url");
  });

  it("с GLOBAL_INDEX_DATABASE_URL, но без своего Postgres — глобальная база только на чтение; со своим — копия (С2, #1093)", () => {
    process.env.DATA_REGION = "kz1";
    process.env.GLOBAL_INDEX_DATABASE_URL = "postgres://reader@global.invalid/db";
    expect(regionIndexStore()).toBeInstanceOf(CopiedRegionIndex);
    setRegionSqlForTests("eu", null);
    delete process.env.DATABASE_URL;
    expect(regionIndexStore()).toBeInstanceOf(ReadOnlyRegionIndex);
  });

  it("ReadOnlyRegionIndex над глобальной частью: читает строки eu, любая запись — отказ", async () => {
    const { family } = await create("KZ");
    const ro = new ReadOnlyRegionIndex(new SqlRegionIndex(eu));
    expect((await ro.family(family.id))?.region).toBe("kz1");
    await expect(ro.putFamily()).rejects.toThrow(/запись из региона/);
    await expect(ro.putAccount()).rejects.toThrow(/запись из региона/);
    await expect(ro.move()).rejects.toThrow(/только глобальная часть/);
  });

  it("миграция: роль region_index_reader видит три таблицы индекса только на select, остального не видит", async () => {
    await create("KZ");
    await pgEu.exec("set role region_index_reader");
    try {
      expect(await count(pgEu, "public.family_index")).toBeGreaterThan(0);
      await expect(pgEu.query("insert into public.account_index (login_hmac, region) values ($1, 'eu')", ["a".repeat(64)])).rejects.toThrow(/permission denied/);
      await expect(pgEu.query("select count(*) from public.families")).rejects.toThrow(/permission denied/);
    } finally {
      await pgEu.exec("reset role");
    }
  });
});

// ---------------------------------------------------------------- #1067: вход — единый ответ, код из региона аккаунта

describe("#1067: вход на глобальном хосте не выдаёт, где аккаунт; код — из региона аккаунта", () => {
  it("ответ на код одинаков для аккаунта kz1 и для новой почты; код и лимиты — в базе kz1", async () => {
    const kzMail = mail();
    const kzHmac = await kzAccount(kzMail);
    const a = await request(() => codePOST(post("/api/auth/code", { email: kzMail, purpose: "login" })));
    const challengeA = jar.get("ks_login");
    jar.clear();
    const b = await request(() => codePOST(post("/api/auth/code", { email: mail(), purpose: "login" })));
    expect(a.status).toBe(202);
    expect(b.status).toBe(202);
    const [ja, jb] = [(await a.json()) as Record<string, unknown>, (await b.json()) as Record<string, unknown>];
    expect(Object.keys(ja).sort()).toEqual(Object.keys(jb).sort());
    expect(ja.resendAfterSec).toBe(jb.resendAfterSec);
    expect(challengeA).toBeTruthy();
    expect(jar.get("ks_login")).toBeTruthy();
    // код аккаунта kz1 выдан базой kz1; в базе выкладки его нет
    expect(await count(pgKz, "public.auth_codes where email_hmac = $1", [kzHmac])).toBe(1);
    expect(await count(pgEu, "public.auth_codes where email_hmac = $1", [kzHmac])).toBe(0);
  });

  it("верный код → вход в базе kz1, cookie сессии здесь НЕ ставится, адрес — хост kz1 с билетом во фрагменте", async () => {
    const kzMail = mail();
    await kzAccount(kzMail);
    const sent = (await (await request(() => codePOST(post("/api/auth/code", { email: kzMail, purpose: "login" })))).json()) as { devCode: string };
    // неверный код — тот же ответ, что у любой почты
    const wrong = await request(() => verifyPOST(post("/api/auth/verify", { email: kzMail, code: sent.devCode === "000000" ? "111111" : "000000" })));
    expect(wrong.status).toBe(401);
    expect(((await wrong.json()) as { error: string }).error).toBe("wrong");
    const ok = await request(() => verifyPOST(post("/api/auth/verify", { email: kzMail, code: sent.devCode })));
    expect(ok.status).toBe(200);
    const body = (await ok.json()) as { ok: boolean; redirect: string };
    expect(body.redirect.startsWith(`${KZ_HOST}/login/continue#`)).toBe(true);
    expect(body.redirect).not.toContain(kzMail);
    expect(jar.has("ks_session")).toBe(false);
    expect(jar.has("ks_login")).toBe(false);
    expect(await count(pgKz, "public.auth_sessions")).toBeGreaterThan(0);

    // хост kz1: своя база (в тесте — PGlite kz под именем базы выкладки), DATA_REGION=kz1, билет — один раз
    const ticket = body.redirect.split("#")[1]!;
    process.env.DATA_REGION = "kz1";
    setRegionSqlForTests("eu", kz);
    jar.clear();
    const first = await request(() => handoffPOST(post("/api/auth/handoff", { ticket })));
    expect(first.status).toBe(200);
    expect(jar.get("ks_session")).toBeTruthy();
    jar.clear();
    const again = await request(() => handoffPOST(post("/api/auth/handoff", { ticket })));
    expect(again.status).toBe(401);
    expect(jar.has("ks_session")).toBe(false);
  });

  it("новая почта — вход здесь, как раньше: cookie сессии, без адреса региона", async () => {
    const m = mail();
    const sent = (await (await request(() => codePOST(post("/api/auth/code", { email: m, purpose: "login" })))).json()) as { devCode: string };
    const r = await request(() => verifyPOST(post("/api/auth/verify", { email: m, code: sent.devCode })));
    expect(r.status).toBe(200);
    expect(((await r.json()) as { redirect?: string }).redirect).toBeUndefined();
    expect(jar.get("ks_session")).toBeTruthy();
  });

  it("регион аккаунта отсюда недоступен — ответ тот же 202, письма и кода нет", async () => {
    const kzMail = mail();
    const kzHmac = await kzAccount(kzMail);
    setRegionSqlForTests("kz1", null); // KZ1_DATABASE_URL нет → регион «не настроен»
    const r = await request(() => codePOST(post("/api/auth/code", { email: kzMail, purpose: "login" })));
    expect(r.status).toBe(202);
    expect(Object.keys((await r.json()) as object)).toEqual(["resendAfterSec", "auto"]);
    expect(await count(pgKz, "public.auth_codes where email_hmac = $1", [kzHmac])).toBe(0);
  });

  it("П1: steps_forward выключен — в ответе на код нового поля нет (вход прежний)", async () => {
    const prev = process.env.FLAGS_ON;
    process.env.FLAGS_ON = "accounts_v1";
    try {
      const r = await request(() => codePOST(post("/api/auth/code", { email: mail(), purpose: "login" })));
      expect(r.status).toBe(202);
      expect(Object.keys((await r.json()) as object)).toEqual(["resendAfterSec", "devCode"]);
    } finally {
      if (prev === undefined) delete process.env.FLAGS_ON;
      else process.env.FLAGS_ON = prev;
    }
  });

  it("билет: подделка, чужой регион, истёкший срок — не открываются", () => {
    // токен — длинная метка: «tok» из трёх букв случайно встречался в base64url шифртекста (плавающий тест, А6-1)
    const tok = "plain-session-token-marker";
    const t = sealHandoff(AUTH_PEPPER, { token: tok, region: "kz1", exp: 2_000, bind: "b" });
    expect(openHandoff(AUTH_PEPPER, t, "kz1", 1_000)).toEqual({ token: tok, bind: "b" });
    expect(openHandoff(AUTH_PEPPER, t, "eu", 1_000)).toBeNull();
    expect(openHandoff(AUTH_PEPPER, t, "kz1", 2_000)).toBeNull();
    expect(openHandoff(`${AUTH_PEPPER}x`, t, "kz1", 1_000)).toBeNull();
    // Т14 (как #1183): портим символ в середине — хвост base64url без «=» может не менять байты (плавающий тест)
    const mid = t.length >> 1;
    expect(openHandoff(AUTH_PEPPER, `${t.slice(0, mid)}${t[mid] === "A" ? "B" : "A"}${t.slice(mid + 1)}`, "kz1", 1_000)).toBeNull();
    expect(t).not.toContain(tok);
  });
});

// ---------------------------------------------------------------- #1070: фон семьи другого региона

describe("#1070: фон семьи kz1 на eu-выкладке — в очередь kz1 или ждёт, не в базу eu", () => {
  const block = LIFE_BLOCKS[0];

  it("тик: задание семьи kz1 перекладывается в очередь kz1; регион недоступен — ждёт без счёта попытки; своё — выполняется", async () => {
    const { family: kzFam } = await create("KZ");
    const { family: kgFam } = await create("KG");
    const local = memoryJobStore();
    const ran: string[] = [];
    const reg = new JobRegistry([{ name: "chapter.refresh", description: "t", timeoutMs: 10_000, run: async (p) => void ran.push(String(p.family)) } as JobDef]);
    const now = Date.now();
    await enqueueWith(local, reg, { kind: "chapter.refresh", key: `r:${kzFam.id}`, payload: { family: kzFam.id, storyteller: "s", block } }, now);
    await enqueueWith(local, reg, { kind: "chapter.refresh", key: `r:${kgFam.id}`, payload: { family: kgFam.id, storyteller: "s", block } }, now);
    const rep = await runTick({ store: local, registry: reg, origin: SITE, budgetMs: 20_000, schedule: false, route: jobRoute });
    expect(ran).toEqual([kgFam.id]);
    expect(rep.forwarded).toBe(1);
    expect(await count(pgKz, "public.jobs where kind = 'chapter.refresh' and payload->>'family' = $1", [kzFam.id])).toBe(1);
    expect(await count(pgEu, "public.jobs where payload->>'family' = $1", [kzFam.id])).toBe(0);

    // очередь kz1 недоступна — задание ждёт (retry без попытки), а не выполняется здесь
    setRegionQueueForTests(() => null);
    const local2 = memoryJobStore();
    await enqueueWith(local2, reg, { kind: "chapter.refresh", key: `w:${kzFam.id}`, payload: { family: kzFam.id, storyteller: "s", block } }, Date.now());
    const rep2 = await runTick({ store: local2, registry: reg, origin: SITE, budgetMs: 20_000, schedule: false, route: jobRoute });
    expect(rep2.waiting).toBe(1);
    expect(rep2.ran).toBe(0);
    const row = [...local2.rows.values()][0] as unknown as { status: string; attempts: number };
    expect(row.status).toBe("queued");
    expect(row.attempts).toBe(0);
  });

  it("jobRoute: без семьи и семья своего региона — null; флаг выключен — null", async () => {
    const { family } = await create("KG");
    expect(await jobRoute({ kind: "bot.alerts", payload: {} })).toBeNull();
    expect(await jobRoute({ kind: "tale.step", payload: { family: family.id } })).toBeNull();
    const { family: kzFam } = await create("KZ");
    process.env.FLAGS_ON = "repo_sql";
    expect(await jobRoute({ kind: "tale.step", payload: { family: kzFam.id } })).toBeNull();
  });

  it("/api/cron/assemble: заход очереди главы kz1 → задание chapter.refresh в очереди kz1, база eu не тронута", async () => {
    const { family, storyteller } = await create("KZ");
    const r = await assemblePOST(
      post("/api/cron/assemble", { family: family.id, storyteller: storyteller.id, block, refresh: true }, { authorization: "Bearer cron-secret-for-tests" }),
    );
    expect(r.status).toBe(202);
    expect(await r.json()).toMatchObject({ region: "kz1", queued: true });
    expect(await count(pgKz, "public.jobs where kind = 'chapter.refresh' and payload->>'family' = $1", [family.id])).toBe(1);
    expect(await count(pgEu, "public.jobs where payload->>'family' = $1", [family.id])).toBe(0);
    expect(await count(pgEu, "public.chapter_refresh where family_id = $1", [family.id])).toBe(0);

    // шаг сборщика без очереди — явно ждёт
    const step = await assemblePOST(post("/api/cron/assemble", { family: family.id, storyteller: storyteller.id, block }, { authorization: "Bearer cron-secret-for-tests" }));
    expect(step.status).toBe(202);
    expect(await step.json()).toMatchObject({ region: "kz1", waiting: "region" });
  });

  it("/api/stories/:id/process по ссылке семьи kz1 — 202 «ждёт регион», шаг здесь не идёт", async () => {
    const { family } = await create("KZ");
    const id = crypto.randomUUID();
    const r = await request(() => processPOST(post(`/api/stories/${id}/process`, { token: family.access_token }), { params: Promise.resolve({ id }) }));
    expect(r.status).toBe(202);
    expect(await r.json()).toMatchObject({ waiting: "region", region: "kz1", done: false, queued: true });
  });
});

// ---------------------------------------------------------------- #1071: /start — шаг страны уводит на хост региона

describe("#1071: первый шаг /start — на хост региона по стране, до книги и аккаунта", () => {
  it("startRegionUrl: KZ → /start хоста kz1 с прежними параметрами и меткой hop; KG и повторный заход (hop) — здесь", async () => {
    const q = new URLSearchParams("pack=koryo&langs=ru,ko");
    expect(await startRegionUrl("KZ", q)).toBe(`${KZ_HOST}/start?pack=koryo&langs=ru%2Cko&country=KZ&hop=1`);
    expect(await startRegionUrl("KG", q)).toBeNull();
    expect(await startRegionUrl("KZ", new URLSearchParams("hop=1"))).toBeNull();
    delete process.env.REGION_HOSTS;
    expect(await startRegionUrl("KZ", q)).toBeNull();
    process.env.REGION_HOSTS = `kz1=${KZ_HOST}`;
    process.env.FLAGS_ON = "repo_sql,family_region";
    expect(await startRegionUrl("KZ", q)).toBeNull();
  });

  it("страница /start: без страны — шаг страны; страна KZ — 307 на хост kz1 (мок redirect); KG — форма здесь", async () => {
    const { default: StartPage } = await import("@/app/(family)/start/page");
    const step = (await StartPage({ searchParams: Promise.resolve({ pack: "koryo" }) })) as { props: { children: unknown[] } };
    expect(JSON.stringify(step, (_k, v) => (typeof v === "function" ? (v as { name: string }).name : v))).toContain("CountryStep");
    await expect(StartPage({ searchParams: Promise.resolve({ country: "KZ", pack: "koryo" }) })).rejects.toThrow(/REDIRECT/);
    expect(redirects).toEqual([`${KZ_HOST}/start?pack=koryo&country=KZ&hop=1`]);
    const here = await StartPage({ searchParams: Promise.resolve({ country: "KG" }) });
    expect(JSON.stringify(here, (_k, v) => (typeof v === "function" ? (v as { name: string }).name : v))).toContain("StartFormV2");
  });

  it("POST /api/families со страной другого региона — 409 other_region, книга не создана ни в eu, ни в kz1", async () => {
    const [nEu, nKz] = [await count(pgEu, "public.families"), await count(pgKz, "public.families")];
    const form = new FormData();
    form.set("name", "Книга");
    form.set("storytellerName", "Рассказчик");
    form.set("region", "KZ");
    const r = await request(() => familiesPOST(new Request(`${SITE}/api/families`, { method: "POST", body: form })));
    expect(r.status).toBe(409);
    expect(await r.json()).toMatchObject({ error: "other_region", redirect: `${KZ_HOST}/start?country=KZ&hop=1` });
    expect(await count(pgEu, "public.families")).toBe(nEu);
    expect(await count(pgKz, "public.families")).toBe(nKz);
  });
});

// ---------------------------------------------------------------- #1848: ссылка общины и хост другого региона

describe("#1848: скидка общины переходит на хост другого региона билетом, а не секретом ссылки", () => {
  const REGIONS_SECRET = "regions-secret-0123456789abcdef-012345678";
  const org = `c${"ab".repeat(10)}`;
  const linkId = crypto.randomUUID();
  let secretToken = "";

  beforeEach(async () => {
    process.env.REGIONS_SECRET = REGIONS_SECRET;
    secretToken = centerLinkToken(PEPPER, "center-community", linkId);
    await pgEu.query("insert into orgs (id, name, kind, country, status) values ($1, 'Община «Пример»', 'community', 'KZ', 'active') on conflict do nothing", [org]);
    await pgEu.query("insert into org_links (id, org_id, kind, token_hmac) values ($1, $2, 'community', $3) on conflict do nothing", [linkId, org, hashToken(secretToken, PEPPER)]);
  });

  /** Другой хост: своя база под именем базы выкладки, свои cookie (пустые). */
  const onKz = () => {
    process.env.DATA_REGION = "kz1";
    setRegionSqlForTests("eu", kz);
    jar.clear();
  };
  const leaveEu = async (): Promise<URL> => {
    jar.set("ks_center_link", `community.${secretToken}`);
    const { default: StartPage } = await import("@/app/(family)/start/page");
    await expect(request(() => StartPage({ searchParams: Promise.resolve({ community: "1", country: "KZ" }) }))).rejects.toThrow(/REDIRECT/);
    return new URL(redirects.at(-1)!);
  };
  const bookForm = (over: Record<string, string>) => {
    const form = new FormData();
    for (const [k, v] of Object.entries({ name: "Книга", storytellerName: "Рассказчик", region: "KZ", link: "community", ...over })) form.set(k, v);
    return new Request(`${SITE}/api/families`, { method: "POST", body: form });
  };

  it("eu → kz1: в адресе билет без секрета; на том хосте книга создана с обещанной скидкой", async () => {
    const to = await leaveEu();
    expect(to.origin).toBe(KZ_HOST);
    expect(to.searchParams.get("community")).toBe("1");
    expect(to.href).not.toContain(secretToken);
    const lt = to.searchParams.get("lt")!;

    onKz();
    const { default: StartPage } = await import("@/app/(family)/start/page");
    const page = await request(() => StartPage({ searchParams: Promise.resolve(Object.fromEntries(to.searchParams)) }));
    expect(JSON.stringify(page, (_k, v) => (typeof v === "function" ? (v as { name: string }).name : v))).toContain("Община «Пример»");
    const r = await request(() => familiesPOST(bookForm({ linkTicket: lt })));
    expect(r.status).toBe(201);
    const made = (await pgKz.query<{ family_id: string; org_ref: string }>("select family_id, org_ref from org_families where link_id = $1", [linkId])).rows;
    expect(made).toMatchObject([{ org_ref: org }]);
    const { communityForCheckout, orgCodeForFamily } = await import("@/lib/community/server");
    const F = made[0]!.family_id;
    const code = (await request(() => orgCodeForFamily(F)))!;
    expect(code.ref).toBe(org);
    expect(await request(() => communityForCheckout(F, code.code))).toMatchObject({ ref: org, pct: COMMUNITY_PCT });
    expect(await request(() => communityForCheckout(crypto.randomUUID(), code.code))).toBeNull(); // чужой книге код не поможет
  });

  it("ответ API «книга в другом регионе» тоже ведёт с билетом", async () => {
    jar.set("ks_center_link", `community.${secretToken}`);
    const r = await request(() => familiesPOST(bookForm({})));
    expect(r.status).toBe(409);
    const to = new URL(((await r.json()) as { redirect: string }).redirect);
    expect(to.searchParams.get("community")).toBe("1");
    expect(openLinkTicket(REGIONS_SECRET, to.searchParams.get("lt"), Date.now())).toMatchObject({ linkId, orgId: org });
  });

  it("билет подделан, просрочен, выдан для другого назначения или предъявлен как подарок — «ссылка не работает», книги нет", async () => {
    const lt = (await leaveEu()).searchParams.get("lt")!;
    const T0 = Date.now();
    expect(openLinkTicket(REGIONS_SECRET, lt, T0 + LINK_TICKET_TTL_MS + 60_000)).toBeNull();
    expect(openLinkTicket("x".repeat(40), lt, T0)).toBeNull();
    const [body] = lt.split(".");
    expect(openLinkTicket(REGIONS_SECRET, `${body}.${signIndexBody(REGIONS_SECRET, body!, T0, "peer1")}`, T0)).toBeNull();
    onKz();
    const before = await count(pgKz, "public.families");
    for (const over of [{ linkTicket: `${lt.slice(0, -1)}${lt.endsWith("0") ? "1" : "0"}` }, {}, { link: "gift", linkTicket: lt }] as Record<string, string>[]) {
      const r = await request(() => familiesPOST(bookForm(over)));
      expect(r.status).toBe(409);
      expect(await r.json()).toMatchObject({ error: "link_gone" });
    }
    expect(await count(pgKz, "public.families")).toBe(before);
  });
});
