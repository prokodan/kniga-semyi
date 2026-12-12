// S1г (решение 28.11: вход — почта и Google, без SMS; флаг accounts_v1): «Войти через Google» — OAuth 2.0 / OpenID Connect,
// Authorization Code + PKCE (S256), без новых зависимостей: fetch + проверка подписи id_token ключами Google (JWKS, RS256,
// node:crypto). Чистый модуль без server-only и окружения — под тесты (сеть приходит снаружи: fetch).
//
// Правила:
//  • state (CSRF) и nonce (повтор id_token) — случайные, лежат в запечатанной cookie ks_google (AES-256-GCM, ключ из
//    AUTH_PEPPER, 10 минут, path /api/auth/google) вместе с code_verifier PKCE, redirect_uri, целью и next;
//  • redirect_uri — только `<origin>/api/auth/google/callback`, где origin — APP_ORIGIN / адрес сайта / хост региона
//    (REGION_HOSTS); http — только localhost и не в Production;
//  • id_token принимается, только если: alg RS256, kid есть в JWKS Google, подпись верна, iss — Google, aud — наш client_id
//    (azp — тоже наш, если aud — список), exp не прошёл (допуск 60 с), iat не из будущего, nonce — наш, email_verified = true;
//  • почта из Google → HMAC почты (lib/auth/core emailHmac) — тот же аккаунт, что у входа кодом на почту.
// В логи — только вид ошибки (`IdTokenError`), без почты, токенов и кода.
import { createCipheriv, createDecipheriv, createHash, createHmac, createPublicKey, randomBytes, timingSafeEqual, verify, type JsonWebKey } from "node:crypto";
import { isEmail, normalizeEmail } from "./core";

export const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
export const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
export const GOOGLE_JWKS_URL = "https://www.googleapis.com/oauth2/v3/certs";
export const GOOGLE_ISSUERS = ["https://accounts.google.com", "accounts.google.com"] as const;
export const GOOGLE_CALLBACK_PATH = "/api/auth/google/callback";
/** Cookie хода входа (state, nonce, verifier PKCE…): только ручкам /api/auth/google. */
export const GOOGLE_FLOW_COOKIE = "ks_google";
export const GOOGLE_FLOW_PATH = "/api/auth/google";
/** Сколько ждём возврата с Google: выбор аккаунта и согласие — минута-две. */
export const GOOGLE_FLOW_TTL_MS = 10 * 60_000;
/** Допуск расхождения часов для exp / iat id_token. */
export const CLOCK_SKEW_MS = 60_000;
/** JWKS без Cache-Control держим час, дольше суток — никогда. */
export const JWKS_DEFAULT_TTL_MS = 3600_000;
export const JWKS_MAX_TTL_MS = 24 * 3600_000;
/** Неизвестный kid (Google сменил ключи) — перечитать JWKS, но не чаще раза в минуту. */
export const JWKS_REFETCH_MIN_MS = 60_000;
/**
 * Т15 (#1170): адреса token endpoint и JWKS. По умолчанию — Google. Только для e2e: GOOGLE_OIDC_MOCK_ORIGIN — адрес локального
 * мок-сервера (e2e/oidc-mock.ts), тогда обмен кода и ключи берутся с него, а адрес входа для браузера остаётся Google.
 * Работает ТОЛЬКО вне Production и ТОЛЬКО для http://localhost | 127.0.0.1 | [::1] без пути и пароля; иначе — настоящий Google
 * (в Production переменная игнорируется, даже если её задали по ошибке).
 */
export const GOOGLE_MOCK_ORIGIN_ENV = "GOOGLE_OIDC_MOCK_ORIGIN";
export function googleEndpoints(src: { mockOrigin?: string | null; production: boolean }): { tokenUrl: string; jwksUrl: string; mock: boolean } {
  const real = { tokenUrl: GOOGLE_TOKEN_URL, jwksUrl: GOOGLE_JWKS_URL, mock: false };
  const raw = src.mockOrigin?.trim();
  if (src.production || !raw) return real;
  try {
    const u = new URL(raw);
    const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(u.hostname);
    if (u.protocol !== "http:" || !local || u.username || u.password || u.pathname !== "/" || u.search || u.hash) return real;
    return { tokenUrl: `${u.origin}/token`, jwksUrl: `${u.origin}/jwks`, mock: true };
  } catch {
    return real;
  }
}

/** Сеть к Google: дольше 10 с не ждём. */
export const GOOGLE_HTTP_TIMEOUT_MS = 10_000;

// ── окружение ──

