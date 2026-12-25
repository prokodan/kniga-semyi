// П1 (флаг start_short, упрощение 6 осмотра): короткая форма новой книги. Нужен start_v3 — он включён только на втором сайте e2e
// (проект saas-supabase-js); на основном сайте start_short включён, а start_v3 нет, и тест проверяет, что форма там прежняя.
// Семьи вымышленные, только в локальной базе e2e. Снимки — e2e-screens/start-short/.
import { expect, test, type Page } from "@playwright/test";
import { agreeConsent, openStartCard, openStartMore, startFormReady } from "./support";

const SIZES = [
  { name: "390", width: 390, height: 844 },
  { name: "1280", width: 1280, height: 800 },
] as const;

async function v3On(page: Page): Promise<boolean> {
  const on = ((await (await page.request.get("/api/health")).json()) as { flags_on?: string[] }).flags_on ?? [];
  return ["start_v3", "design_v3", "start_short"].every((f) => on.includes(f));
}

test("короткая форма: нужное на виду, необязательное свёрнуто, книга создаётся", async ({ page }) => {
  await page.setViewportSize(SIZES[0]);
  await page.goto("/start?country=KZ");
  await startFormReady(page);
  const more = page.getByTestId("start-more");
  if (!(await v3On(page))) {
    // без start_v3 флаг ничего не меняет
    await expect(more).toHaveCount(0);
    await expect(page.getByLabel("Год рождения")).toBeVisible();
    return;
  }

  for (const s of SIZES) {
    await page.setViewportSize(s);
    await expect(page.getByLabel("Имя, как зовут в семье")).toBeVisible();
    await expect(page.getByTestId("start-email")).toBeVisible();
    await expect(page.getByTestId("consent-check")).toBeVisible();
    await expect(page.getByTestId("start-region-value")).toHaveText("Казахстан");
    await expect(page.getByLabel("Год рождения")).toBeHidden();
    await expect(page.getByTestId("start-fit")).toContainText("Подобрали так — верно?");
    await expect(page.getByTestId("start-fit-value")).toHaveText("Рассказ: по-русски · Книга: только русский · Традиции: без особых");
    expect((await page.getByTestId("start-fit").boundingBox())!.height, "строка подбора — не больше четверти экрана").toBeLessThanOrEqual(s.height / 4);
    for (const b of [page.getByTestId("start-fit-change"), more.locator("summary"), page.getByRole("button", { name: "Создать книгу" })]) {
      expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(47.5);
    }
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(over, "ничего не вылезает вбок").toBeLessThanOrEqual(0);
    const screens = await page.evaluate(() => document.documentElement.scrollHeight / window.innerHeight);
    test.info().annotations.push({ type: "высота формы", description: `${s.name}: ${screens.toFixed(2)} экрана` });
    console.log(`[start-short] ${s.name}: ${screens.toFixed(2)} экрана`);
    await page.screenshot({ path: `e2e-screens/start-short/${s.name}.jpg`, type: "jpeg", quality: 60, fullPage: true });
  }

  await page.setViewportSize(SIZES[0]);
  await page.getByLabel("Имя, как зовут в семье").fill("Мария Иванова");
  await expect(page.getByLabel("Как назовём книгу?")).toHaveValue("Книга семьи Ивановых"); // название подставлено
  await agreeConsent(page);

  // ошибка в свёрнутом поле: блок раскрывается сам, книга не создаётся
  await openStartMore(page);
  await page.getByLabel("Год рождения").fill("48");
  await more.locator("summary").click();
  await expect(page.getByLabel("Год рождения")).toBeHidden();
  await page.getByRole("button", { name: "Создать книгу" }).click();
  await expect(page.getByLabel("Год рождения")).toBeVisible();
  await expect(page).toHaveURL(/\/start/);
  await page.getByLabel("Год рождения").fill("1948");

  // черновик: обновили страницу — заполненное на месте и видно
  await page.waitForTimeout(500);
  await page.reload();
  await startFormReady(page);
  await expect(page.getByLabel("Год рождения")).toBeVisible();
  await expect(page.getByLabel("Год рождения")).toHaveValue("1948");

  // «Изменить» — прежняя карточка, фокус на её заголовке
  await openStartCard(page);
  await expect(page.getByTestId("start-card")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Как будет устроена книга" })).toBeFocused();
  await expect(page.getByTestId("start-fit")).toHaveCount(0);

  await agreeConsent(page);
  const [req] = await Promise.all([
    page.waitForRequest((r) => r.method() === "POST" && new URL(r.url()).pathname === "/api/families"),
    page.getByRole("button", { name: "Создать книгу" }).click(),
  ]);
  const body = req.postDataBuffer()?.toString("utf8") ?? "";
  for (const v of ["Мария Иванова", "Книга семьи Ивановых", "1948"]) expect(body, v).toContain(v);
  await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
});
