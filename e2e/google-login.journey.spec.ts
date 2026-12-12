// S1г (флаг accounts_v1): «Войти через Google» видна только при заданных GOOGLE_CLIENT_ID и GOOGLE_CLIENT_SECRET.
// Идёт в проектах saas (основной сайт: GOOGLE_* заданы — E2E_GOOGLE_ENV) и saas-supabase-js (второй сайт: GOOGLE_* нет).
// До настоящего Google не ходим: accounts.google.com перехватывает Playwright; подпись id_token, JWKS, просрочка, чужой aud,
// email_verified=false — в lib/auth/google.test.ts, вход тем же аккаунтом — в контракте порта (lib/auth/testing/contract.ts).
import { expect, test } from "@playwright/test";
import { E2E_GOOGLE_ENV } from "./env";

const withGoogle = () => test.info().project.name === "saas";

test("S1г: кнопка Google на /login и /start — только при заданных GOOGLE_*", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: "Вход" })).toBeVisible();
  await expect(page.getByTestId("auth-email")).toBeVisible(); // вход кодом на почту есть всегда
  await page.goto("/start");
  await expect(page.getByTestId("start-email")).toBeVisible();
  if (withGoogle()) {
    await page.goto("/login");
    await expect(page.getByTestId("auth-google")).toBeVisible();
    await page.goto("/start");
    await expect(page.getByTestId("start-google")).toBeVisible();
  } else {
    await page.goto("/login");
    await expect(page.getByTestId("auth-google")).toHaveCount(0);
    await page.goto("/start");
    await expect(page.getByTestId("start-google")).toHaveCount(0);
  }
});

test("S1г: «Войти через Google» → Google (code + PKCE S256, state, nonce, свой redirect_uri); чужой state и отмена — назад на /login", async ({ page, baseURL }) => {
  test.skip(!withGoogle(), "на сайте без GOOGLE_* кнопки нет — проверено выше");
  let google: URL | null = null;
  await page.route("https://accounts.google.com/**", async (route) => {
    google = new URL(route.request().url());
    await route.fulfill({ status: 200, contentType: "text/html; charset=utf-8", body: "<!doctype html><title>Google (e2e)</title><p>google</p>" });
  });

  await page.goto("/login");
  await page.getByTestId("auth-google").click();
  await expect(page).toHaveTitle("Google (e2e)");
  const q = Object.fromEntries(google!.searchParams);
  expect(google!.origin + google!.pathname).toBe("https://accounts.google.com/o/oauth2/v2/auth");
  expect(q).toMatchObject({
    client_id: E2E_GOOGLE_ENV.GOOGLE_CLIENT_ID,
    redirect_uri: `${new URL(baseURL!).origin}/api/auth/google/callback`,
    response_type: "code",
    scope: "openid email",
    code_challenge_method: "S256",
  });
  expect(q.state).toMatch(/^[A-Za-z0-9_-]{43}$/);
  expect(q.nonce).toMatch(/^[A-Za-z0-9_-]{43}$/);
  expect(q.code_challenge).toMatch(/^[A-Za-z0-9_-]{43}$/);
  expect(q).not.toHaveProperty("client_secret");

  // cookie хода входа — HttpOnly, только для ручек /api/auth/google; секрета клиента и почты в ней нет
  const flow = (await page.context().cookies()).find((c) => c.name === "ks_google");
  expect(flow?.httpOnly).toBe(true);
  expect(flow?.path).toBe("/api/auth/google");
  expect(flow?.sameSite).toBe("Lax");

  // чужой state (подложенный адрес возврата) — не входим, cookie хода входа гасится
  await page.goto(`/api/auth/google/callback?code=e2e-code&state=${"x".repeat(43)}`);
  await expect(page).toHaveURL(/\/login\?google=expired/);
  await expect(page.getByTestId("auth-google-note")).toContainText("Попробуйте ещё раз");
  expect((await page.context().cookies()).find((c) => c.name === "ks_session")).toBeUndefined();
  // повтор с верным state уже не пройдёт: cookie одноразовая
  await page.goto(`/api/auth/google/callback?code=e2e-code&state=${q.state}`);
  await expect(page).toHaveURL(/\/login\?google=expired/);

  // человек нажал «Отмена» на Google
  await page.getByTestId("auth-google").click();
  await expect(page).toHaveTitle("Google (e2e)");
  const state = google!.searchParams.get("state")!;
  await page.goto(`/api/auth/google/callback?error=access_denied&state=${state}`);
  await expect(page).toHaveURL(/\/login\?google=cancelled/);
  await expect(page.getByTestId("auth-google-note")).toContainText("Вход через Google отменён");
});