export interface GoogleConfig {
  clientId: string;
  clientSecret: string;
}

/** GOOGLE_CLIENT_ID и GOOGLE_CLIENT_SECRET; нет одного из них — null (кнопки нет, ручки отвечают 404). */
export function parseGoogleEnv(src: { GOOGLE_CLIENT_ID?: string; GOOGLE_CLIENT_SECRET?: string }): GoogleConfig | null {
  const clientId = src.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = src.GOOGLE_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret || /\s/.test(clientId)) return null;
  return { clientId, clientSecret };
}

// ── redirect_uri ──

const LOCAL_HOST = /^(localhost|127\.0\.0\.1|\[::1\])$/;

/** Origin из строки: только https (http — localhost, если allowLocal); иначе null. */
function originOf(v: string | null | undefined, allowLocal: boolean): string | null {
  if (!v) return null;
  try {
    const u = new URL(v);
    if (u.username || u.password) return null;
    if (u.protocol === "https:") return u.origin;
    if (u.protocol === "http:" && allowLocal && LOCAL_HOST.test(u.hostname)) return u.origin;
    return null;
  } catch {
    return null;
  }
}

/**
 * redirect_uri для запроса с origin `requestOrigin`: только если этот origin — один из разрешённых (APP_ORIGIN, адрес сайта,
 * хосты регионов) или, вне Production, localhost. Иначе null: вход через Google с этого адреса не начинаем (Google всё равно
 * отверг бы незарегистрированный адрес, а cookie хода входа легла бы на чужой хост).
 */
export function googleRedirectUri(requestOrigin: string | null, allowed: readonly (string | null | undefined)[], allowLocal: boolean): string | null {
  const o = originOf(requestOrigin, allowLocal);
  if (!o) return null;
  const ok = allowed.some((a) => originOf(a, false) === o) || (allowLocal && LOCAL_HOST.test(new URL(o).hostname));
  return ok ? `${o}${GOOGLE_CALLBACK_PATH}` : null;
}

// ── PKCE, state, nonce ──

const b64url = (b: Buffer) => b.toString("base64url");

/** Случайная строка base64url (32 байта = 43 знака): state, nonce, code_verifier (RFC 7636: 43–128 знаков). */
export function randomToken(): string {
  return b64url(randomBytes(32));
}

/** code_challenge = BASE64URL(SHA256(code_verifier)) — метод S256. */
export function pkceChallenge(verifier: string): string {
  return b64url(createHash("sha256").update(verifier, "ascii").digest());
}

export type GooglePurpose = "login" | "claim";

/** Что лежит в запечатанной cookie хода входа. Токена ссылки семьи нет — только id семьи (claim). */
export interface GoogleFlow {
  state: string;
  nonce: string;
  verifier: string;
  redirectUri: string;
  purpose: GooglePurpose;
  familyId: string | null;
  next: string;
  exp: number;
}

const FLOW_AAD = Buffer.from("auth-google-flow/v1");
const flowKey = (pepper: string) => createHmac("sha256", pepper).update("auth-google-flow/v1").digest();

export function sealFlow(pepper: string, f: GoogleFlow): string {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", flowKey(pepper), iv);
  c.setAAD(FLOW_AAD);
  const json = JSON.stringify({ s: f.state, n: f.nonce, v: f.verifier, r: f.redirectUri, p: f.purpose, f: f.familyId, x: f.next, e: f.exp });
  const body = Buffer.concat([c.update(json, "utf8"), c.final()]);
  return b64url(Buffer.concat([iv, body, c.getAuthTag()]));
}

/** Открыть cookie хода входа. Подделка, другой перец, срок вышел — null. */
export function openFlow(pepper: string, sealed: string | null | undefined, now: number): GoogleFlow | null {
  try {
    if (!sealed || !/^[A-Za-z0-9_-]{40,4096}$/.test(sealed)) return null;
    const raw = Buffer.from(sealed, "base64url");
    if (raw.length < 12 + 16 + 2) return null;
    const d = createDecipheriv("aes-256-gcm", flowKey(pepper), raw.subarray(0, 12));
    d.setAAD(FLOW_AAD);
    d.setAuthTag(raw.subarray(raw.length - 16));
    const v = JSON.parse(Buffer.concat([d.update(raw.subarray(12, raw.length - 16)), d.final()]).toString("utf8")) as Record<string, unknown>;
    const str = (x: unknown) => (typeof x === "string" ? x : null);
    const [state, nonce, verifier, redirectUri, next] = [str(v.s), str(v.n), str(v.v), str(v.r), str(v.x)];
    if (!state || !nonce || !verifier || !redirectUri || !next || typeof v.e !== "number") return null;
    if (v.p !== "login" && v.p !== "claim") return null;
    if (v.e <= now) return null;
    return { state, nonce, verifier, redirectUri, purpose: v.p, familyId: str(v.f), next, exp: v.e };
  } catch {
    return null;
  }
}

