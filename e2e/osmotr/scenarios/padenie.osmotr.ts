// Временный сценарий на временной ветке: в main не идёт. Проверяет сам стенд: падение, повтор, подсказки, закрытие секретов.
import { expect, osmotr } from "../stand";

osmotr("Нарочно упавший", { role: "проверка стенда", places: ["mock"] }, async ({ page, osm }) => {
  const token = "aBcDeFgHiJkLmNoPqRsTuVwX12345678";
  await osm.step("Плохая вёрстка", async () => {
    await page.goto("/contacts"); await page.waitForTimeout(1500);
    await page.evaluate((t) => {
      document.querySelector("h1")!.insertAdjacentHTML("afterend",
        `<button style="width:20px;height:20px;min-height:0;padding:0">x</button><div style="width:3000px;height:10px;background:red"></div>` +
        `<div style="width:60px;overflow:hidden;white-space:nowrap">Очень длинный обрезанный текст</div><p>http://127.0.0.1:3000/f/${t}</p>`);
      console.error("ссылка семьи http://127.0.0.1:3000/f/" + t);
    }, token);
  });
  await osm.check("Мягкая проверка", async () => { expect(1).toBe(process.env.GITHUB_RUN_ATTEMPT === "1" ? 2 : 1); });
  await osm.step("Падает в первый раз", async () => {
    if (process.env.GITHUB_RUN_ATTEMPT === "1") await expect(page.getByText(`/f/${token}-нет`)).toBeVisible({ timeout: 1000 });
  });
});

osmotr("Сразу хороший", { role: "проверка стенда", places: ["mock"] }, async ({ page, osm }) => {
  await osm.step("Контакты", async () => { await page.goto("/contacts"); });
});
