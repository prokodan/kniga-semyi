// #2005: кнопка отправки отвечает на нажатие и переживает обрыв связи — на форме «Имя» в настройках аккаунта (у всех форм кабинета и
// центра те же ActionForm и SubmitButton, сторож — components/ui/form/form.test.ts). Почты — выдуманные, своя на прогон и проект.
import { expect, test, type Page, type Route } from "@playwright/test";

const IP = () => (test.info().project.name === "pixel" ? "198.51.100.93" : "198.51.100.92");

async function openSettings(page: Page) {
  await page.context().setExtraHTTPHeaders({ "x-forwarded-for": IP() });
  await page.goto("/login?next=%2Faccount%2Fsettings");
  await page.getByTestId("auth-email").fill(`knopka-2b-${test.info().project.name}-${Date.now().toString(36)}@e2e.test`);
  await page.getByTestId("auth-send").click();
  const code = ((await page.getByTestId("dev-code").locator("strong").textContent()) ?? "").trim();
  await page.getByTestId("auth-code").fill(code);
  await page.getByTestId("auth-verify").click();
  await expect(page.getByTestId("settings-name-save")).toBeVisible();
}

/** Перехват только отправки формы: страницы и картинки идут как обычно. */
const onSubmit = (page: Page, what: (r: Route) => Promise<void>) => page.route("**/account/settings**", (r) => (r.request().method() === "POST" ? what(r) : r.fallback()));

test("медленный интернет: кнопка сразу говорит «Сохраняем…», второй раз не нажимается, ширина прежняя", async ({ page }) => {
  await openSettings(page);
  let sent = 0;
  await onSubmit(page, async (r) => {
    sent++;
    await new Promise((ok) => setTimeout(ok, 3000));
    await r.continue();
  });
  const button = page.getByTestId("settings-name-save");
  await page.getByTestId("settings-name-input").fill("Проверка 2Б");
  const before = (await button.boundingBox())!;
  await button.click();
  await expect(button).toHaveText("Сохраняем…", { timeout: 1000 });
  await expect(button).toBeDisabled();
  await expect(button).toHaveAttribute("aria-busy", "true");
  expect(Math.round((await button.boundingBox())!.width)).toBe(Math.round(before.width));
  await button.click({ force: true, noWaitAfter: true }).catch(() => undefined); // нетерпеливое второе нажатие
  await page.getByTestId("settings-name-input").press("Enter");
  await expect(page.getByTestId("settings-name-note")).toHaveAttribute("data-note", "ok");
  expect(sent).toBe(1);
  await expect(button).toHaveText("Сохранить имя");
  await expect(button).toBeEnabled();
});

test("обрыв связи: причина над кнопкой, введённое на месте, «Попробовать ещё раз» сохраняет", async ({ page }) => {
  await openSettings(page);
  await onSubmit(page, (r) => r.abort("internetdisconnected"));
  const button = page.getByTestId("settings-name-save");
  const input = page.getByTestId("settings-name-input");
  await input.fill("Проверка 2Б");
  await button.click();
  const fail = page.getByTestId("form-fail");
  await expect(fail).toHaveText("Нет связи. Проверьте интернет и попробуйте ещё раз.");
  expect((await fail.boundingBox())!.y).toBeLessThan((await button.boundingBox())!.y);
  await expect(input).toHaveValue("Проверка 2Б");
  await expect(button).toHaveText("Попробовать ещё раз");

  await page.unroute("**/account/settings**");
  await button.click();
  await expect(page.getByTestId("settings-name-note")).toHaveAttribute("data-note", "ok");
  await expect(input).toHaveValue("Проверка 2Б");
  await expect(fail).toHaveCount(0);
});
