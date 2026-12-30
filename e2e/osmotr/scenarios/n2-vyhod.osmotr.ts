// ПР2, строки 9-N06 и 9-N08: «Выйти» без сети и ссылка передачи, открытая не той почтой (#1928, #1927). В чужом b3-1-g7 таких шагов нет.
import { akk, otkryt, setEst, setiNet, uchastnik, vladelec } from "../b32-support";
import { expect, osmotr } from "../stand";

osmotr("Выйти без сети и вошли не той почтой", { role: "владелец", timeoutMin: 8 }, async ({ page, osm }) => {
  const b = await osm.step("Книга и её владелец", () => vladelec(osm, { what: "выход", narrator: "Анна", page }), { shot: false });
  await osm.check("9-N06 «Выйти» без сети: «Выйти не получилось», человек ещё внутри", async () => {
    await page.goto("/account");
    await page.getByTestId("account-nav-avatar").click();
    await setiNet(page);
    await page.getByTestId("account-nav-logout").click();
    await expect(page.getByTestId("logout-fail")).toBeVisible();
    await expect(page.getByTestId("logout-fail")).toContainText("Выйти не получилось");
    await expect(page).toHaveURL(/\/account$/);
    await setEst(page);
  });
  await osm.check("9-N06 Сеть вернулась: ещё в аккаунте, «Выйти» срабатывает", async () => {
    await page.goto("/account");
    await expect(page.getByTestId("account-email")).toBeVisible();
    await page.getByTestId("account-nav-avatar").click();
    await page.getByTestId("account-nav-logout").click();
    await expect(page).toHaveURL(/\/login/); // после выхода сайт сам уводит из кабинета
    await expect(page.getByTestId("auth-email")).toBeVisible();
    await page.waitForLoadState();
    await otkryt(page, "/account");
    await expect(page).toHaveURL(/\/login/);
  });
  const novy = osm.email("novy");
  const p = await osm.person();
  const link = await osm.step("Владелец передаёт книгу соавтору", async () => {
    await osm.login(novy, p);
    await uchastnik(novy, b.id, "editor");
    await osm.login(b.email, page);
    await page.goto(`/account/books/${b.id}`);
    const to = page.getByTestId("transfer-to");
    if ((await to.locator("option").count()) > 1) await to.selectOption(await akk(novy));
    await page.getByTestId("transfer-confirm").check();
    await page.getByTestId("transfer-submit").click();
    const l = new URL((await page.getByTestId("dev-transfer-link").getAttribute("href"))!, "http://x").pathname;
    osm.secret(l.split("/").pop()!);
    return l;
  }, { shot: false });
  const ch = await osm.person();
  await osm.check("9-N08 Приглашение открыто не той почтой: сказано об этом, есть «Войти другой почтой»", async () => {
    await osm.login(osm.email("chuzhoy"), ch);
    await ch.goto(link);
    await expect(ch.getByTestId("transfer-err")).toHaveAttribute("data-err", "other_account");
    await expect(ch.getByTestId("transfer-accept")).toHaveCount(0);
    await expect(ch.getByTestId("transfer-switch")).toHaveText("Войти другой почтой");
  }, { page: ch });
  await osm.check("9-N08 «Войти другой почтой»: вышли из прежнего, зовут войти", async () => {
    await ch.getByTestId("transfer-switch").click();
    await expect(ch).toHaveURL(/\/login\?next=/);
    await expect(ch.getByTestId("auth-email")).toBeVisible();
    expect(new URL(ch.url()).searchParams.get("next")).toBe(link);
  }, { page: ch });
});
