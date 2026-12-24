// Б3-2: аккаунты есть, семейного древа и Рода нет (3-47, 4-41). Флаги family_tree, rod_v1, rod_discount выключает playwright.config.ts.
import { ownBook } from "@/lib/tree/fixtures/two-books";
import { eshche, vidno, vladelec } from "../b32-support";
import { expect, osmotr } from "../stand";

const NET = "a".repeat(64);
const ROD = /ваш род|позвать родн|как связаны книги|общий предок/i;

osmotr("Две книги без семейного древа и Рода", { role: "владелец", timeoutMin: 8 }, async ({ page, osm }) => {
  const a = await osm.step("Первая книга", () => vladelec(osm, { what: "первая", page, src: ownBook("grandmother") }), { shot: false });
  await osm.step("Вторая книга", () => eshche(osm, { what: "вторая", narrator: "Пётр", page, email: a.email }), { shot: false });
  await osm.check("3-47 4-41 «Мои книги»: ни «Как связаны книги», ни Рода", async () => {
    await page.goto("/account");
    await expect(page.getByTestId("account-links-link")).toHaveCount(0);
    await expect(page.getByTestId("account-rod-link")).toHaveCount(0);
    expect(await vidno(page, ROD)).toEqual([]);
  });
  for (const q of ["", "?layer=family&open=all", "?layer=rod&open=all"]) {
    await osm.check(`3-47 4-41 Древо${q ? `, старый адрес ${q.split("&")[0]}` : ""}: одна книга, без переключателя`, async () => {
      expect((await page.goto(`/f/${a.token}/tree${q}`))!.status()).toBe(200);
      await expect(page.getByTestId("tree")).toBeVisible();
      for (const id of ["tree-layers", "family-branches", "family-links", "family-layer-err"]) await expect(page.getByTestId(id)).toHaveCount(0);
      expect(await vidno(page, ROD)).toEqual([]);
    });
  }
  await osm.check("3-47 4-41 «Как связаны книги» и страницы Рода: страницы нет", async () => {
    const itogi: string[] = [];
    for (const p of ["/account/links", "/account/rod", "/account/rod/invite", "/account/rod/confirm", "/account/rod/anchor", "/account/rod/add", "/account/rod/manage", `/rod/${NET}`]) itogi.push(`${p.replace(NET, "…")} ${(await page.goto(p))!.status()}`);
    osm.note(itogi.join(" · "));
    expect(itogi.filter((x) => !x.endsWith(" 404"))).toEqual([]);
  });
  await osm.check("4-41 Старт со ссылкой Рода: обычный", async () => {
    expect((await page.goto(`/start?country=KZ&rod=${NET}`))!.status()).toBe(200);
    expect(await vidno(page, ROD)).toEqual([]);
  });
});
