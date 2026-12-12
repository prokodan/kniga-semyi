// S1г: вход через Google на моке Google — JWKS, подпись, просрочка, чужой aud, email_verified=false, nonce, PKCE, state.
// Сеть не нужна: ключи RSA создаются в тесте, JWKS и token endpoint — подменный fetch.
import { createSign, generateKeyPairSync, type KeyObject } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  GOOGLE_CALLBACK_PATH,
  GOOGLE_CONFIRM_TTL_MS,
  GOOGLE_FLOW_TTL_MS,
  GOOGLE_JWKS_URL,
  GOOGLE_TOKEN_URL,
  GoogleKeys,
  authorizeUrl,
  exchangeCode,
  googleEndpoints,
  googleOwnsEmail,
  googleRedirectUri,
  jwksTtlMs,
  openConfirm,
  openFlow,
  parseGoogleEnv,
  pkceChallenge,
  randomToken,
  sameValue,
  sealConfirm,
  sealFlow,
  verifyIdToken,
  verifyIdTokenWithKey,
  type FetchFn,
  type Jwk,
} from "./google";

const CLIENT = "123-abc.apps.googleusercontent.com";
const NONCE = "nonce-0123456789abcdef";
const NOW = Date.parse("2027-01-10T08:00:00Z");
const sec = (ms: number) => Math.floor(ms / 1000);

function rsa(kid: string): { priv: KeyObject; jwk: Jwk } {
  const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const jwk = { ...(publicKey.export({ format: "jwk" }) as Jwk), kid, alg: "RS256", use: "sig" };
  return { priv: privateKey, jwk };
}

const A = rsa("kid-a");
const B = rsa("kid-b");

function sign(claims: Record<string, unknown>, o: { key?: KeyObject; kid?: string; alg?: string } = {}): string {
  const h = Buffer.from(JSON.stringify({ alg: o.alg ?? "RS256", kid: o.kid ?? "kid-a", typ: "JWT" })).toString("base64url");
  const p = Buffer.from(JSON.stringify(claims)).toString("base64url");
  const s = createSign("RSA-SHA256").update(`${h}.${p}`).sign(o.key ?? A.priv).toString("base64url");
  return `${h}.${p}.${s}`;
}

const good = (over: Record<string, unknown> = {}) => ({
  iss: "https://accounts.google.com",
  azp: CLIENT,
  aud: CLIENT,
  sub: "10769150350006150715113082367",
  email: "Anna.Kim@Gmail.com",
  email_verified: true,
  nonce: NONCE,
  iat: sec(NOW) - 10,
  exp: sec(NOW) + 3590,
  ...over,
});

const opts = { clientId: CLIENT, nonce: NONCE, now: NOW };

function jwksFetch(sets: Jwk[][], calls: string[] = []): FetchFn {
  let i = 0;
  return async (url) => {
    calls.push(url);
    const keys = sets[Math.min(i++, sets.length - 1)];
    return new Response(JSON.stringify({ keys }), { status: 200, headers: { "cache-control": "public, max-age=21600" } });
  };
}

