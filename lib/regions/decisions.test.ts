// А2з: решения Данила 11.12 по #1095 на двух базах PGlite — «eu» (глобальная часть с индексами и база входа выкладки) и
// «kz1». kz1 сделан active подменой реестра, вместо KZ1_DATABASE_URL — PGlite (setRegionSqlForTests). Ручка индекса
// глобального хоста вызывается напрямую подменённым fetch (запрос «региона» → обработчик «глобального хоста»).
// Флаги в тестах включены все (FLAGS_ON не задан, не Production) — regions_v1, accounts_v1 тоже.
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`REDIRECT ${to}`);
  },
  notFound: () => {
    throw new Error("NOT_FOUND");
  },
}));

const jar = new Map<string, string>();
const hdr = { ip: "10.0.0.7", ua: "Mozilla/5.0 (iPhone)" };
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (n: string) => (jar.has(n) ? { name: n, value: jar.get(n)! } : undefined),
    set: (n: string, v: string, o?: { maxAge?: number }) => {
      if (o?.maxAge === 0 || v === "") jar.delete(n);
      else jar.set(n, v);
    },
    delete: (n: string) => jar.delete(n),
  }),
  headers: async () => new Headers({ "x-forwarded-for": hdr.ip, "user-agent": hdr.ua }),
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
import { POST as indexPOST } from "@/app/api/regions/index/route";
import { parseAuthEnv, regionAuthKeys } from "@/lib/auth/config";
import { emailHmac } from "@/lib/auth/core";
import { decryptField, emailAad, encryptField, parseAccountKey } from "@/lib/auth/crypto";
import { handoffBinding, ipNetwork } from "@/lib/auth/handoff";
import { SqlAuthStore } from "@/lib/db/auth/sql";
import { getFamilyStore, type NewFamily } from "@/lib/db/access";
import { outsideRegionScopeForTests } from "@/lib/db/region-scope";
import {
  checkIndexSignature,
  indexAccount,
  indexFamily,
  indexTokenHash,
  INDEX_SIGNATURE_HEADER,
  INDEX_SIGNATURE_TTL_MS,
  INDEX_TIMESTAMP_HEADER,
  parseIndexWrite,
  ReadOnlyRegionIndex,
  regionIndexStore,
  setRegionIndexFetchForTests,
  setRegionIndexForTests,
  signIndexBody,
} from "@/lib/db/region-index";
import { setRegionSqlForTests, type Db } from "@/lib/db/sql";
import { migratedPglite, pgliteDb } from "@/lib/db/sql/testing/pglite";
import { regionsHealth } from "./server";

const PEPPER = "test-pepper-0123456789abcdef-0123456789";
const AUTH_PEPPER = "auth-pepper-0123456789abcdef-012345678";
const ACCOUNT_KEY = "11".repeat(32);
const KZ1_ACCOUNT_KEY = "33".repeat(32);
const SECRET = "regions-secret-0123456789abcdef-0123";
const KZ_HOST = "https://kz.example.kz";
const GLOBAL = "https://global.example.eu";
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
}, 120_000);

afterAll(async () => {
  await Promise.all([pgEu.close(), pgKz.close()]);
});

beforeEach(() => {
  process.env.TOKEN_PEPPER = PEPPER;
  process.env.AUTH_PEPPER = AUTH_PEPPER;
  process.env.ACCOUNT_KEY = ACCOUNT_KEY;
  process.env.KZ1_ACCOUNT_KEY = KZ1_ACCOUNT_KEY;
  process.env.REGIONS_SECRET = SECRET;
  process.env.DATABASE_URL = "postgres://unused.invalid/db";
  process.env.REGION_HOSTS = `kz1=${KZ_HOST}`;
  delete process.env.FLAGS_ON;
  delete process.env.DATA_REGION;
  delete process.env.GLOBAL_ORIGIN;
  delete process.env.GLOBAL_INDEX_DATABASE_URL;
  setRegionSqlForTests("eu", eu);
  setRegionSqlForTests("kz1", kz);
  setRegionIndexForTests(null);
  setRegionIndexFetchForTests(null);
  jar.clear();
  hdr.ip = `10.${Math.floor(Math.random() * 200)}.${Math.floor(Math.random() * 200)}.7`; // свой IP на тест: лимиты не мешают
  hdr.ua = "Mozilla/5.0 (iPhone)";
});

