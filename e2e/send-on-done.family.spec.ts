// #816 (флаг send_on_done; в e2e включены все флаги): «Готово» само отправляет рассказ.
//  1. «Отправляем…», 10 секунд, «Отменить» → прежняя карточка, рассказ не ушёл; «Записать заново» есть;
//  2. закрыли вкладку в эти 10 секунд → запись находится при возврате, сама не уходит;
//  3. нет сети → понятный отказ, запись цела; ответ сервера потерялся → повтор не создаёт второй рассказ;
//  4. короткая запись (меньше 5 секунд) ждёт решения человека; обычная уходит сама, экран идёт дальше;
//  5. голос родного: то же; сняли согласие — сам не уходит; ответ потерялся → голос один.
// С выключенным флагом — e2e/long-record.prod.spec.ts. Имя *.family.spec.ts — проекты iphone-2 (WebKit) и pixel (Chromium).
import { expect, test, type Page } from "@playwright/test";
import { agreeConsent, SAVED, SAVED_WAIT, startFirstStory } from "./support";
import { fastMicrophone } from "./long-record.mic";

const RESTORED = /Нашли запись, которую вы не успели отправить/;
const start = (page: Page) => page.getByRole("button", { name: "Начать запись" });
const auto = (page: Page) => page.getByTestId("record-auto");
const send = (page: Page) => page.getByRole("button", { name: "Отправить рассказ" });

/** Рассказы, которые телефон попросил создать */
function storyPosts(page: Page): string[] {
  const urls: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "POST" && new URL(r.url()).pathname === "/api/stories") urls.push(r.url());
  });
  return urls;
}

/** Часы записи × 10: полторы секунды теста — 15 секунд записи. Остальная страница, и отсчёт тоже, — в обычном времени. */
async function record(page: Page, ms = 1500) {
  await start(page).click();
  await expect(page.getByRole("button", { name: "Готово" })).toBeVisible();
  await page.waitForTimeout(ms);
  await page.getByRole("button", { name: "Готово" }).click();
}