describe("id_token Google: подпись и поля", () => {
  it("верный токен → почта (нормализованная) и sub", () => {
    const r = verifyIdTokenWithKey(sign(good()), A.jwk, opts);
    expect(r).toEqual({ ok: true, identity: { email: "anna.kim@gmail.com", sub: "10769150350006150715113082367", hd: null } });
  });

  it("Т14 (#1171): claim hd (Google Workspace) — в identity, домен в нижнем регистре; пустой hd — как нет", () => {
    const ws = verifyIdTokenWithKey(sign(good({ email: "a.kim@school.kz", hd: "School.KZ" })), A.jwk, opts);
    expect(ws).toMatchObject({ ok: true, identity: { email: "a.kim@school.kz", hd: "school.kz" } });
    const empty = verifyIdTokenWithKey(sign(good({ email: "a.kim@mail.ru", hd: " " })), A.jwk, opts);
    expect(empty).toMatchObject({ ok: true, identity: { hd: null } });
  });

  it("iss без схемы (accounts.google.com) тоже Google", () => {
    expect(verifyIdTokenWithKey(sign(good({ iss: "accounts.google.com" })), A.jwk, opts).ok).toBe(true);
  });

  it("подпись другим ключом с тем же kid — bad_signature", () => {
    expect(verifyIdTokenWithKey(sign(good(), { key: B.priv }), A.jwk, opts)).toEqual({ ok: false, error: "bad_signature" });
  });

  it("подменённое тело (почта) при старой подписи — bad_signature", () => {
    const [h, , s] = sign(good()).split(".");
    const p = Buffer.from(JSON.stringify(good({ email: "victim@gmail.com" }))).toString("base64url");
    expect(verifyIdTokenWithKey(`${h}.${p}.${s}`, A.jwk, opts)).toEqual({ ok: false, error: "bad_signature" });
  });

  it("alg none / HS256 — отказ до подписи", () => {
    expect(verifyIdTokenWithKey(sign(good(), { alg: "none" }), A.jwk, opts)).toEqual({ ok: false, error: "alg" });
    expect(verifyIdTokenWithKey(sign(good(), { alg: "HS256" }), A.jwk, opts)).toEqual({ ok: false, error: "alg" });
  });

  it("просрочен (exp + 60 с допуска прошли) — expired; в пределах допуска — ещё годен", () => {
    expect(verifyIdTokenWithKey(sign(good({ exp: sec(NOW) - 61 })), A.jwk, opts)).toEqual({ ok: false, error: "expired" });
    expect(verifyIdTokenWithKey(sign(good({ exp: sec(NOW) - 30 })), A.jwk, opts).ok).toBe(true);
    expect(verifyIdTokenWithKey(sign(good({ exp: undefined })), A.jwk, opts)).toEqual({ ok: false, error: "expired" });
  });

  it("выдан в будущем (iat > now + 60 с) — not_yet", () => {
    expect(verifyIdTokenWithKey(sign(good({ iat: sec(NOW) + 600 })), A.jwk, opts)).toEqual({ ok: false, error: "not_yet" });
  });

  it("чужой aud / azp — bad_aud", () => {
    expect(verifyIdTokenWithKey(sign(good({ aud: "other.apps.googleusercontent.com", azp: "other.apps.googleusercontent.com" })), A.jwk, opts)).toEqual({
      ok: false,
      error: "bad_aud",
    });
    expect(verifyIdTokenWithKey(sign(good({ azp: "other.apps.googleusercontent.com" })), A.jwk, opts)).toEqual({ ok: false, error: "bad_aud" });
    // aud — список: наш client_id в нём и azp наш — годен; azp чужой — нет
    expect(verifyIdTokenWithKey(sign(good({ aud: [CLIENT, "x"] })), A.jwk, opts).ok).toBe(true);
    expect(verifyIdTokenWithKey(sign(good({ aud: [CLIENT, "x"], azp: "x" })), A.jwk, opts)).toEqual({ ok: false, error: "bad_aud" });
  });

  it("чужой iss — bad_iss", () => {
    expect(verifyIdTokenWithKey(sign(good({ iss: "https://evil.example" })), A.jwk, opts)).toEqual({ ok: false, error: "bad_iss" });
  });

  it("nonce не наш или нет — bad_nonce (повтор чужого id_token)", () => {
    expect(verifyIdTokenWithKey(sign(good({ nonce: "other" })), A.jwk, opts)).toEqual({ ok: false, error: "bad_nonce" });
    expect(verifyIdTokenWithKey(sign(good({ nonce: undefined })), A.jwk, opts)).toEqual({ ok: false, error: "bad_nonce" });
  });

  it("email_verified=false / нет — email_unverified; строка \"true\" — годится", () => {
    expect(verifyIdTokenWithKey(sign(good({ email_verified: false })), A.jwk, opts)).toEqual({ ok: false, error: "email_unverified" });
    expect(verifyIdTokenWithKey(sign(good({ email_verified: undefined })), A.jwk, opts)).toEqual({ ok: false, error: "email_unverified" });
    expect(verifyIdTokenWithKey(sign(good({ email_verified: "true" })), A.jwk, opts).ok).toBe(true);
  });

  it("нет почты или не почта — no_email", () => {
    expect(verifyIdTokenWithKey(sign(good({ email: undefined })), A.jwk, opts)).toEqual({ ok: false, error: "no_email" });
    expect(verifyIdTokenWithKey(sign(good({ email: "не почта" })), A.jwk, opts)).toEqual({ ok: false, error: "no_email" });
  });

  it("мусор вместо токена — malformed", () => {
    expect(verifyIdTokenWithKey("a.b", A.jwk, opts)).toEqual({ ok: false, error: "malformed" });
    expect(verifyIdTokenWithKey("a.b.c!", A.jwk, opts)).toEqual({ ok: false, error: "malformed" });
  });
});