// ── Т14 (#1171): «подтвердите почту один раз» ──

/** Cookie подтверждения: Google вошёл, ящик не на Google — ждём верный код на эту почту (/login → /api/auth/verify). */
export const GOOGLE_CONFIRM_COOKIE = "ks_google_confirm";
/** Как у кода на почту: пока живёт код, живёт и подтверждение. */
export const GOOGLE_CONFIRM_TTL_MS = 15 * 60_000;

/**
 * Что лежит в запечатанной cookie подтверждения (AES-256-GCM, ключ из AUTH_PEPPER): почта (для формы кода — та же, что у
 * Google; в адрес и логи не идёт), HMAC Google-аккаунта (открытого sub нет), куда вести после входа, итог привязки книги,
 * если её не будет (other_region), и код на экран — только там, где код и так показывается (адаптер dev, не Production).
 */
export interface GoogleConfirm {
  email: string;
  subHash: string;
  next: string;
  claim: "other_region" | null;
  devCode: string | null;
  exp: number;
}

const CONFIRM_AAD = Buffer.from("auth-google-confirm/v1");
const confirmKey = (pepper: string) => createHmac("sha256", pepper).update("auth-google-confirm/v1").digest();

export function sealConfirm(pepper: string, c: GoogleConfirm): string {
  const iv = randomBytes(12);
  const ci = createCipheriv("aes-256-gcm", confirmKey(pepper), iv);
  ci.setAAD(CONFIRM_AAD);
  const json = JSON.stringify({ m: c.email, h: c.subHash, x: c.next, c: c.claim, d: c.devCode, e: c.exp });
  const body = Buffer.concat([ci.update(json, "utf8"), ci.final()]);
  return b64url(Buffer.concat([iv, body, ci.getAuthTag()]));
}

/** Открыть cookie подтверждения. Подделка, другой перец, срок вышел — null. */
export function openConfirm(pepper: string, sealed: string | null | undefined, now: number): GoogleConfirm | null {
  try {
    if (!sealed || !/^[A-Za-z0-9_-]{40,4096}$/.test(sealed)) return null;
    const raw = Buffer.from(sealed, "base64url");
    if (raw.length < 12 + 16 + 2) return null;
    const d = createDecipheriv("aes-256-gcm", confirmKey(pepper), raw.subarray(0, 12));
    d.setAAD(CONFIRM_AAD);
    d.setAuthTag(raw.subarray(raw.length - 16));
    const v = JSON.parse(Buffer.concat([d.update(raw.subarray(12, raw.length - 16)), d.final()]).toString("utf8")) as Record<string, unknown>;
    const str = (x: unknown) => (typeof x === "string" && x ? x : null);
    const [email, subHash, next] = [str(v.m), str(v.h), str(v.x)];
    if (!email || !subHash || !/^[0-9a-f]{64}$/.test(subHash) || !next || typeof v.e !== "number" || v.e <= now) return null;
    return { email, subHash, next, claim: v.c === "other_region" ? "other_region" : null, devCode: str(v.d), exp: v.e };
  } catch {
    return null;
  }
}

/** Сравнение секретов за постоянное время (state, nonce). */
export function sameValue(a: string | null | undefined, b: string | null | undefined): boolean {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const x = Buffer.from(a, "utf8");
  const y = Buffer.from(b, "utf8");
  return x.length === y.length && timingSafeEqual(x, y);
}

/** Адрес Google для входа: scope openid email, code + PKCE S256, state, nonce; выбор аккаунта — всегда. */
export function authorizeUrl(i: { clientId: string; redirectUri: string; state: string; nonce: string; verifier: string }): string {
  const q = new URLSearchParams({
    client_id: i.clientId,
    redirect_uri: i.redirectUri,
    response_type: "code",
    scope: "openid email",
    state: i.state,
    nonce: i.nonce,
    code_challenge: pkceChallenge(i.verifier),
    code_challenge_method: "S256",
    prompt: "select_account",
  });
  return `${GOOGLE_AUTH_URL}?${q.toString()}`;
}

// ── обмен кода на id_token ──

export type FetchFn = (url: string, init?: RequestInit) => Promise<Response>;

export type ExchangeResult = { ok: true; idToken: string } | { ok: false; error: "token_http" | "token_network" | "no_id_token" };

