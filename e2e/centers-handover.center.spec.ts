// Ц6 (флаг centers_v1, docs/v3/CENTERS.md §7, §14.3): книга уходит к семье, семья отвязывается, центр закрывается.
//   1) код на экране «Готово» планшета → телефон семьи: почта, код, «Забрать» → планшет говорит «забрали» → ответ о показе;
//   2) карточка: семья просит, центр отвечает «Да, это семья», книга в «Моих книгах»; ссылка: отозвали — больше не открывает;
//   3) отвязка: у центра остаётся номер без имени; удаление и «Вернуть»; «Начать закрытие» и «Передумать».
// Имя файла — под существующий проект Playwright (center.spec); центры, имена и почты выдуманы. Флаг выключен — спек пропускается.
import { expect, test, type Page } from "@playwright/test";
import { centerLinkToken } from "../lib/db/token-core";
import { bookFromTablet, pairTablet } from "./centers-books-support";
import { addMember, CENTERS_ON, db, enterByEmail, must, newCenter, tidy } from "./centers-support";
import { E2E_ENV } from "./support";

test.use({ viewport: { width: 390, height: 844 }, extraHTTPHeaders: { "x-forwarded-for": "198.51.100.81" } });
test.beforeEach(() => test.skip(!CENTERS_ON, "centers_v1 выключен"));

const no = { plan: "later", staff: false, screen: false } as const;

/** Адрес из последней передачи книги: код в базе не лежит, он выводится из её id. */
async function takeUrl(org: string): Promise<string> {
  const rows = await must<{ id: string }[]>("передача", db().from("org_handovers").select("id").eq("org_id", org).order("created_at", { ascending: false }).limit(1));
  return `/take/${centerLinkToken(E2E_ENV.TOKEN_PEPPER, "center-take", rows[0]!.id)}`;
}
const custody = async (familyId: string) => (await must<{ custody: string }[]>("книга", db().from("org_books").select("custody").eq("family_id", familyId)))[0]?.custody;

