// Т15 (#1170): мок-провайдер OIDC для e2e «Google → кабинет» — маленький локальный сервер: token endpoint и JWKS.
// Сайт e2e ходит на него вместо Google, когда задан GOOGLE_OIDC_MOCK_ORIGIN (e2e/env.ts → E2E_GOOGLE_ENV; в Production не работает,
// lib/auth/google.ts → googleEndpoints). Адрес входа для браузера остаётся Google: тест читает его из Location ручки старта и
// «возвращает» человека на callback сам.
//
// Что проверяет мок (как настоящий провайдер): код выдан тестом и одноразовый; client_id, client_secret и redirect_uri те же, что в
// запросе авторизации; code_verifier подходит к code_challenge (PKCE S256). id_token подписан RS256 ключом из /jwks (ключ — на запуск),
// nonce, aud, iss, exp — по claim-ам, которые задал тест. Сервер слушает только 127.0.0.1.
import { createHash, createSign, generateKeyPairSync, randomBytes } from "node:crypto";
import http from "node:http";
import type { AddressInfo } from "node:net";

export interface OidcClaims {
  email: string;
  /** Идентификатор Google-аккаунта (стабильный; открытым в базу не попадает). */
  sub: string;
  /** Google Workspace: домен организации (claim hd). */
  hd?: string;
  emailVerified?: boolean;
  /** Подменить nonce / aud / срок — проверки «чужой id_token». */
  nonce?: string;
  aud?: string;
  expiresInSec?: number;
}

interface Issued {
  clientId: string;
  redirectUri: string;
  challenge: string;
  nonce: string;
  claims: OidcClaims;
  used: boolean;
}

export interface OidcExchange {
  code: string;
  ok: boolean;
  /** Что именно не сошлось (только для сообщений теста): client_secret / redirect_uri / code_verifier / code. */
  why: string | null;
}

export interface OidcMock {
  origin: string;
  /** Что вернул бы настоящий провайдер после «Войти»: код для callback. По адресу авторизации (Location старта) берём client_id, redirect_uri, nonce, PKCE. */
  issueCode(authorizeUrl: URL, claims: OidcClaims): string;
  /** Обмены кода на токен, в порядке прихода. */
  exchanges: OidcExchange[];
  close(): Promise<void>;
}

const b64url = (b: Buffer | string) => Buffer.from(b).toString("base64url");

export async function startOidcMock(o: { port: number; clientSecret: string }): Promise<OidcMock> {
  const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const jwk = { ...publicKey.export({ format: "jwk" }), kid: `e2e-oidc-${randomBytes(4).toString("hex")}`, alg: "RS256", use: "sig" };
  const codes = new Map<string, Issued>();
  const exchanges: OidcExchange[] = [];

  const idToken = (i: Issued): string => {
    const now = Math.floor(Date.now() / 1000);
    const c = i.claims;
    const head = b64url(JSON.stringify({ alg: "RS256", kid: jwk.kid, typ: "JWT" }));
    const body = b64url(
      JSON.stringify({
        iss: "https://accounts.google.com",
        azp: i.clientId,
        aud: c.aud ?? i.clientId,
        sub: c.sub,
        email: c.email,
        email_verified: c.emailVerified ?? true,
        ...(c.hd ? { hd: c.hd } : {}),
        nonce: c.nonce ?? i.nonce,
        iat: now,
        exp: now + (c.expiresInSec ?? 3600),
      }),
    );
    const sig = createSign("RSA-SHA256").update(`${head}.${body}`).sign(privateKey);
    return `${head}.${body}.${b64url(sig)}`;
  };

  const server = http.createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    const send = (status: number, body: unknown, extra: Record<string, string> = {}) => {
      res.writeHead(status, { "content-type": "application/json", "cache-control": "no-store", ...extra });
      res.end(JSON.stringify(body));
    };
    if (req.method === "GET" && url.pathname === "/jwks") return send(200, { keys: [jwk] }, { "cache-control": "public, max-age=3600" });
    if (req.method === "POST" && url.pathname === "/token") {
      let raw = "";
      req.on("data", (d: Buffer) => (raw += d.toString("utf8")));
      req.on("end", () => {
        const f = new URLSearchParams(raw);
        const code = f.get("code") ?? "";
        const i = codes.get(code);
        let why: string | null = null;
        if (f.get("grant_type") !== "authorization_code" || !i || i.used) why = "code";
        else if (f.get("client_id") !== i.clientId || f.get("client_secret") !== o.clientSecret) why = "client_secret";
        else if (f.get("redirect_uri") !== i.redirectUri) why = "redirect_uri";
        else if (b64url(createHash("sha256").update(f.get("code_verifier") ?? "", "ascii").digest()) !== i.challenge) why = "code_verifier";
        exchanges.push({ code, ok: why === null, why });
        if (why || !i) return send(400, { error: "invalid_grant" });
        i.used = true;
        send(200, { access_token: "e2e-access", token_type: "Bearer", expires_in: 3600, id_token: idToken(i) });
      });
      return;
    }
    send(404, { error: "not_found" });
  });
  await new Promise<void>((ok, bad) => {
    server.once("error", bad);
    server.listen(o.port, "127.0.0.1", ok);
  });

  return {
    origin: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    exchanges,
    issueCode(authorize, claims) {
      const q = authorize.searchParams;
      const code = `e2e-code-${randomBytes(9).toString("hex")}`;
      codes.set(code, {
        clientId: q.get("client_id") ?? "",
        redirectUri: q.get("redirect_uri") ?? "",
        challenge: q.get("code_challenge") ?? "",
        nonce: q.get("nonce") ?? "",
        claims,
        used: false,
      });
      return code;
    },
    close: () => new Promise<void>((ok) => (server.closeAllConnections(), server.close(() => ok()))),
  };
}
