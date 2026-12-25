// S1г (флаг accounts_v1): «Войти через Google» видна только при заданных GOOGLE_CLIENT_ID и GOOGLE_CLIENT_SECRET.
// Идёт в проектах saas (основной сайт: GOOGLE_* заданы — E2E_GOOGLE_ENV) и saas-supabase-js (второй сайт: GOOGLE_* нет).
// До настоящего Google не ходим: адрес Google берём из Location ответа ручки старта; подпись id_token, JWKS, просрочка, чужой aud,
// email_verified=false — в lib/auth/google.test.ts, вход тем же аккаунтом — в контракте порта (lib/auth/testing/contract.ts).
// Т15 (#1170): полный путь «Google → callback → кабинет» — на мок-провайдере OIDC (e2e/oidc-mock.ts: token endpoint + JWKS на
// 127.0.0.1, адрес — GOOGLE_OIDC_MOCK_ORIGIN, только e2e): Gmail без кода, почта не на Gmail — код один раз, второй вход без кода.
import { expect, test, type Page } from "@playwright/test";
import { E2E_GOOGLE_ENV, E2E_OIDC_MOCK_PORT } from "./env";
import { startOidcMock, type OidcClaims, type OidcMock } from "./oidc-mock";
import { enterCode } from "./auth-code";
import { holdScripts } from "./support";

const withGoogle = () => test.info().project.name === "saas";

test("S1г: кнопка Google на /login и /start — только при заданных GOOGLE_*", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: "Вход" })).toBeVisible();
  await expect(page.getByTestId("auth-email")).toBeVisible(); // вход кодом на почту есть всегда
  await page.goto("/start?country=KZ");
  await expect(page.getByTestId("start-email")).toBeVisible();
  if (withGoogle()) {
    await page.goto("/login");
    const btn = page.getByTestId("auth-google");
    await expect(btn).toBeVisible();
    // Т14 (#1169): по правилам бренда — «Войти через Google», белая заливка, обводка #747775, текст #1F1F1F, ≥ 48 px
    await expect(btn).toHaveText("Войти через Google");
    await expect(btn).toHaveCSS("background-color", "rgb(255, 255, 255)");
    await expect(btn).toHaveCSS("border-top-color", "rgb(116, 119, 117)");
    await expect(btn).toHaveCSS("color", "rgb(31, 31, 31)");
    expect((await btn.boundingBox())!.height).toBeGreaterThanOrEqual(48);
    // Т14 (#1171): «подтвердите почту» без cookie подтверждения (устарела, открыли заново) — «попробуйте ещё раз», не форма кода
    await page.goto("/login?google=confirm");
    await expect(page.getByTestId("auth-google-note")).toContainText("Попробуйте ещё раз");
    await expect(page.getByTestId("auth-email")).toBeVisible();
    await page.goto("/start?country=KZ");
    await expect(page.getByTestId("start-google")).toBeVisible();
  } else {
    await page.goto("/login");
    await expect(page.getByTestId("auth-google")).toHaveCount(0);
    await page.goto("/start?country=KZ");
    await expect(page.getByTestId("start-google")).toHaveCount(0);
  }
});

/**
 * Нажатие кнопки = POST формы на /api/auth/google/start. Ответ — 303 на accounts.google.com; переход на Google page.route не
 * перехватывает (обработчик видит только первый адрес цепочки редиректов), поэтому форму отправляем запросом страницы
 * (cookie общие с браузером) без следования редиректу и смотрим адрес Google в заголовке Location.
 */
async function startGoogle(page: import("@playwright/test").Page, origin: string): Promise<URL> {
  const res = await page.request.post("/api/auth/google/start", {
    form: { purpose: "login", next: "/account" },
    headers: { origin },
    maxRedirects: 0,
  });
  expect(res.status()).toBe(303);
  return new URL(res.headers()["location"]!);
}