test("три способа, отвязка, удаление и уход центра", async ({ page, browser, baseURL }) => {
  test.setTimeout(300_000);
  const run = Date.now().toString(36);
  const title = `Музей ${run}`;
  const org = await newCenter(title);
  const mail = { boss: `boss-${run}@e2e.test`, first: `first-${run}@e2e.test`, second: `second-${run}@e2e.test` };
  const name = { tablet: `Пример Планшетов ${run}`, card: `Пример Карточкин ${run}`, link: `Пример Ссылкин ${run}` };

  const phone = async (ip: number): Promise<Page> => (await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, extraHTTPHeaders: { "x-forwarded-for": `198.51.100.${ip}` } })).newPage();
  const kiosk = await browser.newContext({ baseURL, viewport: { width: 1180, height: 820 }, extraHTTPHeaders: { "x-forwarded-for": "198.51.100.82" } });
  await pairTablet(kiosk, baseURL!, org);
  const tablet = await bookFromTablet(kiosk.request, name.tablet, { ...no, plan: "now" });
  const card = await bookFromTablet(kiosk.request, name.card, no);
  const link = await bookFromTablet(kiosk.request, name.link, no);
  const first = await phone(83);

  await test.step("планшет: код на «Готово», семья забирает с телефона, планшет это видит", async () => {
    const screen = await kiosk.newPage();
    await screen.goto(`/kiosk/session/${tablet}`);
    await expect(screen.getByTestId("kiosk-skip")).toBeVisible({ timeout: 60_000 });
    await screen.getByTestId("kiosk-finish").click();
    await expect(screen.getByTestId("kiosk-code").locator("svg")).toBeVisible();
    await screen.screenshot({ path: "e2e-screens/centers/1180-40-tablet-code.jpg", type: "jpeg", quality: 60 });
    const at = await takeUrl(org);
    expect(await screen.content()).not.toContain(at);

    await first.goto(at);
    await expect(first.getByRole("heading", { level: 1 })).toContainText(name.tablet);
    await tidy(first, "41-take");
    await enterByEmail(first, mail.first);
    await expect(first.getByTestId("take-form")).toBeVisible();
    await tidy(first, "42-take-go");
    await first.getByTestId("take-go").click();
    await expect(first.getByTestId("take-show")).toBeVisible();
    await tidy(first, "43-take-mine");
    expect(await custody(tablet)).toBe("family");
    await expect(screen.getByTestId("kiosk-code-done")).toBeVisible({ timeout: 20_000 });
    await screen.screenshot({ path: "e2e-screens/centers/1180-44-tablet-done.jpg", type: "jpeg", quality: 60 });

    const show = first.getByTestId("take-show");
    await show.locator("input[name=staff][value=yes]").check();
    await show.locator("input[name=screen][value=no]").check();
    await show.getByRole("button").click();
    await expect(first.getByTestId("take-show")).toHaveCount(0);
    const [row] = await must<{ show_staff: boolean; show_screen: boolean }[]>("показ", db().from("org_books").select("show_staff, show_screen").eq("family_id", tablet));
    expect(row).toEqual({ show_staff: true, show_screen: false });
  });

  await test.step("карточка: семья просит, центр отвечает «Да, это семья»", async () => {
    await page.goto("/center");
    await enterByEmail(page, mail.boss);
    await expect(page.getByTestId("center-none")).toBeVisible();
    await addMember(org, mail.boss, "manager");

    await page.goto(`/center/books/${card}`);
    await page.getByTestId("hand-go").click();
    await expect(page.getByTestId("hand-ways")).toBeVisible();
    await tidy(page, "45-hand-ways");
    await page.getByTestId("hand-make-card").click();
    await expect(page.getByTestId("hand-live")).toHaveAttribute("data-kind", "card");
    await tidy(page, "46-hand-card");
    const pdf = await page.request.get((await page.getByTestId("hand-print").getAttribute("href"))!);
    expect([pdf.status(), pdf.headers()["content-type"], (await pdf.body()).subarray(0, 5).toString()]).toEqual([200, "application/pdf", "%PDF-"]);

    const second = await phone(84);
    const at = await takeUrl(org);
    await second.goto(at);
    await enterByEmail(second, mail.second);
    await second.getByTestId("take-name").fill("Пример Внук");
    await second.getByTestId("take-go").click();
    await expect(second.getByTestId("take-waiting")).toBeVisible();
    await tidy(second, "47-take-waiting");
    expect(await custody(card)).toBe("center");
    // пока центр не ответил, другой человек с той же карточкой книгу не получит
    await first.goto(at);
    await expect(first.getByTestId("take-busy")).toBeVisible();

    await page.goto(`/center/books/${card}`);
    await expect(page.getByTestId("hand-wants")).toContainText("Пример Внук");
    await expect(page.getByTestId("hand-wants")).not.toContainText(mail.second);
    await tidy(page, "48-hand-wants");
    await page.getByTestId("hand-yes").click();
    await expect(page.getByTestId("hand-note")).toHaveAttribute("data-note", "handed");
    await second.goto(at);
    await expect(second.getByTestId("take-mine")).toBeVisible();
    await second.getByTestId("take-open").click();
    await expect(second).toHaveURL(new RegExp(`/account/books/${card}`));
    await second.context().close();
  });

  await test.step("ссылка: отозвали — больше не открывает", async () => {
    await page.goto(`/center/books/${link}/handover`);
    await page.getByTestId("hand-make-link").click();
    await expect(page.getByTestId("hand-wa")).toBeVisible();
    await tidy(page, "49-hand-link");
    const at = await takeUrl(org);
    await page.getByTestId("hand-revoke").locator("summary").click();
    await page.getByTestId("hand-revoke").getByRole("button").click();
    await expect(page.getByTestId("hand-note")).toHaveAttribute("data-note", "revoked");
    await first.goto(at);
    await expect(first.getByTestId("take-gone")).toBeVisible();
    expect(await first.content()).not.toContain(name.link);
  });

  await test.step("отвязка: у центра номер без имени, книга у семьи", async () => {
    await first.goto(`/account/books/${tablet}`);
    await first.getByTestId("center-detach").locator("summary").click();
    await tidy(first, "50-detach");
    await first.getByTestId("center-detach-yes").click();
    await expect(first).toHaveURL(/ok=/);
    await expect(first.getByTestId("center-detach")).toHaveCount(0);
    await page.goto("/center/books");
    await expect(page.getByTestId("books-gone")).toContainText("Книга № 1");
    await expect(page.getByTestId("books-gone")).not.toContainText(name.tablet);
    await expect(page.getByTestId("books-list")).not.toContainText(name.tablet);
    await tidy(page, "51-books-detached");
    expect((await page.goto(`/center/books/${tablet}`))!.status()).toBe(404);
  });

  await test.step("удалить по просьбе рассказчика и вернуть", async () => {
    await page.goto(`/center/books/${link}`);
    await page.getByTestId("book-erase").click();
    await page.getByTestId("erase").locator("[name=asked]").check();
    await tidy(page, "52-erase");
    await page.getByTestId("erase-yes").click();
    await expect(page.getByTestId("erase")).toHaveAttribute("data-on", "true");
    await page.getByTestId("erase-keep").click();
    await expect(page.getByTestId("erase")).toHaveAttribute("data-on", "false");
  });

  await test.step("уход центра: последствия до нажатия, название руками, «Передумать»", async () => {
    await page.goto("/center/settings/leave");
    await tidy(page, "53-leave");
    const form = page.getByTestId("leave-form");
    await form.locator("[name=name]").fill("не то название");
    await form.getByRole("button").click();
    await expect(page.getByTestId("leave-note")).toHaveAttribute("data-note", "name");
    await form.locator("[name=name]").fill(title);
    await form.getByRole("button").click();
    await expect(page.getByTestId("leaving")).toBeVisible();
    await tidy(page, "54-leaving");
    await page.getByTestId("leave-stay").click();
    await expect(page.getByTestId("leave-what")).toBeVisible();
    const [o] = await must<{ status: string }[]>("центр", db().from("orgs").select("status").eq("id", org));
    expect(o!.status).toBe("active");
  });
  await first.context().close();
  await kiosk.close();
});
