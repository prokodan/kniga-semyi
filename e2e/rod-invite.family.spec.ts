// Р5в (docs/v3/ROD.md §6, §8.1–§8.3, §10.1; флаг rod_v1, в e2e включены все флаги): приглашение в Род. Телефон 390 px, без ИИ,
// семьи вымышленные (из тестов Р1а и Р3а), каждая — в своём браузере.
//  1) три шага → страница ссылки без единого имени (на экране и в коде) → «Продолжить» → своя книга → запрос → у пригласившего
//     название, имя сокращённо и почта маской → «Да, это наши» → Род у обеих семей, о другой семье — только число;
//  2) отозванная, просроченная, использованная и чужая ссылка — один и тот же экран; «Не знаю этих людей»;
//  3) свежий код: без него ни ссылки, ни подтверждения.
// Выключенный флаг — rod-invite.prod.spec.ts. Снимки — e2e-screens/rod-invite/.
import { expect, test, type Page } from "@playwright/test";
import { brothersFamily } from "@/lib/tree/fixtures/brothers";
import { ownBook } from "@/lib/tree/fixtures/two-books";
import { createBook, db, family, fill, invite, must, newEmail, other, shots, VIEW, type Host } from "./rod-support";

test.use({ viewport: VIEW });
// свои адреса x-forwarded-for: лимит «20 кодов на IP в час» общий у всех спеков (сайт за localhost видит один IP)
const IP = (who: "host" | "guest") => `198.51.100.${(who === "host" ? 71 : 73) + (test.info().project.name === "pixel" ? 1 : 0)}`;
test.beforeEach(async ({ page }) => page.context().setExtraHTTPHeaders({ "x-forwarded-for": IP("host") }));

const shot = shots("rod-invite");
const THROUGH = "Лоскутов Фёдор Кузьмич";
/** Пригласившая семья: книга бабушки. */
const hostFamily = (page: Page) => family(page, "Книга Лоскутовых", ownBook("grandmother"));

/** Ни на экране, ни в коде страницы: имена людей, название книги, почта и id пригласившей семьи */
async function clean(page: Page, h: Host) {
  const sent = await page.content();
  for (const secret of ["Лоскут", "Кузьмич", "Аграфена", h.email, h.id]) expect(sent, "данных пригласившей семьи на странице нет").not.toContain(secret);
}

test("пригласить → страница ссылки без имён → своя книга → запрос → «Да, это наши»", async ({ page, browser }) => {
  test.setTimeout(240_000);
  const h = await hostFamily(page);
  await page.goto("/account");
  await page.getByTestId("account-rod-link").click();
  await expect(page).toHaveURL(/\/account\/rod$/);
  await shot(page, "01-rod");
  const link = await invite(page, h, THROUGH, shot);

  const guest = await other(browser, IP("guest"));
  await test.step("ссылка без входа: ни имён, ни чья она", async () => {
    const res = await guest.goto(link);
    expect(res!.headers()["x-robots-tag"]).toContain("noindex");
    expect(res!.headers()["referrer-policy"]).toBe("same-origin");
    await expect(guest.getByTestId("rod-guest")).toBeVisible();
    await clean(guest, h);
    await shot(guest, "05-link");
  });

  await test.step("«Продолжить» → старт книги → сразу к запросу", async () => {
    await guest.getByTestId("rod-continue").click();
    await expect(guest).toHaveURL(/\/start\?/);
    // страна выбирается на шаге 0 — ссылка-приглашение переживает и его
    const url = new URL(guest.url());
    if (!url.searchParams.get("country")) {
      url.searchParams.set("country", "KZ");
      await guest.goto(url.toString());
    }
    await createBook(guest, "Книга Платона", "Платон", newEmail());
    await expect(guest).toHaveURL(/\/rod\/[0-9a-f]{64}$/);
    await expect(guest.getByTestId("rod-request")).toBeVisible();
    await expect(guest.getByTestId("rod-sees")).toContainText("Книга Платона");
    await clean(guest, h);
    await shot(guest, "06-request");
    await guest.getByTestId("rod-ok").check();
    await guest.getByTestId("rod-send").click();
    await expect(guest.getByTestId("rod-notice")).toHaveAttribute("data-result", "sent");
    await expect(guest.getByTestId("rod-waiting")).toBeVisible();
    await clean(guest, h);
    await shot(guest, "07-waiting");
  });

  const guestBook = (await guest.getByTestId("rod-book").getAttribute("data-family"))!;
  await fill(guestBook, brothersFamily("brother", "family"));

  await test.step("у пригласившего — карточка без людей древа → «Да, это наши»", async () => {
    await page.goto("/account/rod");
    const ask = page.getByTestId("rod-ask");
    await expect(ask).toContainText("Книга Платона");
    await expect(ask).toContainText(/r•+@e•+\.test/); // почта маской, домен тоже
    for (const name of brothersFamily("brother", "family").entities.map((e) => e.name_ru)) expect(await page.content()).not.toContain(name);
    await expect(page.getByTestId("rod-families")).toHaveCount(0);
    await shot(page, "08-ask");
    await page.getByTestId("rod-yes").click();
    await expect(page.getByTestId("rod-notice")).toHaveAttribute("data-result", "confirmed");
    await expect(page.getByTestId("rod-families")).toHaveAttribute("data-count", "2");
    await expect(page.getByTestId("rod-ask")).toHaveCount(0);
    await shot(page, "09-confirmed");
  });

  await test.step("у вступившей семьи Род есть, чужих имён нет; ссылка использована", async () => {
    await guest.goto("/account/rod");
    await expect(guest.getByTestId("rod-families")).toHaveAttribute("data-count", "2");
    await clean(guest, h);
    await guest.goto(link);
    await expect(guest.getByTestId("rod-gone")).toBeVisible();
    await clean(guest, h);
  });
  await guest.context().close();
});