test("S1г: «Войти через Google» → Google (code + PKCE S256, state, nonce, свой redirect_uri); чужой state и отмена — назад на /login", async ({ page, baseURL }) => {
  test.skip(!withGoogle(), "на сайте без GOOGLE_* кнопки нет — проверено выше");
  const origin = new URL(baseURL!).origin;
  await page.goto("/login");
  // кнопка — обычная форма POST на ручку старта (работает и без JS)
  const form = page.locator("form", { has: page.getByTestId("auth-google") });
  await expect(form).toHaveAttribute("action", "/api/auth/google/start");
  await expect(form).toHaveAttribute("method", "post");

  const google = await startGoogle(page, origin);
  const q = Object.fromEntries(google.searchParams);
  expect(google.origin + google.pathname).toBe("https://accounts.google.com/o/oauth2/v2/auth");
  expect(q).toMatchObject({
    client_id: E2E_GOOGLE_ENV.GOOGLE_CLIENT_ID,
    redirect_uri: `${origin}/api/auth/google/callback`,
    response_type: "code",
    scope: "openid email",
    code_challenge_method: "S256",
  });
  expect(q.state).toMatch(/^[A-Za-z0-9_-]{43}$/);
  expect(q.nonce).toMatch(/^[A-Za-z0-9_-]{43}$/);
  expect(q.code_challenge).toMatch(/^[A-Za-z0-9_-]{43}$/);
  expect(q).not.toHaveProperty("client_secret");

  // cookie хода входа — HttpOnly, только для ручек /api/auth/google
  const flow = (await page.context().cookies()).find((c) => c.name === "ks_google");
  expect(flow?.httpOnly).toBe(true);
  expect(flow?.path).toBe("/api/auth/google");
  expect(flow?.sameSite).toBe("Lax");

  // чужой Origin (CSRF) — старт не начинается
  const csrf = await page.request.post("/api/auth/google/start", { form: { purpose: "login" }, headers: { origin: "https://evil.example" }, maxRedirects: 0 });
  expect(csrf.status()).toBe(403);

  // чужой state (подложенный адрес возврата) — не входим, cookie хода входа гасится
  await page.goto(`/api/auth/google/callback?code=e2e-code&state=${"x".repeat(43)}`);
  await expect(page).toHaveURL(/\/login\?google=expired/);
  await expect(page.getByTestId("auth-google-note")).toContainText("Попробуйте ещё раз");
  expect((await page.context().cookies()).find((c) => c.name === "ks_session")).toBeUndefined();
  // повтор с верным state уже не пройдёт: cookie одноразовая
  await page.goto(`/api/auth/google/callback?code=e2e-code&state=${q.state}`);
  await expect(page).toHaveURL(/\/login\?google=expired/);

  // человек нажал «Отмена» на Google
  const again = await startGoogle(page, origin);
  await page.goto(`/api/auth/google/callback?error=access_denied&state=${again.searchParams.get("state")}`);
  await expect(page).toHaveURL(/\/login\?google=cancelled/);
  await expect(page.getByTestId("auth-google-note")).toContainText("Вход через Google отменён");
});

/** Вместо сервера — пустая страница: дальше Google, а нам важно, что вход начат. Возвращает, сколько раз его начали. */
async function stopAtGoogle(page: Page): Promise<() => number> {
  let n = 0;
  await page.route("**/api/auth/google/start", async (route) => {
    n += 1;
    await route.fulfill({ status: 200, contentType: "text/html", body: "<h1>Google</h1>" });
  });
  return () => n;
}

test("#2090: «Войти через Google» на /start, нажатая до загрузки скриптов, не молчит, набранное ждёт в форме", async ({ page }) => {
  test.skip(!withGoogle(), "на сайте без GOOGLE_* кнопки нет — проверено выше");
  const started = await stopAtGoogle(page);
  const release = await holdScripts(page);
  await page.goto("/start?country=KZ", { waitUntil: "commit" });
  const who = page.getByLabel("Имя, как зовут в семье");
  await expect(who).toBeVisible();
  await who.fill("Бабушка Вера");
  await expect(page.locator("link[rel=stylesheet]").first()).toBeAttached();
  await page.waitForFunction(() => [...document.styleSheets].length > 0); // до стилей разметка съезжает, нажатие уходит мимо
  await page.getByTestId("start-google").click({ force: true });
  await expect(page.locator("form[data-ready]")).toHaveCount(0); // нажали до гидрации
  expect(started()).toBe(0);

  release();
  await expect(page.getByRole("heading", { name: "Google" })).toBeVisible();
  expect(started()).toBe(1);

  // передумал и вернулся: имя на месте, второй раз на Google само не уводит
  await page.goto("/start?country=KZ");
  await expect(page.locator("form[data-ready]")).toHaveCount(1);
  await expect(who).toHaveValue("Бабушка Вера");
  await page.goBack();
  await page.goBack();
  await expect(page.locator("form[data-ready]")).toHaveCount(1);
  await expect(page.getByTestId("start-google")).toBeVisible();
  expect(started()).toBe(1);

  // обычное нажатие, когда всё загрузилось, — как раньше
  await page.getByTestId("start-google").click();
  await expect(page.getByRole("heading", { name: "Google" })).toBeVisible();
  expect(started()).toBe(2);
});

