// Б3-2: сайт «как в проде» — аккаунтов, семейного древа и Рода нет (3-08, 3-47, 4-41, 9-06). Запуск с flags = «как в проде».
import { skipWelcome } from "../../support";
import { vidno } from "../b32-support";
import { expect, osmotr } from "../stand";

const NET = "a".repeat(64);
const ROD = /«?ваш род|позвать родн|как связаны книги|общий предок/i;

osmotr("Как в проде: аккаунтов и Рода нет", { role: "гость", timeoutMin: 8 }, async ({ page, osm }) => {
  const netStr = (nn: string, paths: string[]) => osm.check(`${nn} Нет такой страницы: ${paths.map((p) => p.split("?")[0]!.replace(NET, "…")).join(", ")}`, async () => {
    const itogi: string[] = [];
    for (const p of paths) itogi.push(`${p.split("?")[0]!.replace(NET, "…")} ${(await page.goto(p))!.status()}`);
    osm.note(itogi.join(" · "));
    expect(itogi.filter((x) => !x.endsWith(" 404"))).toEqual([]);
  });
  await netStr("9-06 3-08", ["/login", "/account"]);
  await netStr("3-08 3-47", ["/account/links"]);
  await netStr("4-41 3-08", ["/account/rod", "/account/rod/invite", "/account/rod/confirm", "/account/rod/anchor", "/account/rod/add", "/account/rod/manage", `/rod/${NET}`]);
  await osm.check("9-06 4-41 Старт: нет поля почты и слов о Роде", async () => {
    await page.goto(`/start?country=KZ&rod=${NET}`);
    await expect(page.locator("form[data-ready]")).toHaveCount(1);
    await expect(page.getByTestId("start-email")).toHaveCount(0);
    expect(await vidno(page, ROD)).toEqual([]);
  });
  const b = await osm.step("9-06 3-08 Книга создаётся и открывается по ссылке", async () => {
    const k = await osm.start({ what: "как в проде", narrator: "Анна" });
    await skipWelcome(page, k.token);
    await page.goto(`/f/${k.token}`);
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
    return k;
  });
  await osm.check("3-47 4-41 Древо одной книги, старый адрес со слоем «Семья»", async () => {
    for (const q of ["", "?layer=family&open=all", "?layer=rod&open=all"]) {
      expect((await page.goto(`/f/${b.token}/tree${q}`))!.status()).toBe(200);
      await expect(page.getByRole("heading", { name: /Древо семьи/ })).toBeVisible();
      for (const id of ["tree-layers", "family-branches", "family-links", "family-layer-err"]) await expect(page.getByTestId(id)).toHaveCount(0);
      expect(await vidno(page, ROD)).toEqual([]);
    }
  });
});
