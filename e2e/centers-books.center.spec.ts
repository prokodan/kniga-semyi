// Ц5 (флаг centers_v1, docs/v3/CENTERS.md §4.4–§4.6, §12.2): книги центра на телефоне.
//   1) три ответа на показ с планшета → в кабинете список и карточка: имя и ход видны всегда, текст открывается только с разрешения;
//   2) старейшины: внести, увидеть на планшете имя без телефона, в базе телефон — шифртекст;
//   3) книга у семьи без показа → «Попросить доступ» → семья отвечает одной кнопкой и сама меняет показ.
// Флаг выключен — спек пропускается: прежний кабинет держит center.spec.ts.
import { expect, test } from "@playwright/test";
import { bookFromTablet, pairTablet } from "./centers-books-support";
import { addMember, CENTERS_ON, db, enterByEmail, must, newCenter, tidy } from "./centers-support";
import { emailHmac } from "../lib/auth/core";
import { E2E_ENV } from "./support";

test.use({ viewport: { width: 390, height: 844 }, extraHTTPHeaders: { "x-forwarded-for": "198.51.100.71" } });
test.beforeEach(() => test.skip(!CENTERS_ON, "centers_v1 выключен"));

test("от планшета до карточки, старейшины, просьба о доступе", async ({ page, browser, baseURL }) => {
  test.setTimeout(240_000);
  const run = Date.now().toString(36);
  const org = await newCenter(`Музей ${run}`);
  const mail = { staff: `books-${run}@e2e.test`, owner: `family-${run}@e2e.test` };
  const name = { none: `Пример Молчанов ${run}`, staff: `Пример Читаев ${run}`, screen: `Пример Показов ${run}` };

  const kiosk = await browser.newContext({ baseURL, viewport: { width: 1180, height: 820 }, extraHTTPHeaders: { "x-forwarded-for": "198.51.100.72" } });
  const { volunteer } = await pairTablet(kiosk, baseURL!, org);

  await test.step("пустой центр: первый шаг понятен", async () => {
    await page.goto("/center");
    await enterByEmail(page, mail.staff);
    await expect(page.getByTestId("center-none")).toBeVisible();
    await addMember(org, mail.staff, "staff");
    await page.goto("/center/families"); // прежний адрес ведёт сюда же
    await expect(page).toHaveURL(/\/center\/books$/);
    await expect(page.getByTestId("books-empty")).toBeVisible();
    await tidy(page, "20-books-empty");
  });

  const none = await bookFromTablet(kiosk.request, name.none, { plan: "later", staff: false, screen: false });
  const staff = await bookFromTablet(kiosk.request, name.staff, { plan: "center", staff: true, screen: false });
  await bookFromTablet(kiosk.request, name.screen, { plan: "now", staff: true, screen: true });

  await test.step("список и карточки: имя — всегда, чтение — с разрешения", async () => {
    await page.goto("/center/books");
    await expect(page.getByTestId("book-row")).toHaveCount(3);
    for (const n of Object.values(name)) await expect(page.getByTestId("books-list")).toContainText(n);
    await tidy(page, "21-books");

    await page.goto(`/center/books/${none}`);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(name.none);
    await expect(page.getByTestId("book-closed")).toBeVisible();
    await expect(page.getByTestId("book-open")).toHaveCount(0);
    await expect(page.getByTestId("book-ask")).toHaveCount(0); // книга ещё у центра: спросить можно самого рассказчика
    expect((await page.goto(`/center/tree/${none}`))!.status()).toBe(404);

    await page.goto(`/center/books/${staff}`);
    await tidy(page, "22-book");
    expect((await page.request.get((await page.getByTestId("book-open").getAttribute("href"))!)).status()).toBe(200);
  });

  await test.step("старейшины: имя и день — на планшет, телефон — только здесь", async () => {
    await page.goto("/center/elders");
    await expect(page.getByTestId("elders-empty")).toBeVisible();
    const form = page.getByTestId("elder-form");
    await form.locator("[name=name]").fill(`Пример Ожидаев ${run}`);
    await form.locator("[name=phone]").fill("+7 700 000 11 22");
    await form.locator("[name=volunteer]").selectOption({ label: volunteer });
    await form.locator("[name=agreed]").check();
    // #1957: ошибка в одном поле не стирает остальные
    await form.locator("[name=phone]").fill("+7 7");
    await form.getByRole("button").click();
    await expect(form.getByRole("alert")).toHaveAttribute("data-note", "bad_phone");
    await expect(form.locator("[name=name]")).toHaveValue(`Пример Ожидаев ${run}`);
    await expect(form.locator("[name=phone]")).toHaveValue("+7 7");
    await expect(form.locator("[name=volunteer] option:checked")).toHaveText(volunteer);
    await expect(form.locator("[name=agreed]")).toBeChecked();
    expect(page.url()).not.toMatch(/Ожидаев|%D0|7%207/);
    await form.locator("[name=phone]").fill("+7 700 000 11 22");
    await form.getByRole("button").click();
    await expect(page.getByTestId("elder-note")).toHaveAttribute("data-note", "added");
    await expect(form.locator("[name=name]")).toHaveValue(""); // внесли — форма снова пустая
    await expect(page.getByTestId("elder-row")).toContainText("+7 700 000 11 22");
    await tidy(page, "23-elders");

    const [row] = await must<Record<string, unknown>[]>("старейшина", db().from("org_elders").select("*").eq("org_id", org));
    expect(JSON.stringify(row)).not.toMatch(/Ожидаев|700 000|7000001122/);
    const tablet = await kiosk.newPage();
    await tablet.goto("/kiosk/queue");
    await expect(tablet.getByTestId("kiosk-expected")).toContainText(`Пример Ожидаев ${run}`);
    expect(await tablet.content()).not.toContain("000 11 22");
    await tablet.screenshot({ path: "e2e-screens/centers/1180-24-today.jpg", type: "jpeg", quality: 60, fullPage: true });
  });

  const ctx = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, extraHTTPHeaders: { "x-forwarded-for": "198.51.100.73" } });
  const owner = await ctx.newPage();
  await test.step("книга у семьи: просим доступ один раз", async () => {
    await owner.goto("/login");
    await enterByEmail(owner, mail.owner);
    await expect(owner).toHaveURL(/\/account$/);
    // передача книги семье — экраны Ц6; здесь — то, что от неё останется в базе
    const [me] = await must<{ id: string }[]>("аккаунт", db().from("accounts").select("id").eq("email_hmac", emailHmac(E2E_ENV.AUTH_PEPPER, mail.owner)));
    await must("владелец", db().from("family_members").insert({ family_id: none, account_id: me!.id, role: "owner" }));
    await must("у семьи", db().from("org_books").update({ custody: "family", handed_at: new Date().toISOString() }).eq("family_id", none));

    await page.goto(`/center/books/${none}`);
    await expect(page.getByTestId("book-ask")).toHaveAttribute("data-open", "true");
    await tidy(page, "25-ask");
    await page.getByTestId("book-ask").getByRole("button").click();
    await expect(page.getByTestId("book-note")).toHaveAttribute("data-note", /^asked/);
    await expect(page.getByTestId("book-ask-wait")).toBeVisible();
  });

  await test.step("семья: «Разрешить», потом сама убирает показ — у центра книга сразу закрыта", async () => {
    await owner.goto(`/account/books/${none}`);
    const block = owner.getByTestId("center-show");
    await expect(block.getByTestId("center-ask")).toBeVisible();
    await tidy(owner, "26-family-ask");
    await block.getByTestId("center-ask-yes").click();
    await expect(owner.getByTestId("center-show")).toHaveAttribute("data-staff", "true");
    await expect(owner.getByTestId("center-ask")).toHaveCount(0);
    await tidy(owner, "27-family-show");
    await page.goto(`/center/books/${none}`);
    await expect(page.getByTestId("book-open")).toBeVisible();

    await owner.getByTestId("center-show-staff").getByRole("button").click();
    await expect(owner.getByTestId("center-show")).toHaveAttribute("data-staff", "false");
    await page.goto(`/center/books/${none}`);
    await expect(page.getByTestId("book-open")).toHaveCount(0);
  });
  await ctx.close();
  await kiosk.close();
});