afterEach(() => {
  setRegionSqlForTests("eu", null);
  setRegionSqlForTests("kz1", null);
  setRegionIndexForTests(null);
  setRegionIndexFetchForTests(null);
  for (const k of Object.keys(process.env)) if (!(k in saved)) delete process.env[k];
  Object.assign(process.env, saved);
});

const request = <T>(fn: () => Promise<T>) => outsideRegionScopeForTests(fn);
const mail = () => `t${crypto.randomUUID().slice(0, 8)}@example.org`;
const hex = (c: string) => c.repeat(64);

async function count(pg: PGlite, sql: string, params: unknown[] = []): Promise<number> {
  const r = await pg.query<{ n: number }>(`select count(*)::int as n from ${sql}`, params);
  return r.rows[0]!.n;
}

const post = (path: string, body: unknown) =>
  new Request(`${SITE}${path}`, {
    method: "POST",
    headers: { origin: SITE, host: "site.test", "content-type": "application/json" },
    body: JSON.stringify(body),
  });

function signed(body: string, opts: { ts?: number; secret?: string; sig?: string } = {}) {
  const ts = opts.ts ?? Date.now();
  return new Request(`${GLOBAL}/api/regions/index`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      [INDEX_TIMESTAMP_HEADER]: String(ts),
      [INDEX_SIGNATURE_HEADER]: opts.sig ?? signIndexBody(opts.secret ?? SECRET, body, ts),
    },
    body,
  });
}

/** Выкладка kz1: пишет индекс подписанной ручкой «глобального хоста» (обработчик вызывается напрямую, DATA_REGION — eu). */
function asRegionWithSignedWrites(calls: { status: number }[] = []) {
  process.env.DATA_REGION = "kz1";
  process.env.GLOBAL_ORIGIN = GLOBAL;
  setRegionIndexFetchForTests(async (url, init) => {
    expect(url).toBe(`${GLOBAL}/api/regions/index`);
    process.env.DATA_REGION = "eu";
    try {
      const r = await indexPOST(new Request(url, { method: init.method, headers: init.headers, body: init.body }));
      calls.push({ status: r.status });
      return { ok: r.ok, status: r.status };
    } finally {
      process.env.DATA_REGION = "kz1";
    }
  });
  return calls;
}

/** Аккаунт, который живёт в kz1 (почта — ключом kz1) + account_index → kz1. */
async function kzAccount(email: string) {
  const e = parseAuthEnv({ AUTH_PEPPER, ACCOUNT_KEY: KZ1_ACCOUNT_KEY });
  if (!e.ok) throw new Error("env");
  const eh = emailHmac(e.keys.pepper, email);
  await new SqlAuthStore(kz).createAccount(eh, encryptField(e.keys.key, email, emailAad(eh)), new Date().toISOString());
  expect(await indexAccount(email, "kz1")).toBe(true);
  return eh;
}

const input = (country: string): NewFamily => ({
  name: "Семья Т.",
  gift_date: null,
  contact: null,
  storyteller: { name: "Рассказчик", name_ko: null, birth_year: 1950, birth_place: null },
  photo: null,
  region: country,
});

// ---------------------------------------------------------------- п. 1: подписанная ручка индекса

