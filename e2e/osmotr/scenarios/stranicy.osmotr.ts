// Б1 (#1877): открытые страницы без входа — ничего не создаёт, поэтому можно и на staging-read.
import { openSiteMenu } from "../../support";
import { expect, osmotr } from "../stand";

const PAGES: [string, string][] = [
  ["Главная", "/"],
  ["Цены", "/pricing"],
  ["Центры", "/centers"],
  ["Контакты", "/contacts"],
  ["Начать книгу", "/start?country=KZ"],
  ["Вход", "/login"],
];

osmotr("Открытые страницы сайта", { role: "гость", places: ["mock", "staging-read"] }, async ({ page, osm }) => {
  for (const [name, url] of PAGES)
    await osm.check(name, async () => {
      const res = await page.goto(url);
      expect(res?.status(), "ответ страницы").toBeLessThan(400);
      await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
    });
  await osm.check("Меню сайта", async () => {
    await page.goto("/");
    await openSiteMenu(page);
    await expect(page.getByRole("banner").getByRole("link", { name: "Войти" })).toBeVisible();
  });
});
