// П3 № 7: ушли со страницы записи на обычном вопросе — телефон говорит об этом серверу, и глава не ждёт таймера.
// На уточнении сигнал был и раньше (#321). Открыли и закрыли страницу без рассказа — сигнала нет.
import { expect, test, type Page } from "@playwright/test";
import { agreeConsent, audioFile, SAVED, SAVED_WAIT, startFirstStory, startFormReady } from "./support";

/** Тела сигналов «ушли»: sendBeacon шлёт их и из закрывающейся страницы — перехватываем в самой странице. */
async function watchLeave(page: Page) {
  const said: Record<string, unknown>[] = [];
  await page.exposeFunction("__left", (body: string) => void said.push(JSON.parse(body)));
  await page.addInitScript(() => {
    const send = navigator.sendBeacon.bind(navigator);
    navigator.sendBeacon = (url, body) => {
      if (String(url).endsWith("/leave")) (window as unknown as { __left: (b: string) => void }).__left(String(body));
      return send(url, body);
    };
  });
  return said;
}

/** Свернули браузер и вернулись — как на телефоне (без закрытия страницы). */
async function hideAndShow(page: Page) {
  for (const state of ["hidden", "visible"]) {
    await page.evaluate((s) => {
      Object.defineProperty(document, "visibilityState", { configurable: true, get: () => s });
      document.dispatchEvent(new Event("visibilitychange"));
    }, state);
  }
}

test("ушли на обычном вопросе: один сигнал о записанном рассказе; без рассказа — ни одного", async ({ page }) => {
  const said = await watchLeave(page);
  await page.goto("/start?country=KZ&pack=koryo");
  await startFormReady(page);
  await page.getByLabel("Как назовём книгу?").fill(`Книга семьи E2E П3 ${Date.now().toString(36)}`);
  await page.getByLabel("Имя, как зовут в семье").fill("Дедушка Борис");
  await agreeConsent(page);
  await page.getByRole("button", { name: "Создать книгу" }).click();
  await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
  await startFirstStory(page);
  const h1 = page.getByRole("heading", { level: 1 });
  await expect(h1).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('input[type="file"]')).toBeAttached();

  await hideAndShow(page); // ничего не рассказали
  expect(said).toEqual([]);

  const first = (await h1.textContent())!.trim();
  const made = page.waitForResponse((r) => r.url().endsWith("/api/stories") && r.request().method() === "POST");
  await page.locator('input[type="file"]').setInputFiles(audioFile("otvet.wav", 1));
  await page.getByRole("button", { name: "Отправить рассказ" }).click();
  const { storyId } = (await (await made).json()) as { storyId: string };
  await expect(page.getByText(SAVED)).toBeVisible(SAVED_WAIT);
  await page.getByTestId("record-skip").click(); // «хватит уточнять» → следующий, обычный вопрос
  await expect(page.getByText(/· уточнение/)).toBeHidden();
  await expect(h1).toBeVisible({ timeout: 60_000 });
  await expect(h1).not.toHaveText(first);

  const got = page.waitForResponse((r) => r.url().endsWith("/leave"));
  await hideAndShow(page);
  await expect.poll(() => said.length).toBe(1);
  expect(said[0]).toMatchObject({ storyId });
  expect((await got).status()).toBe(200);

  await hideAndShow(page); // второй раз о том же рассказе не говорим
  expect(said).toHaveLength(1);
});