describe("#1095 п. 1: регион пишет глобальный индекс подписанной ручкой глобального хоста", () => {
  it("подпись: верная — да; чужой секрет, испорченная, просроченная, «из будущего» — нет", () => {
    const body = JSON.stringify({ op: "account", hmac: hex("a"), region: "kz1" });
    const now = 1_800_000_000_000;
    const sig = signIndexBody(SECRET, body, now);
    expect(checkIndexSignature({ secret: SECRET, body, ts: String(now), signature: sig, now })).toEqual({ ok: true });
    expect(checkIndexSignature({ secret: `${SECRET}x`, body, ts: String(now), signature: sig, now }).ok).toBe(false);
    expect(checkIndexSignature({ secret: SECRET, body: `${body} `, ts: String(now), signature: sig, now })).toEqual({ ok: false, error: "bad_signature" });
    expect(checkIndexSignature({ secret: SECRET, body, ts: String(now), signature: sig, now: now + INDEX_SIGNATURE_TTL_MS + 1 })).toEqual({ ok: false, error: "expired" });
    expect(checkIndexSignature({ secret: SECRET, body, ts: String(now), signature: sig, now: now - INDEX_SIGNATURE_TTL_MS - 1 })).toEqual({ ok: false, error: "expired" });
    expect(checkIndexSignature({ secret: SECRET, body, ts: null, signature: sig, now })).toEqual({ ok: false, error: "bad_signature" });
  });

  it("тело: только HMAC, id региона и uuid семьи; переезда (move) нет", () => {
    expect(parseIndexWrite({ op: "account", hmac: hex("a"), region: "kz1" })).toEqual({ op: "account", hmac: hex("a"), region: "kz1" });
    expect(parseIndexWrite({ op: "account", hmac: "user@example.org", region: "kz1" })).toBeNull();
    expect(parseIndexWrite({ op: "family", familyId: "not-a-uuid", region: "kz1" })).toBeNull();
    expect(parseIndexWrite({ op: "tokens", hmacs: [], region: "kz1" })).toBeNull();
    expect(parseIndexWrite({ op: "move", familyId: crypto.randomUUID(), region: "kz1" })).toBeNull();
    expect(parseIndexWrite({ op: "account", hmac: hex("a"), region: "KZ1; drop" })).toBeNull();
  });

  it("ручка: подпись → строка в глобальной части; повтор — тот же 200 без новой строки; просрочка и подделка — 401", async () => {
    const h = hex("b");
    const body = JSON.stringify({ op: "account", hmac: h, region: "kz1" });
    const first = await request(() => indexPOST(signed(body)));
    expect(first.status).toBe(200);
    const again = await request(() => indexPOST(signed(body))); // повтор (сеть, ретрай региона)
    expect(again.status).toBe(200);
    expect(await count(pgEu, "public.account_index where login_hmac = $1", [h])).toBe(1);

    const expired = await request(() => indexPOST(signed(body, { ts: Date.now() - INDEX_SIGNATURE_TTL_MS - 5_000 })));
    expect(expired.status).toBe(401);
    expect(((await expired.json()) as { error: string }).error).toBe("expired");
    const forged = await request(() => indexPOST(signed(JSON.stringify({ op: "account", hmac: hex("c"), region: "kz1" }), { secret: `${SECRET}-wrong` })));
    expect(forged.status).toBe(401);
    expect(((await forged.json()) as { error: string }).error).toBe("bad_signature");
    expect(await count(pgEu, "public.account_index where login_hmac = $1", [hex("c")])).toBe(0);
  });

  it("существующий регион не перезаписывается (его меняет только переезд А6); неизвестный регион — 400", async () => {
    const h = hex("d");
    expect((await request(() => indexPOST(signed(JSON.stringify({ op: "account", hmac: h, region: "kz1" }))))).status).toBe(200);
    expect((await request(() => indexPOST(signed(JSON.stringify({ op: "account", hmac: h, region: "eu" }))))).status).toBe(200);
    const r = await pgEu.query<{ region: string }>("select region from public.account_index where login_hmac = $1", [h]);
    expect(r.rows[0]!.region).toBe("kz1");
    expect((await request(() => indexPOST(signed(JSON.stringify({ op: "account", hmac: hex("e"), region: "zz9" }))))).status).toBe(400);
  });

  it("ручка есть только на глобальной части и только с секретом: выкладка региона — 404, без REGIONS_SECRET — 503", async () => {
    const body = JSON.stringify({ op: "account", hmac: hex("f"), region: "kz1" });
    process.env.DATA_REGION = "kz1";
    expect((await request(() => indexPOST(signed(body)))).status).toBe(404);
    delete process.env.DATA_REGION;
    delete process.env.REGIONS_SECRET;
    expect((await request(() => indexPOST(signed(body)))).status).toBe(503);
  });

  it("выкладка kz1 (DATA_REGION=kz1): семья, ссылка, аккаунт — в глобальной части через ручку; в базу kz1 индекс не пишется", async () => {
    const calls = asRegionWithSignedWrites();
    const familyId = crypto.randomUUID();
    const tokenHash = hex("1");
    const email = mail();
    expect(await indexFamily(familyId, "kz1")).toBe(true);
    expect(await indexTokenHash(tokenHash, familyId, "kz1")).toBe(true);
    expect(await indexAccount(email, "kz1")).toBe(true);
    expect(calls.every((c) => c.status === 200)).toBe(true);
    expect(calls.length).toBe(4); // семья, семья (повтор при ссылке — идемпотентно), ссылка, аккаунт
    expect((await pgEu.query<{ region: string }>("select region from public.family_index where family_id = $1", [familyId])).rows[0]?.region).toBe("kz1");
    expect(await count(pgEu, "public.token_index where token_hmac = $1 and region = 'kz1'", [tokenHash])).toBe(1);
    expect(await count(pgEu, "public.account_index where login_hmac = $1 and region = 'kz1'", [emailHmac(AUTH_PEPPER, email)])).toBe(1);
    expect(await count(pgKz, "public.family_index where family_id = $1", [familyId])).toBe(0);
    const h = regionsHealth({ DATA_REGION: "kz1", GLOBAL_ORIGIN: GLOBAL, REGIONS_SECRET: SECRET, GLOBAL_INDEX_DATABASE_URL: "postgres://x" });
    expect(h.index_write).toBe("signed");
    expect(JSON.stringify(h)).not.toContain(SECRET);
    expect(JSON.stringify(h)).not.toContain("global.example.eu");
  });

  it("регион без GLOBAL_ORIGIN / REGIONS_SECRET — запись отказана (строка в лог), health предупреждает; переезд из региона — нет", async () => {
    process.env.DATA_REGION = "kz1";
    expect(await indexAccount(mail(), "kz1")).toBe(false);
    const ro = regionIndexStore();
    expect(ro).toBeInstanceOf(ReadOnlyRegionIndex);
    await expect(ro.move({ familyId: crypto.randomUUID(), from: "eu", to: "kz1", epoch: 0, tokenHmacs: [] })).rejects.toThrow(/только глобальная часть/);
    const h = regionsHealth({ DATA_REGION: "kz1" });
    expect(h.index_write).toBe("missing");
    expect(h.warnings?.join(" ")).toMatch(/GLOBAL_ORIGIN \/ REGIONS_SECRET/);
  });

  it("глобальный хост недоступен или отказал — создание не падает: запись false, строка в лог", async () => {
    process.env.DATA_REGION = "kz1";
    process.env.GLOBAL_ORIGIN = GLOBAL;
    setRegionIndexFetchForTests(async () => ({ ok: false, status: 401 }));
    expect(await indexAccount(mail(), "kz1")).toBe(false);
    setRegionIndexFetchForTests(async () => {
      throw new Error("ECONNREFUSED");
    });
    expect(await indexFamily(crypto.randomUUID(), "kz1")).toBe(false);
  });
});

