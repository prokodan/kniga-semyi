// Б3-1, третий заход: строки, где готовый тест проверял другое.
import type { Page } from "@playwright/test";
import { SAVED_ANY, SAVED_WAIT } from "../../support";
import { db, mic, must, newBook, seen } from "../b31";
import { expect, osmotr } from "../stand";

const h1 = (p: Page) => p.getByRole("heading", { level: 1 });
async function openRecord(page: Page, token: string) {
  await page.goto(`/record/${token}`);
  await expect(h1(page)).toBeVisible({ timeout: 40_000 });
  await page.locator('input[type="file"]').first().waitFor({ state: "attached", timeout: 40_000 });
}

osmotr("1-34 Микрофон запрещён, потом разрешён: подсказка, файл, запись идёт", { role: "рассказчик", timeoutMin: 5 }, async ({ page, osm }) => {
  await mic(page, 8);
  // Запрет живёт в sessionStorage: «разрешил в настройках» — убрать пометку и вернуться на страницу.
  await page.addInitScript(() => {
    localStorage.setItem("ks:mic-hint-hidden", "1");
    const ask = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia = async (c) => {
      if (!sessionStorage.getItem("osm:mic-ok")) throw new DOMException("нет доступа", "NotAllowedError");
      return ask(c);
    };
  });
  const f = await newBook(osm, page, { what: "микрофон запрещён" });
  await osm.step("Запретил микрофон, «Начать запись»", async () => {
    await openRecord(page, f.token);
    await page.getByRole("button", { name: "Начать запись" }).click();
    await page.waitForTimeout(1_500);
  });
  await osm.check("Экран говорит, как разрешить микрофон, и предлагает файл", async () => {
    const text = await seen(page);
    const at = text.search(/микрофон/i);
    osm.note(`на экране: ${text.slice(Math.max(0, at - 60), at + 260)}`);
    expect(text).toMatch(/микрофон/i);
    await expect(page.getByText(/загрузить запись/i).first()).toBeVisible();
  });
  await osm.step("Разрешил в настройках, вернулся на страницу, записал", async () => {
    await page.evaluate(() => sessionStorage.setItem("osm:mic-ok", "1"));
    await page.reload();
    await page.getByRole("button", { name: "Начать запись" }).click();
    await page.waitForTimeout(6_000);
    await page.getByRole("button", { name: "Готово" }).click();
  });
  await osm.check("Рассказ отправлен и лежит в книге", async () => {
    await page.getByRole("button", { name: "Отправить рассказ" }).click();
    await expect(page.getByText(SAVED_ANY)).toBeVisible(SAVED_WAIT);
    const rows = await must<{ id: string }[]>("рассказы", db().from("stories").select("id").eq("family_id", f.familyId).neq("status", "skipped"));
    expect(rows.length).toBeGreaterThan(0);
  });
});