describe("JWKS Google: кэш и смена ключей", () => {
  it("ключ по kid из JWKS; повторный запрос — из кэша", async () => {
    const calls: string[] = [];
    const keys = new GoogleKeys(jwksFetch([[A.jwk]], calls), () => NOW);
    expect(await verifyIdToken(sign(good()), keys, opts)).toMatchObject({ ok: true });
    expect(await verifyIdToken(sign(good()), keys, opts)).toMatchObject({ ok: true });
    expect(calls).toEqual([GOOGLE_JWKS_URL]);
  });

  it("неизвестный kid → перечитать JWKS (Google сменил ключи), но не чаще раза в минуту", async () => {
    let t = NOW;
    const calls: string[] = [];
    const keys = new GoogleKeys(jwksFetch([[A.jwk], [A.jwk, B.jwk]], calls), () => t);
    expect(await verifyIdToken(sign(good()), keys, opts)).toMatchObject({ ok: true });
    // сразу после загрузки — kid-b неизвестен, перечитывать рано
    expect(await verifyIdToken(sign(good(), { key: B.priv, kid: "kid-b" }), keys, opts)).toEqual({ ok: false, error: "unknown_kid" });
    t += 61_000;
    expect(await verifyIdToken(sign(good(), { key: B.priv, kid: "kid-b" }), keys, { ...opts, now: t })).toMatchObject({ ok: true });
    expect(calls).toHaveLength(2);
  });

  it("срок кэша — из Cache-Control max-age (не больше суток), без него — час", () => {
    expect(jwksTtlMs("public, max-age=21600, must-revalidate")).toBe(21_600_000);
    expect(jwksTtlMs(null)).toBe(3_600_000);
    expect(jwksTtlMs("max-age=999999")).toBe(24 * 3_600_000);
  });

  it("сеть упала — неизвестный kid, без исключения", async () => {
    const keys = new GoogleKeys(async () => {
      throw new Error("offline");
    }, () => NOW);
    expect(await verifyIdToken(sign(good()), keys, opts)).toEqual({ ok: false, error: "unknown_kid" });
  });
});