// ---------------------------------------------------------------- п. 2: ACCOUNT_KEY — свой у региона

describe("#1095 п. 2: ACCOUNT_KEY — свой в каждом регионе, перцы общие", () => {
  it("regionAuthKeys: чужой регион — <ПРЕФИКС>ACCOUNT_KEY, свой — ACCOUNT_KEY, нет ключа — null; перец общий", () => {
    const src = { AUTH_PEPPER, ACCOUNT_KEY, KZ1_ACCOUNT_KEY };
    expect(regionAuthKeys("kz1", "eu", "KZ1_", src)?.key.equals(parseAccountKey(KZ1_ACCOUNT_KEY)!)).toBe(true);
    expect(regionAuthKeys("eu", "eu", "", src)?.key.equals(parseAccountKey(ACCOUNT_KEY)!)).toBe(true);
    expect(regionAuthKeys("kz1", "kz1", "KZ1_", { AUTH_PEPPER, ACCOUNT_KEY: KZ1_ACCOUNT_KEY })?.key.equals(parseAccountKey(KZ1_ACCOUNT_KEY)!)).toBe(true);
    expect(regionAuthKeys("kz1", "eu", "KZ1_", { AUTH_PEPPER, ACCOUNT_KEY })).toBeNull();
    expect(regionAuthKeys("eu", "kz1", "", src)).toBeNull(); // eu из контейнера региона: ключа eu там нет
    expect(regionAuthKeys("kz1", "eu", "KZ1_", { ACCOUNT_KEY, KZ1_ACCOUNT_KEY })).toBeNull();
    expect(regionAuthKeys("kz1", "eu", "KZ1_", src)?.pepper).toBe(AUTH_PEPPER);
  });

  it("индекс устарел (kz1, аккаунта там нет): verify создаёт аккаунт в kz1 с почтой под ключом kz1, не eu", async () => {
    const email = mail();
    expect(await indexAccount(email, "kz1")).toBe(true);
    const sent = (await (await request(() => codePOST(post("/api/auth/code", { email, purpose: "login" })))).json()) as { devCode: string };
    const ok = await request(() => verifyPOST(post("/api/auth/verify", { email, code: sent.devCode })));
    expect(ok.status).toBe(200);
    const eh = emailHmac(AUTH_PEPPER, email);
    const row = (await pgKz.query<{ email_enc: string }>("select email_enc from public.accounts where email_hmac = $1", [eh])).rows[0]!;
    expect(decryptField(parseAccountKey(KZ1_ACCOUNT_KEY)!, row.email_enc, emailAad(eh))).toBe(email);
    expect(decryptField(parseAccountKey(ACCOUNT_KEY)!, row.email_enc, emailAad(eh))).toBeNull();
    expect(await count(pgEu, "public.accounts where email_hmac = $1", [eh])).toBe(0);
  });

  it("KZ1_ACCOUNT_KEY не задан — регион «недоступен»: тот же 202, кода в kz1 нет", async () => {
    const email = mail();
    const eh = await kzAccount(email);
    delete process.env.KZ1_ACCOUNT_KEY;
    const r = await request(() => codePOST(post("/api/auth/code", { email, purpose: "login" })));
    expect(r.status).toBe(202);
    expect(await count(pgKz, "public.auth_codes where email_hmac = $1", [eh])).toBe(0);
  });
});

