// П1 (#2064, флаг steps_forward — в обычном e2e включены все флаги): меньше лишних нажатий.
//  · код из письма проверяется сам после шестой цифры, неверный — один раз, повтор — кнопкой;
//  · первый PDF книги собирается сам, готовый сам не пересобирается;
//  · внизу рассказа — следующий рассказ, после последнего — следующая глава; «Выбрать книгу» — внизу рассказа и главы.
// Семья — своя и вымышленная («П1 E2E»), только в локальной базе e2e. С выключенными флагами — steps-forward.prod.spec.ts.
import { expect, test } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

function keys() {
  const pixel = test.info().project.name === "pixel";
  const id = (n: number) => `00000000-0000-4000-8000-${(0x9a1000 + (pixel ? 0x100 : 0) + n).toString(16).padStart(12, "0")}`;
  return { FAMILY: id(1), TELLER: id(2), TOKEN: (pixel ? "9a1b" : "9a1a").repeat(16), S: { first: id(11), second: id(12), love: id(13) } };
}

async function seed() {
  const { FAMILY, TELLER, TOKEN, S } = keys();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  test.skip(!url || !key, "нужна локальная база e2e (supabase start)");
  const db = createClient(url!, key!, { auth: { persistSession: false } });
  const must = async (what: string, p: PromiseLike<{ error: { message: string } | null }>) => {
    const { error } = await p;
    if (error) throw new Error(`${what}: ${error.message}`);
  };
  await must("удалить семью", db.from("families").delete().eq("id", FAMILY));
  await must("семья", db.from("families").insert({ id: FAMILY, name: `П1 E2E · ${test.info().project.name}`, access_token: TOKEN, book_langs: ["ru"], culture_packs: ["general"] }));
  await must("рассказчица", db.from("storytellers").insert({ id: TELLER, family_id: FAMILY, name: "Мария Петровна", gender: "f", consent_at: "2026-12-20T10:00:00+05:00" }));
  const story = (sid: string, block: string, qid: string, title: string, min: number) => ({
    id: sid,
    family_id: FAMILY,
    storyteller_id: TELLER,
    block,
    question_id: qid,
    transcript: `${title}. Я помню это хорошо.`,
    text_ru: `${title}. Я помню это хорошо: дом у реки, большой стол и всю нашу семью за ним по воскресеньям.`,
    title,
    status: "ready",
    duration_sec: 60,
    created_at: new Date(Date.now() - min * 60_000).toISOString(),
  });
  await must("истории", db.from("stories").insert([story(S.first, "roots", "roots-01", "Дом у реки", 60), story(S.second, "roots", "roots-02", "Большой стол", 50), story(S.love, "love", "love-01", "Как мы встретились", 40)]));
}

test.describe("П1: вперёд без лишних нажатий", () => {
  test.describe.configure({ mode: "serial" });
  test.beforeAll(seed);

  test("рассказ → следующий рассказ → следующая глава → «Выбрать книгу»; правка имён — на прежнем месте", async ({ page }) => {
    const { TOKEN, S } = keys();
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/f/${TOKEN}/chapter/roots`);
    // порядок рассказов — как на странице главы
    const ids = await page.locator('[data-testid="section-page"] a[href^="/chapter/"]').evaluateAll((all) => [...new Set(all.map((a) => /\/chapter\/([0-9a-f-]{36})/.exec((a as HTMLAnchorElement).getAttribute("href") ?? "")?.[1] ?? ""))].filter(Boolean));
    expect([...ids].sort()).toEqual([S.first, S.second].sort());

    await page.goto(`/chapter/${ids[0]}?token=${TOKEN}`);
    const next = page.getByTestId("next-story");
    await expect(next).toHaveText("Следующий рассказ →");
    expect((await next.boundingBox())!.height).toBeGreaterThanOrEqual(47.5);
    expect((await page.getByTestId("choose-book").boundingBox())!.height).toBeGreaterThanOrEqual(47.5);
    const fix = (await page.getByRole("link", { name: "✎ Исправить имена и даты" }).boundingBox())!;
    expect(fix.y, "«Исправить имена и даты» — выше кнопок «вперёд»").toBeLessThan((await next.boundingBox())!.y);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);

    await next.click();
    await expect(page).toHaveURL(new RegExp(`/chapter/${ids[1]}`));
    await expect(next).toHaveText("Следующая глава →");
    await next.click();
    await expect(page).toHaveURL(new RegExp(`/f/${TOKEN}/chapter/love$`));

    // глава: «Выбрать книгу» ведёт сразу к версиям, минуя оглавление
    await page.getByTestId("choose-book").click();
    await expect(page).toHaveURL(new RegExp(`/checkout/${TOKEN}`));
    await expect(page.locator("h1").first()).toBeVisible();
  });

  test("пустая глава — без «Выбрать книгу»: там зовут записывать", async ({ page }) => {
    const { TOKEN } = keys();
    await page.goto(`/f/${TOKEN}/chapter/work`);
    await expect(page.getByTestId("section-page")).toHaveAttribute("data-status", "none");
    await expect(page.getByTestId("choose-book")).toHaveCount(0);
  });

  test("первый PDF собирается сам; готовый при новом открытии сам не пересобирается", async ({ page }) => {
    const { TOKEN } = keys();
    let builds = 0;
    page.on("request", (r) => {
      if (r.method() === "POST" && /\/api\/books\/[^/]+\/build/.test(r.url())) builds++;
    });
    await page.goto(`/book/${TOKEN}`);
    await expect(page.getByText(/Книга готова:/)).toBeVisible({ timeout: 90_000 });
    expect(builds).toBe(1);
    await page.reload();
    await expect(page.getByRole("button", { name: "Пересобрать с новыми главами" })).toBeEnabled();
    await page.waitForLoadState("networkidle");
    expect(builds, "готовый PDF сам не пересобирается").toBe(1);
  });
});

test("код из письма входит сам после шестой цифры; неверный — одна попытка, дальше кнопка", async ({ page }) => {
  await page.context().setExtraHTTPHeaders({ "x-forwarded-for": `198.51.100.${Math.floor(Math.random() * 200) + 20}` });
  let checks = 0;
  page.on("request", (r) => {
    if (r.method() === "POST" && r.url().endsWith("/api/auth/verify")) checks++;
  });
  await page.goto("/login");
  await page.getByTestId("auth-email").fill(`p1-${test.info().project.name}-${Date.now().toString(36)}@e2e.test`);
  await page.getByTestId("auth-send").click();
  const code = ((await page.getByTestId("dev-code").locator("strong").textContent()) ?? "").trim();
  const input = page.getByTestId("auth-code");

  await input.fill(code.slice(0, 5));
  await page.waitForTimeout(500);
  expect(checks, "пять цифр — ждём шестую").toBe(0);

  const wrong = `${code.slice(0, 5)}${(Number(code[5]) + 1) % 10}`;
  await input.fill(wrong);
  await expect(page.getByText("Код не подошёл. Осталось попыток: 4.")).toBeVisible();
  await page.waitForTimeout(500);
  expect(checks, "неверный код сам не повторяется").toBe(1);
  await expect(page.getByTestId("auth-verify")).toBeEnabled();

  await input.fill(code);
  await expect(page).toHaveURL(/\/account$/);
  expect(checks).toBe(2);
});