describe("обмен кода (token endpoint) на моке", () => {
  it("POST с code_verifier, client_secret и тем же redirect_uri → id_token", async () => {
    let seen: { url: string; body: URLSearchParams } | null = null;
    const fetchFn: FetchFn = async (url, init) => {
      seen = { url, body: new URLSearchParams(String(init?.body)) };
      return Response.json({ access_token: "x", id_token: "h.p.s", token_type: "Bearer" });
    };
    const r = await exchangeCode(fetchFn, { clientId: CLIENT, clientSecret: "sec", code: "4/0Ab", verifier: "v".repeat(43), redirectUri: "https://k.example/api/auth/google/callback" });
    expect(r).toEqual({ ok: true, idToken: "h.p.s" });
    expect(seen!.url).toBe(GOOGLE_TOKEN_URL);
    expect(Object.fromEntries(seen!.body)).toEqual({
      grant_type: "authorization_code",
      code: "4/0Ab",
      client_id: CLIENT,
      client_secret: "sec",
      redirect_uri: "https://k.example/api/auth/google/callback",
      code_verifier: "v".repeat(43),
    });
  });

  it("ошибка Google (400 invalid_grant), сеть, ответ без id_token — вид ошибки без тела ответа", async () => {
    const i = { clientId: CLIENT, clientSecret: "s", code: "c", verifier: "v", redirectUri: "https://k.example/cb" };
    expect(await exchangeCode(async () => Response.json({ error: "invalid_grant" }, { status: 400 }), i)).toEqual({ ok: false, error: "token_http" });
    expect(
      await exchangeCode(async () => {
        throw new Error("net");
      }, i),
    ).toEqual({ ok: false, error: "token_network" });
    expect(await exchangeCode(async () => Response.json({ access_token: "x" }), i)).toEqual({ ok: false, error: "no_id_token" });
  });
});

describe("PKCE, state, nonce, cookie хода входа", () => {
  it("S256 — пример из RFC 7636 (приложение B)", () => {
    expect(pkceChallenge("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk")).toBe("E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM");
    expect(randomToken()).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(randomToken()).not.toBe(randomToken());
  });

  it("адрес Google: code + S256, openid email, state, nonce, наш redirect_uri", () => {
    const u = new URL(authorizeUrl({ clientId: CLIENT, redirectUri: "https://k.example/api/auth/google/callback", state: "st", nonce: "nn", verifier: "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk" }));
    expect(u.origin + u.pathname).toBe("https://accounts.google.com/o/oauth2/v2/auth");
    expect(Object.fromEntries(u.searchParams)).toMatchObject({
      client_id: CLIENT,
      redirect_uri: "https://k.example/api/auth/google/callback",
      response_type: "code",
      scope: "openid email",
      state: "st",
      nonce: "nn",
      code_challenge: "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM",
      code_challenge_method: "S256",
    });
  });

  const pepper = "test-auth-pepper-0123456789abcdef";
  const flow = {
    state: "s".repeat(43),
    nonce: "n".repeat(43),
    verifier: "v".repeat(43),
    redirectUri: "https://k.example/api/auth/google/callback",
    purpose: "claim" as const,
    familyId: "8c9e3a52-0f5f-4a0e-9a7c-2b1d5c3e4f60",
    next: "/account",
    exp: NOW + GOOGLE_FLOW_TTL_MS,
  };

  it("запечатанная cookie: открывается тем же перцем до срока; в ней нет открытых полей", () => {
    const sealed = sealFlow(pepper, flow);
    expect(openFlow(pepper, sealed, NOW)).toEqual(flow);
    expect(sealed).not.toContain("k.example");
    expect(Buffer.from(sealed, "base64url").toString("latin1")).not.toContain(flow.familyId);
  });

  it("срок вышел, другой перец, подмена байта, мусор — null", () => {
    const sealed = sealFlow(pepper, flow);
    expect(openFlow(pepper, sealed, flow.exp)).toBeNull();
    expect(openFlow("other-pepper-0123456789abcdef0123", sealed, NOW)).toBeNull();
    const raw = Buffer.from(sealed, "base64url");
    raw[20] = raw[20]! ^ 1;
    expect(openFlow(pepper, raw.toString("base64url"), NOW)).toBeNull();
    expect(openFlow(pepper, "x", NOW)).toBeNull();
    expect(openFlow(pepper, null, NOW)).toBeNull();
  });

  it("state сравнивается целиком", () => {
    expect(sameValue("abc", "abc")).toBe(true);
    expect(sameValue("abc", "abd")).toBe(false);
    expect(sameValue("abc", null)).toBe(false);
  });
});