// ---------------------------------------------------------------- п. 3: claim и reauth — тем же переходом

describe("#1095 п. 3: claim и reauth для аккаунта другого региона — тем же переходом, что вход", () => {
  it("reauth: код — в базе kz1, верный → адрес хоста kz1 с билетом, cookie здесь нет", async () => {
    const email = mail();
    const eh = await kzAccount(email);
    const sent = (await (await request(() => codePOST(post("/api/auth/code", { email, purpose: "reauth" })))).json()) as { devCode: string };
    expect(await count(pgKz, "public.auth_codes where email_hmac = $1 and purpose = 'reauth'", [eh])).toBe(1);
    expect(await count(pgEu, "public.auth_codes where email_hmac = $1", [eh])).toBe(0);
    const ok = await request(() => verifyPOST(post("/api/auth/verify", { email, code: sent.devCode })));
    const body = (await ok.json()) as { redirect?: string };
    expect(body.redirect?.startsWith(`${KZ_HOST}/login/continue#`)).toBe(true);
    expect(jar.has("ks_session")).toBe(false);
  });

  it("claim книги этого хоста аккаунтом kz1: книгу проверяет база книги, код — база kz1 без книги, книга не привязана", async () => {
    const { family } = await request(() => getFamilyStore().createFamily(input("KG"))); // KG → eu (RU с 22.12 закрыта: country_gate_v1)
    const email = mail();
    const eh = await kzAccount(email);
    const sent = (await (await request(() => codePOST(post("/api/auth/code", { email, purpose: "claim", token: family.access_token })))).json()) as { devCode: string };
    expect(sent.devCode).toBeTruthy();
    expect(await count(pgKz, "public.auth_codes where email_hmac = $1 and purpose = 'claim' and family_id is null", [eh])).toBe(1);
    const ok = await request(() => verifyPOST(post("/api/auth/verify", { email, code: sent.devCode })));
    const body = (await ok.json()) as { redirect?: string; claim?: string };
    // Т14 (#1172): причина едет и на хост региона — /login/continue?claim=other_region → «Мои книги» с объяснением
    expect(body.redirect?.startsWith(`${KZ_HOST}/login/continue?claim=other_region#`)).toBe(true);
    expect(body.claim).toBe("other_region");
    expect(await count(pgEu, "public.family_members where family_id = $1", [family.id])).toBe(0);
    expect(await count(pgKz, "public.family_members")).toBe(0);
  });

  it("claim: неверная ссылка книги — 404 до письма, как раньше (и для аккаунта kz1)", async () => {
    const email = mail();
    const eh = await kzAccount(email);
    const r = await request(() => codePOST(post("/api/auth/code", { email, purpose: "claim", token: "nope" })));
    expect(r.status).toBe(404);
    expect(await count(pgKz, "public.auth_codes where email_hmac = $1", [eh])).toBe(0);
  });
});