async function openRecorder(page: Page) {
  await page.setViewportSize({ width: 390, height: 844 });
  await fastMicrophone(page, 10);
  await page.goto("/start?country=KZ&pack=koryo");
  await page.getByLabel("Как назовём книгу?").fill(`Книга семьи E2E auto ${Date.now().toString(36)}`);
  await page.getByLabel("Имя, как зовут в семье").fill("Бабушка Мария");
  await agreeConsent(page);
  await page.getByRole("button", { name: "Создать книгу" }).click();
  await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
  await startFirstStory(page);
  await page.waitForURL(/\/record\//);
  await expect(start(page)).toBeVisible({ timeout: 30_000 });
}

test("«Готово» → 10 секунд на «Отменить»; закрытая вкладка рассказ не теряет", async ({ page }) => {
  await openRecorder(page);
  const posts = storyPosts(page);

  await test.step("отсчёт на экране: «Отменить» и «Записать заново», увести от записи нельзя", async () => {
    await record(page);
    await expect(auto(page)).toContainText("Отправляем…");
    await expect(page.getByTestId("record-auto-left")).toHaveText(/^через ([1-9]|10) с$/);
    await expect(page.getByRole("button", { name: "Записать заново" })).toBeVisible();
    await expect(page.getByTestId("record-skip")).toBeDisabled();
    await expect(page.getByTestId("record-later")).toBeDisabled();
    await page.screenshot({ path: `e2e-screens/send-on-done/${test.info().project.name}-01-auto.jpg`, type: "jpeg", quality: 60 });
  });

  await test.step("«Отменить» → запись на месте, через 10 секунд ничего не ушло", async () => {
    await page.getByRole("button", { name: "Отменить" }).click();
    await expect(page.getByText(/Запись готова/)).toBeVisible();
    await expect(send(page)).toBeVisible();
    await page.waitForTimeout(11_000);
    await expect(send(page)).toBeVisible();
    expect(posts).toHaveLength(0);
  });

  await test.step("«Записать заново» → снова отсчёт; закрыли вкладку — рассказ нашёлся и сам не уходит", async () => {
    await page.getByRole("button", { name: "Записать заново" }).click();
    await record(page);
    await expect(auto(page)).toBeVisible();
    await page.reload();
    await expect(page.getByText(RESTORED)).toBeVisible({ timeout: 30_000 });
    await expect(send(page)).toBeVisible();
    await expect(auto(page)).toHaveCount(0);
    expect(posts).toHaveLength(0);
    await send(page).click();
    await expect(page.getByText(SAVED)).toBeVisible(SAVED_WAIT);
    expect(posts).toHaveLength(1);
  });
});

test("нет сети и потерянный ответ: запись цела, повтор не создаёт второй рассказ", async ({ page, context }) => {
  await openRecorder(page);

  await test.step("нет сети в момент отправки → отказ и запись на экране", async () => {
    await record(page);
    await expect(auto(page)).toBeVisible();
    await context.setOffline(true);
    await expect(send(page)).toBeEnabled({ timeout: 40_000 });
    // #2011: причина одна, над кнопкой, и её читает диктор
    const fail = page.getByTestId("record-fail");
    await expect(fail).toHaveAttribute("role", "alert");
    await expect(fail).toContainText(/связи|сети|интернет/i);
    expect((await fail.boundingBox())!.y).toBeLessThan((await send(page).boundingBox())!.y);
    await context.setOffline(false);
  });

  await test.step("сервер создал рассказ, ответ не дошёл → повтор возвращает тот же рассказ", async () => {
    let first = "";
    await page.route(
      (u) => u.pathname === "/api/stories",
      async (route) => {
        const res = await route.fetch();
        first = ((await res.json()) as { storyId: string }).storyId;
        await route.abort("connectionreset");
      },
      { times: 1 },
    );
    await send(page).click();
    await expect.poll(() => first, { timeout: 30_000 }).not.toBe("");
    await expect(send(page)).toBeEnabled({ timeout: 30_000 });
    const again = page.waitForResponse((r) => r.request().method() === "POST" && new URL(r.url()).pathname === "/api/stories");
    await send(page).click();
    const res = await again;
    expect(res.status()).toBe(201);
    expect(((await res.json()) as { storyId: string }).storyId).toBe(first);
    await expect(page.getByText(SAVED)).toBeVisible(SAVED_WAIT);
  });
});

test("короткая запись ждёт человека; обычная уходит сама, и экран идёт дальше", async ({ page }) => {
  await openRecorder(page);
  const posts = storyPosts(page);

  await test.step("меньше 5 секунд — прежняя карточка", async () => {
    await page.evaluate(() => ((window as unknown as { __ksRecorderSpeed: number }).__ksRecorderSpeed = 1));
    await record(page, 1200);
    await expect(page.getByText(/Запись готова/)).toBeVisible();
    await expect(auto(page)).toHaveCount(0);
    await page.getByRole("button", { name: "Записать заново" }).click();
  });

  await test.step("«Готово» — и больше ничего не нажимаем", async () => {
    await page.evaluate(() => ((window as unknown as { __ksRecorderSpeed: number }).__ksRecorderSpeed = 10));
    await record(page);
    await expect(auto(page)).toBeVisible();
    await expect(page.getByText(SAVED)).toBeVisible({ timeout: 90_000 });
    expect(posts).toHaveLength(1);
  });
});

test("голос родного: «Готово» отправляет само; без согласия отсчёта нет; потерянный ответ — голос один", async ({ page }) => {
  await fastMicrophone(page, 10);
  const made = await page.request.post("/api/families", {
    multipart: { region: "KZ", name: `Книга семьи E2E auto voice ${Date.now().toString(36)}`, storytellerName: "Бабушка Проба", spoken: "ru", book: "ru", consent: "1" },
  });
  expect(made.status(), await made.text()).toBe(201);
  const headers = { "x-family-token": ((await made.json()) as { token: string }).token };
  const paid = await page.request.post("/api/checkout", { headers, data: { plan: "digital-3", extras: [], idempotencyKey: `e2e-816-${Date.now()}` } });
  expect(paid.ok(), await paid.text()).toBe(true);
  const link = await page.request.post("/api/voices/link", { headers, data: {} });
  const { path } = (await link.json()) as { path: string };
  const voices = async () => ((await (await page.request.get("/api/voices", { headers })).json()) as { voices: unknown[] }).voices.length;

  await page.goto(path);
  await page.getByTestId("voice-name").fill("Анна");
  await page.getByTestId("voice-relation").selectOption("granddaughter");
  await page.getByTestId("voice-agree").check();
  await record(page);
  await expect(auto(page)).toBeVisible();

  await test.step("сняли согласие посреди отсчёта → не уходит; отметили снова → отсчёт сначала", async () => {
    await page.getByTestId("voice-agree").uncheck();
    await expect(auto(page)).toHaveCount(0);
    await page.waitForTimeout(11_000);
    expect(await voices()).toBe(0);
  });

  await test.step("сервер принял голос, ответ не дошёл → отказ, повтор не создаёт второй", async () => {
    // не page.route: WebKit не отдаёт перехвату содержимое файла в multipart, и сервер получил бы пустую запись
    await page.evaluate(() => {
      const real = window.fetch;
      window.fetch = async (...a) => {
        const res = await real(...a);
        if (!String(a[0]).includes("/api/voices/r/")) return res;
        window.fetch = real;
        Object.assign(window, { __lostAnswer: res.status });
        throw new TypeError("Load failed");
      };
    });
    await page.getByTestId("voice-agree").check();
    await expect(auto(page)).toBeVisible();
    await expect.poll(() => page.evaluate(() => (window as unknown as { __lostAnswer?: number }).__lostAnswer), { timeout: 30_000 }).toBe(201);
    await expect(page.getByTestId("record-send")).toBeEnabled({ timeout: 30_000 });
    expect(await voices()).toBe(1);
    await page.getByTestId("record-send").click();
    await expect(page.getByTestId("voice-done")).toBeVisible({ timeout: 30_000 });
    expect(await voices()).toBe(1);
  });
});