/** POST token endpoint: code + code_verifier + client_secret. Ответ Google в лог не пишем (в нём токены). */
export async function exchangeCode(
  fetchFn: FetchFn,
  i: { clientId: string; clientSecret: string; code: string; verifier: string; redirectUri: string; tokenUrl?: string },
): Promise<ExchangeResult> {
  let res: Response;
  try {
    res = await fetchFn(i.tokenUrl ?? GOOGLE_TOKEN_URL, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded", accept: "application/json" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code: i.code,
        client_id: i.clientId,
        client_secret: i.clientSecret,
        redirect_uri: i.redirectUri,
        code_verifier: i.verifier,
      }).toString(),
      signal: AbortSignal.timeout(GOOGLE_HTTP_TIMEOUT_MS),
      cache: "no-store",
    });
  } catch {
    return { ok: false, error: "token_network" };
  }
  if (!res.ok) return { ok: false, error: "token_http" };
  const data = (await res.json().catch(() => null)) as { id_token?: unknown } | null;
  return typeof data?.id_token === "string" ? { ok: true, idToken: data.id_token } : { ok: false, error: "no_id_token" };
}

// ── JWKS ──

export interface Jwk extends JsonWebKey {
  kid?: string;
  kty?: string;
  alg?: string;
  use?: string;
}

/** max-age из Cache-Control (Google отдаёт ~6 ч); нет — час; больше суток — сутки. */
export function jwksTtlMs(cacheControl: string | null): number {
  const m = /max-age=(\d+)/i.exec(cacheControl ?? "");
  if (!m) return JWKS_DEFAULT_TTL_MS;
  return Math.min(JWKS_MAX_TTL_MS, Math.max(60_000, Number(m[1]) * 1000));
}

/** Ключи Google с кэшем: по сроку из Cache-Control; неизвестный kid — перечитать (не чаще раза в минуту). */
export class GoogleKeys {
  private keys: Jwk[] | null = null;
  private until = 0;
  private fetchedAt = -Infinity;

  constructor(
    private fetchFn: FetchFn,
    private now: () => number = Date.now,
    private url = GOOGLE_JWKS_URL,
  ) {}

  private async load(): Promise<Jwk[] | null> {
    const at = this.now();
    this.fetchedAt = at;
    try {
      const res = await this.fetchFn(this.url, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(GOOGLE_HTTP_TIMEOUT_MS), cache: "no-store" });
      if (!res.ok) return this.keys;
      const data = (await res.json()) as { keys?: unknown };
      const keys = Array.isArray(data?.keys) ? (data.keys as Jwk[]).filter((k) => k && k.kty === "RSA" && typeof k.kid === "string") : [];
      if (keys.length === 0) return this.keys;
      this.keys = keys;
      this.until = at + jwksTtlMs(res.headers.get("cache-control"));
      return keys;
    } catch {
      return this.keys; // сеть — оставляем прежние ключи (если были)
    }
  }

  /** Ключ по kid или null. */
  async key(kid: string): Promise<Jwk | null> {
    const now = this.now();
    if (!this.keys || now >= this.until) await this.load();
    let k = this.keys?.find((x) => x.kid === kid) ?? null;
    if (!k && now - this.fetchedAt >= JWKS_REFETCH_MIN_MS) {
      await this.load();
      k = this.keys?.find((x) => x.kid === kid) ?? null;
    }
    return k;
  }
}

// ── id_token ──

export type IdTokenError =
  | "malformed"
  | "alg"
  | "unknown_kid"
  | "bad_signature"
  | "bad_iss"
  | "bad_aud"
  | "expired"
  | "not_yet"
  | "bad_nonce"
  | "no_email"
  | "email_unverified";

export interface GoogleIdentity {
  /** Нормализованная почта (lib/auth/core normalizeEmail). Только в память запроса — в логи и базу не идёт. */
  email: string;
  sub: string;
  /** Т14 (#1171): домен Google Workspace (claim hd) — есть только у аккаунтов организации; иначе null. */
  hd: string | null;
}

/** Т14 (#1171): почтовые домены, где ящик — сам Google-аккаунт. */
export const GOOGLE_MAIL_DOMAINS = ["gmail.com", "googlemail.com"] as const;

/**
 * Т14 (#1171, решение Данила 12.12): Google — хозяин этой почты, его email_verified значит «ящик принадлежит этому
 * Google-аккаунту сейчас»: @gmail.com / @googlemail.com или аккаунт Google Workspace (claim hd — так советует сам Google:
 * developers.google.com/identity/gsi/web/guides/verify-google-id-token). Для остальных почт email_verified — «проверено
 * когда-то» (ящик мог сменить хозяина) — при первом входе через Google нужен код на почту.
 */