// ---------------------------------------------------------------- п. 4: билет — мягкая привязка

describe("#1095 п. 4: билет 60 с, одноразовый + мягкая привязка (сеть IP /24 и user-agent)", () => {
  it("ipNetwork: IPv4 → /24, IPv6 → /48 (в т. ч. сокращённая запись), мусор — как есть", () => {
    expect(ipNetwork("203.0.113.77")).toBe("203.0.113.0/24");
    expect(ipNetwork("::ffff:203.0.113.5")).toBe("203.0.113.0/24");
    expect(ipNetwork("2001:db8:abcd:12::1")).toBe("2001:db8:abcd::/48");
    expect(ipNetwork("2001:0db8:abcd:0012:0000:0000:0000:0001")).toBe("2001:db8:abcd::/48");
    expect(ipNetwork("")).toBe("unknown");
    expect(handoffBinding(AUTH_PEPPER, "203.0.113.1", "UA")).toBe(handoffBinding(AUTH_PEPPER, "203.0.113.200", "UA"));
    expect(handoffBinding(AUTH_PEPPER, "203.0.113.1", "UA")).not.toBe(handoffBinding(AUTH_PEPPER, "203.0.114.1", "UA"));
    expect(handoffBinding(AUTH_PEPPER, "203.0.113.1", "UA")).not.toBe(handoffBinding(AUTH_PEPPER, "203.0.113.1", "UA2"));
  });

  async function ticketFor(email: string): Promise<string> {
    const sent = (await (await request(() => codePOST(post("/api/auth/code", { email, purpose: "login" })))).json()) as { devCode: string };
    const ok = await request(() => verifyPOST(post("/api/auth/verify", { email, code: sent.devCode })));
    return ((await ok.json()) as { redirect: string }).redirect.split("#")[1]!;
  }

  function asKzHost() {
    process.env.DATA_REGION = "kz1";
    process.env.ACCOUNT_KEY = KZ1_ACCOUNT_KEY;
    setRegionSqlForTests("eu", kz); // база выкладки kz1 — PGlite kz
    jar.clear();
  }

  it("та же сеть /24 и тот же браузер — вход; повтор билета — 401", async () => {
    const email = mail();
    await kzAccount(email);
    hdr.ip = "198.51.100.10";
    const ticket = await ticketFor(email);
    asKzHost();
    hdr.ip = "198.51.100.99"; // мобильная сеть сменила адрес в пределах /24
    const r = await request(() => handoffPOST(post("/api/auth/handoff", { ticket })));
    expect(r.status).toBe(200);
    expect(jar.get("ks_session")).toBeTruthy();
    jar.clear();
    expect((await request(() => handoffPOST(post("/api/auth/handoff", { ticket })))).status).toBe(401);
  });

  it("другой браузер (присланный билет) — не отказ, а повторный код: 409 confirm, сессия из билета погашена", async () => {
    const email = mail();
    const eh = await kzAccount(email);
    hdr.ip = "198.51.100.10";
    const ticket = await ticketFor(email);
    asKzHost();
    hdr.ua = "Mozilla/5.0 (Windows NT 10.0)";
    const r = await request(() => handoffPOST(post("/api/auth/handoff", { ticket })));
    expect(r.status).toBe(409);
    const body = (await r.json()) as { error: string; message: string };
    expect(body.error).toBe("confirm");
    expect(body.message).toMatch(/новый код/);
    expect(jar.has("ks_session")).toBe(false);
    const revoked = await count(pgKz, "public.auth_sessions s join public.accounts a on a.id = s.account_id where a.email_hmac = $1 and s.revoked_at is not null", [eh]);
    expect(revoked).toBe(1);
    // и прежний браузер этим билетом уже не войдёт
    hdr.ua = "Mozilla/5.0 (iPhone)";
    hdr.ip = "198.51.100.10";
    expect((await request(() => handoffPOST(post("/api/auth/handoff", { ticket })))).status).toBe(401);
  });

  it("другая сеть (/24) — тоже повторный код", async () => {
    const email = mail();
    await kzAccount(email);
    hdr.ip = "198.51.100.10";
    const ticket = await ticketFor(email);
    asKzHost();
    hdr.ip = "192.0.2.10";
    expect((await request(() => handoffPOST(post("/api/auth/handoff", { ticket })))).status).toBe(409);
  });
});