test("отозванная, просроченная и чужая ссылка — один экран; «Не знаю этих людей»", async ({ page, browser }) => {
  test.setTimeout(240_000);
  const h = await hostFamily(page);
  const revoked = await invite(page, h, THROUGH);
  await page.getByTestId("rod-revoke").click();
  await expect(page.getByTestId("rod-notice")).toHaveAttribute("data-result", "revoked");
  await expect(page.getByTestId("rod-invite")).toHaveCount(0);

  const old = await invite(page, h, THROUGH);
  await must("срок вышел", db().from("rod_invites").update({ expires_at: new Date(Date.now() - 60_000).toISOString() }).eq("family_id", h.id));
  await page.goto("/account/rod");
  await expect(page.getByTestId("rod-book")).toBeVisible();
  await expect(page.getByTestId("rod-invite")).toHaveCount(0);

  const guest = await other(browser, IP("guest"));
  const alien = new URL(`/rod/${"f".repeat(64)}`, revoked).toString();
  const texts: string[] = [];
  for (const link of [revoked, old, alien]) {
    await guest.goto(link);
    await expect(guest.getByTestId("rod-gone")).toBeVisible();
    await clean(guest, h);
    texts.push((await guest.locator("main").innerText()).trim());
  }
  expect(new Set(texts).size, "экраны неотличимы").toBe(1);
  await shot(guest, "10-gone");

  await test.step("запрос пришёл, но люди незнакомы", async () => {
    const link = await invite(page, h, THROUGH);
    await guest.goto(`/start?country=KZ&rod=${link.split("/").pop()}`);
    await createBook(guest, "Книга Незнакомцев", "Нина", newEmail());
    await expect(guest.getByTestId("rod-request")).toBeVisible();
    await guest.getByTestId("rod-ok").check();
    await guest.getByTestId("rod-send").click();
    await expect(guest.getByTestId("rod-waiting")).toBeVisible();
    await page.goto("/account/rod");
    await page.getByTestId("rod-no").click();
    await expect(page.getByTestId("rod-notice")).toHaveAttribute("data-result", "declined");
    await expect(page.getByTestId("rod-ask")).toHaveCount(0);
    await guest.goto("/account/rod");
    await expect(guest.getByTestId("rod-book")).toBeVisible();
    await expect(guest.getByTestId("rod-waiting")).toHaveCount(0);
    await expect(guest.getByTestId("rod-families")).toHaveCount(0);
  });
  await guest.context().close();
});

test("код старше 10 минут: ни ссылки, ни «Да, это наши» без нового кода", async ({ page }) => {
  test.setTimeout(120_000);
  const h = await hostFamily(page);
  const { data } = await db().from("family_members").select("account_id").eq("family_id", h.id).eq("role", "owner").single();
  const stale = () => must("код устарел", db().from("auth_sessions").update({ reauth_at: new Date(Date.now() - 11 * 60_000).toISOString() }).eq("account_id", data!.account_id));
  await stale();
  await page.goto(`/account/rod/invite?book=${h.id}&person=${h.person(THROUGH)}&step=2`);
  await expect(page.getByTestId("rod-reauth")).toBeVisible();
  await expect(page.getByTestId("rod-get")).toHaveCount(0);
  await shot(page, "11-reauth");
  // код устарел, пока читали предупреждение: действие тоже не пройдёт
  await must("код свежий", db().from("auth_sessions").update({ reauth_at: new Date().toISOString() }).eq("account_id", data!.account_id));
  await page.reload();
  await page.getByTestId("rod-ok").check();
  await stale();
  await page.getByTestId("rod-get").click();
  await expect(page.getByTestId("rod-reauth")).toBeVisible();
  await page.goto("/account/rod");
  await expect(page.getByTestId("rod-invite")).toHaveCount(0);
});