// ── Т15 (#1170): полный путь на мок-провайдере OIDC ──

const run = Date.now().toString(36);

test.describe("Т15 (#1170): «Google → кабинет» на моке OIDC", () => {
  test.describe.configure({ mode: "serial" });
  // свой адрес для лимита «20 кодов на IP в час»: общий у всех спеков проекта saas
  test.use({ extraHTTPHeaders: { "x-forwarded-for": "198.51.100.33" } });
  let mock: OidcMock | null = null;

  test.beforeAll(async () => {
    if (!withGoogle() || process.env.E2E_BASE_URL) return; // чужой сайт не знает адреса мока
    mock = await startOidcMock({ port: E2E_OIDC_MOCK_PORT, clientSecret: E2E_GOOGLE_ENV.GOOGLE_CLIENT_SECRET });
  });
  test.afterAll(async () => {
    await mock?.close();
  });
  test.beforeEach(() => {
    test.skip(!withGoogle(), "на сайте без GOOGLE_* кнопки нет");
    test.skip(Boolean(process.env.E2E_BASE_URL), "мок-провайдер доступен только своему сайту e2e");
  });

  /** «Войти через Google» целиком: старт → мок выдаёт код под этот запрос → возврат на callback (как после выбора аккаунта на Google). */
  async function signInWithGoogle(page: Page, origin: string, claims: OidcClaims): Promise<void> {
    const authorize = await startGoogle(page, origin);
    const code = mock!.issueCode(authorize, claims);
    await page.goto(`/api/auth/google/callback?code=${encodeURIComponent(code)}&state=${authorize.searchParams.get("state")}`);
  }

  /** Экран кода: код из подсказки тестового сайта (MAIL_MODE=dev). */
  async function enterDevCode(page: Page) {
    const hint = page.getByTestId("dev-code");
    await expect(hint).toBeVisible();
    const code = ((await hint.locator("strong").textContent()) ?? "").trim();
    expect(code).toMatch(/^\d{6}$/);
    await enterCode(page, code);
  }

  async function expectCabinet(page: Page, email: string) {
    await expect(page).toHaveURL(/\/account$/);
    await expect(page.getByRole("heading", { name: "Мои книги" })).toBeVisible();
    const c = (await page.context().cookies()).find((x) => x.name === "ks_session");
    expect(c?.httpOnly).toBe(true);
    // почта целиком на странице и в адресе не показывается (приватность №1). Страницу загружаем заново: после ввода кода без
    // перезагрузки в DOM остаётся служебная часть /login с почтой в пропсах формы (она лишь в браузере самого человека)
    await page.goto("/account");
    await expect(page.getByRole("heading", { name: "Мои книги" })).toBeVisible();
    expect(await page.content()).not.toContain(email);
    expect(page.url()).not.toContain(encodeURIComponent(email));
  }

  async function logout(page: Page) {
    await page.getByTestId("account-logout").click();
    await expect(page).toHaveURL(/\/login/);
    expect((await page.context().cookies()).find((x) => x.name === "ks_session")).toBeUndefined();
  }

  test("Gmail: Google хозяин почты — в кабинет без кода; второй вход тоже без кода", async ({ page, baseURL }) => {
    const origin = new URL(baseURL!).origin;
    const me = `e2e-gmail-${run}@gmail.com`;
    const claims = { email: me, sub: `sub-gmail-${run}` };
    await signInWithGoogle(page, origin, claims);
    await expectCabinet(page, me);
    // мок принял обмен: тот же client_secret, redirect_uri и code_verifier, что проверяет настоящий Google (PKCE S256)
    expect(mock!.exchanges.at(-1)).toMatchObject({ ok: true, why: null });
    await expect(page.getByTestId("dev-code")).toHaveCount(0);
    await logout(page);

    await signInWithGoogle(page, origin, claims);
    await expectCabinet(page, me);
    await expect(page.getByTestId("dev-code")).toHaveCount(0);
  });

  test("почта не на Gmail: первый вход — код на почту один раз, второй вход тем же Google-аккаунтом — без кода", async ({ page, baseURL }) => {
    const origin = new URL(baseURL!).origin;
    const me = `e2e-other-${run}@e2e.test`;
    const claims = { email: me, sub: `sub-other-${run}` };

    // первый вход: Google подтвердил ящик «когда-то» — нужен код; аккаунта и сессии ещё нет
    await signInWithGoogle(page, origin, claims);
    await expect(page).toHaveURL(/\/login\?google=confirm/);
    await expect(page.getByTestId("auth-google-note")).toBeVisible();
    const cookies = await page.context().cookies();
    expect(cookies.find((x) => x.name === "ks_session")).toBeUndefined();
    expect(cookies.find((x) => x.name === "ks_google_confirm")?.httpOnly).toBe(true);
    expect(page.url()).not.toContain(encodeURIComponent(me));
    await enterDevCode(page);
    await expectCabinet(page, me);
    await logout(page);

    // второй вход тем же Google-аккаунтом — сразу в кабинет, без кода
    await signInWithGoogle(page, origin, claims);
    await expectCabinet(page, me);
    await expect(page.getByTestId("dev-code")).toHaveCount(0);
    await logout(page);

    // другой Google-аккаунт с той же почтой — снова код (запоминается именно Google-аккаунт, а не почта)
    await signInWithGoogle(page, origin, { email: me, sub: `sub-other-2-${run}` });
    await expect(page).toHaveURL(/\/login\?google=confirm/);
    await expect(page.getByTestId("dev-code")).toBeVisible();
    expect((await page.context().cookies()).find((x) => x.name === "ks_session")).toBeUndefined();
  });

  test("Google Workspace (claim hd): почта не на Gmail, но Google хозяин ящика — без кода", async ({ page, baseURL }) => {
    const me = `e2e-ws-${run}@e2e.test`;
    await signInWithGoogle(page, new URL(baseURL!).origin, { email: me, sub: `sub-ws-${run}`, hd: "e2e.test" });
    await expectCabinet(page, me);
    await expect(page.getByTestId("dev-code")).toHaveCount(0);
  });

  test("чужой или негодный id_token не пускает: почта не подтверждена, чужой nonce, чужой aud, неизвестный код", async ({ page, baseURL }) => {
    const origin = new URL(baseURL!).origin;
    const base = { email: `e2e-bad-${run}@gmail.com`, sub: `sub-bad-${run}` };
    const cases: [string, OidcClaims, RegExp][] = [
      ["email_verified=false", { ...base, emailVerified: false }, /\/login\?google=unverified/],
      ["чужой nonce", { ...base, nonce: "n".repeat(43) }, /\/login\?google=failed/],
      ["чужой aud", { ...base, aud: "other-client.apps.googleusercontent.com" }, /\/login\?google=failed/],
      ["просроченный id_token", { ...base, expiresInSec: -600 }, /\/login\?google=failed/],
    ];
    for (const [name, claims, url] of cases) {
      await signInWithGoogle(page, origin, claims);
      await expect(page, name).toHaveURL(url);
      expect((await page.context().cookies()).find((x) => x.name === "ks_session"), name).toBeUndefined();
    }
    // код, которого мок не выдавал, и повторное предъявление выданного: token endpoint отказывает, вход не проходит
    const authorize = await startGoogle(page, origin);
    await page.goto(`/api/auth/google/callback?code=bogus&state=${authorize.searchParams.get("state")}`);
    await expect(page).toHaveURL(/\/login\?google=failed/);
    expect(mock!.exchanges.at(-1)).toMatchObject({ ok: false, why: "code" });
    expect((await page.context().cookies()).find((x) => x.name === "ks_session")).toBeUndefined();
  });
});