describe("redirect_uri только из APP_ORIGIN / хостов регионов", () => {
  const allowed = ["https://kniga.example.kz", "https://kniga-semyi-git-staging.vercel.app", "https://kz.kniga.example.kz", null];

  it("разрешённый origin → его callback", () => {
    expect(googleRedirectUri("https://kniga.example.kz", allowed, false)).toBe(`https://kniga.example.kz${GOOGLE_CALLBACK_PATH}`);
    expect(googleRedirectUri("https://kz.kniga.example.kz", allowed, false)).toBe(`https://kz.kniga.example.kz${GOOGLE_CALLBACK_PATH}`);
  });

  it("чужой хост (подставленный Host / x-forwarded-host), http, с логином — null", () => {
    expect(googleRedirectUri("https://evil.example", allowed, false)).toBeNull();
    expect(googleRedirectUri("http://kniga.example.kz", allowed, false)).toBeNull();
    expect(googleRedirectUri("https://user@kniga.example.kz", allowed, false)).toBeNull();
    expect(googleRedirectUri(null, allowed, false)).toBeNull();
  });

  it("localhost — только вне Production", () => {
    expect(googleRedirectUri("http://localhost:3000", allowed, true)).toBe(`http://localhost:3000${GOOGLE_CALLBACK_PATH}`);
    expect(googleRedirectUri("http://localhost:3000", allowed, false)).toBeNull();
  });
});

describe("окружение GOOGLE_*", () => {
  it("нужны оба: id и секрет", () => {
    expect(parseGoogleEnv({ GOOGLE_CLIENT_ID: CLIENT, GOOGLE_CLIENT_SECRET: "s" })).toEqual({ clientId: CLIENT, clientSecret: "s" });
    expect(parseGoogleEnv({ GOOGLE_CLIENT_ID: CLIENT })).toBeNull();
    expect(parseGoogleEnv({ GOOGLE_CLIENT_SECRET: "s" })).toBeNull();
    expect(parseGoogleEnv({ GOOGLE_CLIENT_ID: " ", GOOGLE_CLIENT_SECRET: "s" })).toBeNull();
  });
});

describe("Т15 (#1170): адреса token и JWKS — только Google, мок — лишь локальный и вне Production", () => {
  const google = { tokenUrl: GOOGLE_TOKEN_URL, jwksUrl: GOOGLE_JWKS_URL, mock: false };
  it("по умолчанию — Google", () => {
    expect(googleEndpoints({ production: false })).toEqual(google);
    expect(googleEndpoints({ mockOrigin: "  ", production: false })).toEqual(google);
  });
  it("локальный мок вне Production — token и jwks на нём", () => {
    for (const o of ["http://127.0.0.1:3002", "http://localhost:3002", "http://[::1]:3002/"]) {
      const e = googleEndpoints({ mockOrigin: o, production: false });
      expect(e.mock).toBe(true);
      expect(e.tokenUrl).toMatch(/^http:\/\/(127\.0\.0\.1|localhost|\[::1\]):3002\/token$/);
      expect(e.jwksUrl).toMatch(/:3002\/jwks$/);
    }
  });
  it("в Production переменная игнорируется — всегда Google", () => {
    expect(googleEndpoints({ mockOrigin: "http://127.0.0.1:3002", production: true })).toEqual(google);
  });
  it("чужой хост, https, путь, пароль и мусор — Google (токен не уйдёт на чужой адрес)", () => {
    for (const o of ["http://evil.example", "https://127.0.0.1:3002", "http://127.0.0.1.evil.example", "http://127.0.0.1:3002/x", "http://u:p@127.0.0.1:3002", "http://127.0.0.1:3002/?a=1", "ftp://127.0.0.1", "не адрес"]) {
      expect(googleEndpoints({ mockOrigin: o, production: false }), o).toEqual(google);
    }
  });
  it("exchangeCode ходит на заданный tokenUrl, без него — на Google", async () => {
    const urls: string[] = [];
    const fetchFn: FetchFn = async (url) => {
      urls.push(url);
      return Response.json({ id_token: "h.p.s" });
    };
    const i = { clientId: CLIENT, clientSecret: "s", code: "c", verifier: "v", redirectUri: "http://localhost:3000/api/auth/google/callback" };
    await exchangeCode(fetchFn, { ...i, tokenUrl: "http://127.0.0.1:3002/token" });
    await exchangeCode(fetchFn, i);
    expect(urls).toEqual(["http://127.0.0.1:3002/token", GOOGLE_TOKEN_URL]);
  });
});

