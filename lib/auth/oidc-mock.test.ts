// Т15 (#1170): мок-провайдер OIDC из e2e (e2e/oidc-mock.ts) работает с настоящим кодом входа: exchangeCode → tokenUrl мока,
// GoogleKeys → jwksUrl мока, verifyIdToken проверяет подпись RS256 его ключом. Так e2e-спек опирается на проверенный мок,
// а ошибки мока (PKCE, client_secret, redirect_uri, одноразовый код) видны здесь, без браузера.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startOidcMock, type OidcMock } from "../../e2e/oidc-mock";
import { authorizeUrl, exchangeCode, googleEndpoints, GoogleKeys, pkceChallenge, verifyIdToken } from "./google";

const CLIENT = "e2e-client.apps.googleusercontent.com";
const SECRET = "e2e-google-secret-not-a-secret";
const REDIRECT = "http://localhost:3000/api/auth/google/callback";

let mock: OidcMock;
beforeAll(async () => {
  mock = await startOidcMock({ port: 0, clientSecret: SECRET });
});
afterAll(async () => {
  await mock.close();
});

const flow = () => ({ state: "s".repeat(43), nonce: "n".repeat(43), verifier: "v".repeat(43) });

function setup() {
  const f = flow();
  const authorize = new URL(authorizeUrl({ clientId: CLIENT, redirectUri: REDIRECT, ...f }));
  const ep = googleEndpoints({ mockOrigin: mock.origin, production: false });
  return { f, authorize, ep, keys: new GoogleKeys((u, i) => fetch(u, i), Date.now, ep.jwksUrl) };
}
const exchange = (code: string, f: ReturnType<typeof flow>, tokenUrl: string, over: Partial<{ clientSecret: string; redirectUri: string; verifier: string }> = {}) =>
  exchangeCode((u, i) => fetch(u, i), { clientId: CLIENT, clientSecret: SECRET, code, verifier: f.verifier, redirectUri: REDIRECT, tokenUrl, ...over });

describe("мок OIDC для e2e (token endpoint + JWKS)", () => {
  it("код → id_token → подпись по JWKS мока → почта и sub; hd пробрасывается", async () => {
    const { f, authorize, ep, keys } = setup();
    expect(ep.mock).toBe(true);
    const code = mock.issueCode(authorize, { email: "Anna.Kim@Mail.ru", sub: "sub-1", hd: "mail.ru" });
    const ex = await exchange(code, f, ep.tokenUrl);
    expect(ex.ok).toBe(true);
    if (!ex.ok) return;
    const v = await verifyIdToken(ex.idToken, keys, { clientId: CLIENT, nonce: f.nonce, now: Date.now() });
    expect(v).toMatchObject({ ok: true, identity: { email: "anna.kim@mail.ru", sub: "sub-1", hd: "mail.ru" } });
    expect(mock.exchanges.at(-1)).toMatchObject({ ok: true, why: null });
  });

  it("код одноразовый; чужой client_secret, redirect_uri и code_verifier (PKCE) — отказ с причиной", async () => {
    const { f, authorize, ep } = setup();
    const code = mock.issueCode(authorize, { email: "a@gmail.com", sub: "s" });
    expect(await exchange(code, f, ep.tokenUrl, { clientSecret: "x" })).toEqual({ ok: false, error: "token_http" });
    expect(mock.exchanges.at(-1)?.why).toBe("client_secret");
    expect(await exchange(code, f, ep.tokenUrl, { redirectUri: "http://localhost:3000/другой" })).toEqual({ ok: false, error: "token_http" });
    expect(mock.exchanges.at(-1)?.why).toBe("redirect_uri");
    expect(await exchange(code, f, ep.tokenUrl, { verifier: "x".repeat(43) })).toEqual({ ok: false, error: "token_http" });
    expect(mock.exchanges.at(-1)?.why).toBe("code_verifier");
    expect(pkceChallenge(f.verifier)).toBe(authorize.searchParams.get("code_challenge"));
    expect((await exchange(code, f, ep.tokenUrl)).ok).toBe(true);
    expect(await exchange(code, f, ep.tokenUrl)).toEqual({ ok: false, error: "token_http" }); // повтор
    expect(mock.exchanges.at(-1)?.why).toBe("code");
    expect(await exchange("не-выданный", f, ep.tokenUrl)).toEqual({ ok: false, error: "token_http" });
  });

  it("id_token с чужим nonce, aud, без подтверждения почты и просроченный — отклоняет настоящая проверка", async () => {
    const { f, authorize, ep, keys } = setup();
    const o = { clientId: CLIENT, nonce: f.nonce, now: Date.now() };
    const cases: [Parameters<typeof mock.issueCode>[1], string][] = [
      [{ email: "a@gmail.com", sub: "s", nonce: "z".repeat(43) }, "bad_nonce"],
      [{ email: "a@gmail.com", sub: "s", aud: "other" }, "bad_aud"],
      [{ email: "a@gmail.com", sub: "s", emailVerified: false }, "email_unverified"],
      [{ email: "a@gmail.com", sub: "s", expiresInSec: -600 }, "expired"],
    ];
    for (const [claims, error] of cases) {
      const ex = await exchange(mock.issueCode(authorize, claims), f, ep.tokenUrl);
      if (!ex.ok) throw new Error("обмен не прошёл");
      expect(await verifyIdToken(ex.idToken, keys, o), error).toEqual({ ok: false, error });
    }
  });

  it("перезапуск мока (новый воркер Playwright при повторе теста) не меняет ключ: сайт держит JWKS в кэше", async () => {
    const jwks = async (m: OidcMock) => ((await (await fetch(`${m.origin}/jwks`)).json()) as { keys: { kid: string; n: string }[] }).keys[0]!;
    const first = await jwks(mock);
    const second = await startOidcMock({ port: 0, clientSecret: SECRET });
    try {
      expect(await jwks(second)).toEqual(first);
    } finally {
      await second.close();
    }
  });
});