export function googleOwnsEmail(id: Pick<GoogleIdentity, "email" | "hd">): boolean {
  const domain = id.email.split("@")[1] ?? "";
  return (GOOGLE_MAIL_DOMAINS as readonly string[]).includes(domain) || Boolean(id.hd);
}

function part(s: string): Record<string, unknown> | null {
  try {
    const v: unknown = JSON.parse(Buffer.from(s, "base64url").toString("utf8"));
    return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** Заголовок id_token (alg, kid) без проверки — чтобы найти ключ. */
export function idTokenHeader(jwt: string): { alg: string; kid: string } | null {
  const segs = jwt.split(".");
  if (segs.length !== 3 || !segs.every((s) => /^[A-Za-z0-9_-]+$/.test(s))) return null;
  const h = part(segs[0]!);
  return h && typeof h.alg === "string" && typeof h.kid === "string" ? { alg: h.alg, kid: h.kid } : null;
}

/** Проверить id_token ключом `key` (JWK из JWKS Google). Всё, что не сошлось, — вид ошибки; почта — только при успехе. */
export function verifyIdTokenWithKey(
  jwt: string,
  key: Jwk,
  o: { clientId: string; nonce: string; now: number },
): { ok: true; identity: GoogleIdentity } | { ok: false; error: IdTokenError } {
  const h = idTokenHeader(jwt);
  if (!h) return { ok: false, error: "malformed" };
  if (h.alg !== "RS256" || (key.alg && key.alg !== "RS256") || key.kty !== "RSA") return { ok: false, error: "alg" };
  if (key.kid !== h.kid) return { ok: false, error: "unknown_kid" };
  const [hs, ps, ss] = jwt.split(".") as [string, string, string];
  let good = false;
  try {
    const pub = createPublicKey({ key: { kty: "RSA", n: key.n, e: key.e }, format: "jwk" });
    good = verify("RSA-SHA256", Buffer.from(`${hs}.${ps}`, "ascii"), pub, Buffer.from(ss, "base64url"));
  } catch {
    good = false;
  }
  if (!good) return { ok: false, error: "bad_signature" };
  const c = part(ps);
  if (!c) return { ok: false, error: "malformed" };
  if (!GOOGLE_ISSUERS.includes(c.iss as (typeof GOOGLE_ISSUERS)[number])) return { ok: false, error: "bad_iss" };
  const aud = c.aud;
  const audOk = typeof aud === "string" ? aud === o.clientId : Array.isArray(aud) && aud.includes(o.clientId) && c.azp === o.clientId;
  if (!audOk || (c.azp !== undefined && c.azp !== o.clientId)) return { ok: false, error: "bad_aud" };
  if (typeof c.exp !== "number" || c.exp * 1000 + CLOCK_SKEW_MS <= o.now) return { ok: false, error: "expired" };
  if (typeof c.iat === "number" && c.iat * 1000 - CLOCK_SKEW_MS > o.now) return { ok: false, error: "not_yet" };
  if (!sameValue(typeof c.nonce === "string" ? c.nonce : null, o.nonce)) return { ok: false, error: "bad_nonce" };
  const email = typeof c.email === "string" ? normalizeEmail(c.email) : "";
  if (!email || !isEmail(email)) return { ok: false, error: "no_email" };
  if (c.email_verified !== true && c.email_verified !== "true") return { ok: false, error: "email_unverified" };
  if (typeof c.sub !== "string" || !c.sub) return { ok: false, error: "malformed" };
  const hd = typeof c.hd === "string" && c.hd.trim() ? c.hd.trim().toLowerCase() : null;
  return { ok: true, identity: { email, sub: c.sub, hd } };
}

/** Проверить id_token ключами Google (kid → JWKS с кэшем). */
export async function verifyIdToken(
  jwt: string,
  keys: Pick<GoogleKeys, "key">,
  o: { clientId: string; nonce: string; now: number },
): Promise<{ ok: true; identity: GoogleIdentity } | { ok: false; error: IdTokenError }> {
  const h = idTokenHeader(jwt);
  if (!h) return { ok: false, error: "malformed" };
  if (h.alg !== "RS256") return { ok: false, error: "alg" };
  const key = await keys.key(h.kid);
  if (!key) return { ok: false, error: "unknown_kid" };
  return verifyIdTokenWithKey(jwt, key, o);
}