describe("Т14 (#1171): кому Google-вход без кода", () => {
  it("Gmail и Googlemail, Workspace (hd) — Google хозяин почты; прочие почты — нет", () => {
    expect(googleOwnsEmail({ email: "anna.kim@gmail.com", hd: null })).toBe(true);
    expect(googleOwnsEmail({ email: "anna.kim@googlemail.com", hd: null })).toBe(true);
    expect(googleOwnsEmail({ email: "teacher@school.kz", hd: "school.kz" })).toBe(true);
    expect(googleOwnsEmail({ email: "anna@mail.ru", hd: null })).toBe(false);
    expect(googleOwnsEmail({ email: "anna@yandex.kz", hd: null })).toBe(false);
    // похожие домены — не Gmail
    expect(googleOwnsEmail({ email: "anna@gmail.com.evil.kz", hd: null })).toBe(false);
    expect(googleOwnsEmail({ email: "anna@notgmail.com", hd: null })).toBe(false);
  });

  const pepper = "test-auth-pepper-0123456789abcdef";
  const confirm = {
    email: "anna@mail.ru",
    subHash: "a".repeat(64),
    next: "/account",
    claim: null,
    devCode: null,
    exp: NOW + GOOGLE_CONFIRM_TTL_MS,
  };

  it("cookie подтверждения: открывается тем же перцем до срока; почты и HMAC открытым текстом нет", () => {
    const sealed = sealConfirm(pepper, confirm);
    expect(openConfirm(pepper, sealed, NOW)).toEqual(confirm);
    expect(sealed).not.toContain("mail.ru");
    expect(Buffer.from(sealed, "base64url").toString("latin1")).not.toContain("anna");
    const other = { ...confirm, claim: "other_region" as const, devCode: "123456" };
    expect(openConfirm(pepper, sealConfirm(pepper, other), NOW)).toEqual(other);
  });

  it("cookie подтверждения: срок вышел, другой перец, подмена байта, cookie хода входа вместо неё — null", () => {
    const sealed = sealConfirm(pepper, confirm);
    expect(openConfirm(pepper, sealed, confirm.exp)).toBeNull();
    expect(openConfirm("other-pepper-0123456789abcdef0123", sealed, NOW)).toBeNull();
    const raw = Buffer.from(sealed, "base64url");
    raw[20] = raw[20]! ^ 1;
    expect(openConfirm(pepper, raw.toString("base64url"), NOW)).toBeNull();
    // свой ключ и AAD: cookie хода входа не подходит как подтверждение
    const flow = sealFlow(pepper, {
      state: "s".repeat(43),
      nonce: "n".repeat(43),
      verifier: "v".repeat(43),
      redirectUri: "https://k.example/api/auth/google/callback",
      purpose: "login",
      familyId: null,
      next: "/account",
      exp: NOW + GOOGLE_FLOW_TTL_MS,
    });
    expect(openConfirm(pepper, flow, NOW)).toBeNull();
    expect(openConfirm(pepper, sealConfirm(pepper, { ...confirm, subHash: "не hmac" }), NOW)).toBeNull();
    expect(openConfirm(pepper, null, NOW)).toBeNull();
  });
});