// ---------------------------------------------------------------- п. 5: общий лимит IP на глобальном хосте

describe("#1095 п. 5: общий лимит запросов с одного IP на глобальном хосте (поверх регионального)", () => {
  it("коды на разные почты (часть — аккаунты kz1) с одного IP: 11-й — 429; учёт — в базе выкладки (host_ip)", async () => {
    hdr.ip = "203.0.113.50";
    const statuses: number[] = [];
    for (let i = 0; i < 11; i++) {
      const email = mail();
      if (i % 2 === 0) await kzAccount(email); // перебор, делящийся между базами eu и kz1
      statuses.push((await request(() => codePOST(post("/api/auth/code", { email, purpose: "login" })))).status);
    }
    expect(statuses.slice(0, 10).every((s) => s === 202)).toBe(true);
    expect(statuses[10]).toBe(429);
    expect(await count(pgEu, "public.auth_rate where scope = 'host_ip'")).toBeGreaterThanOrEqual(10);
    expect(await count(pgKz, "public.auth_rate where scope = 'host_ip'")).toBe(0);
    // проверка кода с того же IP тоже упирается в общий лимит
    const v = await request(() => verifyPOST(post("/api/auth/verify", { email: mail(), code: "123456" })));
    expect(v.status).toBe(429);
  });

  it("хостов регионов нет — общего лимита нет (вход всегда здесь, хватает своих лимитов)", async () => {
    delete process.env.REGION_HOSTS;
    hdr.ip = "203.0.113.51";
    const before = await count(pgEu, "public.auth_rate where scope = 'host_ip'");
    expect((await request(() => codePOST(post("/api/auth/code", { email: mail(), purpose: "login" })))).status).toBe(202);
    expect(await count(pgEu, "public.auth_rate where scope = 'host_ip'")).toBe(before);
  });
});
