// Б5: сотрудник центра записывает старейшину на планшете и отдаёт книгу семье; семья забирает её с телефона.
import { centerLinkToken } from "../../../lib/db/token-core";
import { addMember, db, enterByEmail, must, newCenter } from "../../centers-support";
import { pairTablet } from "../../centers-books-support";
import { mikrofon, PEPPER, Schet } from "../schet";
import { expect, osmotr } from "../stand";

const takeUrl = async (org: string) => {
  const rows = await must<{ id: string }[]>("передача", db().from("org_handovers").select("id").eq("org_id", org).order("created_at", { ascending: false }).limit(1));
  return `/take/${centerLinkToken(PEPPER, "center-take", rows[0]!.id)}`;
};

osmotr("Запись на планшете и передача", { role: "сотрудник центра", places: ["mock"], timeoutMin: 12 }, async ({ page, osm }) => {
  const org = await newCenter(`Б5 Музей ${Date.now().toString(36)}`);
  await pairTablet(page.context(), new URL(process.env.OSM_URL || `http://localhost:${process.env.E2E_PORT ?? 3000}`).origin, org);
  await mikrofon(page, 8);
  const s = new Schet(osm, "Планшет", page);
  await s.ekran("Кого записываем", async () => {
    await page.goto("/kiosk/queue");
    await expect(page.getByTestId("kiosk-today")).toBeVisible();
  }, ["новый человек или кто уже был"]);
  await s.ekran("Где живёт рассказчик", async () => {
    await s.tap(page.getByTestId("kiosk-new-person"));
    await expect(page.getByTestId("kiosk-country-next")).toBeVisible();
  }, ["страна"]);
  await s.ekran("Карточка старейшины", async () => {
    await s.tap(page.getByTestId("kiosk-country-next"));
    await expect(page.getByLabel(/Как зовут/)).toBeVisible();
  }, ["что заполнять, а что оставить"]);
  await s.fill(page.getByLabel(/Как зовут/), "Б5 Вымышленный Николай", "имя");
  await s.ekran("Кому книга", async () => {
    await s.tap(page.getByRole("button", { name: "Дальше", exact: true }));
    await expect(page.getByTestId("start-plan")).toBeVisible();
  }, ["отдать сейчас, потом или хранить в центре"]);
  await s.ekran("Можно записать?", async () => {
    await s.tap(page.getByTestId("start-plan-now"));
    await expect(page.getByTestId("start-record")).toBeVisible();
  }, ["разрешает ли запись (согласие)"]);
  await s.ekran("Показывать сотрудникам?", async () => {
    await s.tap(page.getByTestId("start-yes"));
    await expect(page.getByTestId("start-staff")).toBeVisible();
  }, ["видят ли сотрудники (согласие)"]);
  await s.ekran("Показывать на экране?", async () => {
    await s.tap(page.getByTestId("start-yes"));
    await expect(page.getByTestId("start-screen")).toBeVisible();
  }, ["показывать ли на экране (согласие)"]);
  const rec = page.getByRole("button", { name: "Начать запись" });
  await s.ekran("Вопрос 1", async () => {
    await s.tap(page.getByTestId("start-no"));
    await expect(rec).toBeVisible({ timeout: 90_000 });
  }, ["ответить, пропустить или позже"]);
  for (let i = 1; i <= 3; i++) {
    const h1 = ((await page.getByRole("heading", { level: 1 }).first().textContent()) ?? "").trim();
    await s.tap(rec);
    await expect(page.getByRole("button", { name: "Готово" })).toBeVisible();
    await page.waitForTimeout(4200);
    await s.tap(page.getByRole("button", { name: "Готово" }));
    const save = page.getByRole("button", { name: "Сохранить рассказ" });
    await expect(save).toBeVisible();
    if (i === 1) await osm.step("Планшет: проверить и сохранить", async () => undefined);
    s.rows.at(-1)!.resheniya.push("сохранить, послушать или заново");
    await s.tap(save);
    await expect(page.getByText(`Записано рассказов сегодня: ${i}`)).toBeVisible({ timeout: 90_000 });
    if (i < 3) await s.ekran(`Вопрос ${i + 1}`, async () => {
      await expect(rec).toBeVisible({ timeout: 90_000 });
      osm.note(`сменился: ${h1 !== ((await page.getByRole("heading", { level: 1 }).first().textContent()) ?? "").trim()}`);
    }, ["ответить, пропустить или позже"]);
  }
  await s.ekran("Готово: код для семьи", async () => {
    await s.tap(page.getByTestId("kiosk-finish"));
    await expect(page.getByTestId("kiosk-code").locator("svg")).toBeVisible({ timeout: 60_000 });
  }, ["семья забирает сейчас или потом"]);
  s.itog();

  const fam = await osm.person();
  await fam.setViewportSize({ width: 390, height: 844 });
  const at = await takeUrl(org);
  osm.secret(at.split("/").pop()!);
  const f = new Schet(osm, "Семья забирает (телефон)", fam);
  await f.ekran("Навели камеру", async () => {
    await fam.goto(at);
    await expect(fam.getByTestId("auth-email")).toBeVisible();
  });
  await f.fill(fam.getByTestId("auth-email"), osm.email("zabor"), "почта");
  await f.tap(fam.getByTestId("auth-send"));
  await f.ekran("Код из письма", async () => expect(fam.getByTestId("dev-code")).toBeVisible());
  await f.code();
  await f.ekran("Забрать книгу", async () => expect(fam.getByTestId("take-form")).toBeVisible());
  await f.tap(fam.getByTestId("take-go"));
  await f.ekran("Книга ваша: два вопроса о показе", async () => expect(fam.getByTestId("take-mine")).toBeVisible(), ["видят ли сотрудники", "показывать ли на экране"]);
  const show = fam.getByTestId("take-show");
  if (await show.isVisible()) {
    await show.locator("input[name=staff][value=yes]").check();
    f.rows.at(-1)!.nazhatiya.push("◉ сотрудники");
    await show.locator("input[name=screen][value=no]").check();
    f.rows.at(-1)!.nazhatiya.push("◉ экран");
    await f.tap(show.getByRole("button"));
    await expect(show).toHaveCount(0);
    await f.ekran("Ответ сохранён", async () => undefined);
  }
  await f.tap(fam.getByTestId("take-open"));
  await f.ekran("Книга в «Моих книгах»", async () => expect(fam).toHaveURL(/\/account\/books\//), ["что делать дальше"]);
  f.itog();
  await osm.check("Планшет: видит, что книгу забрали", async () => expect(page.getByTestId("kiosk-code-done")).toBeVisible({ timeout: 30_000 }));
  const z = new Schet(osm, "Планшет: следующий", page);
  await z.ekran("Экран «Спасибо»", async () => undefined, ["ещё рассказ или закончить"]);
  await z.tap(page.getByTestId("kiosk-done-close"));
  await z.ekran("Главный экран снова", async () => expect(page.getByTestId("kiosk-home")).toBeVisible());
  z.itog();

  // второй способ — из кабинета сотрудника: книга, которую решили отдать позже
  const cab = await osm.person();
  const mail = osm.email("sotr");
  await osm.step("Подготовка: сотрудник вошёл в кабинет", async () => {
    await cab.goto("/center");
    await enterByEmail(cab, mail);
    await expect(cab.getByTestId("center-none")).toBeVisible();
    await addMember(org, mail, "manager");
    const res = await page.request.post("/api/kiosk/families", { multipart: { name: "Б5 Вымышленная Вера", region: "kz", consent: "yes", plan: "later", showStaff: "yes", showScreen: "no" } });
    expect(res.status()).toBe(201);
  }, { page: cab });
  const k = new Schet(osm, "Кабинет: отдать книгу", cab);
  await k.ekran("Кабинет", async () => cab.goto("/center"), ["куда идти"]);
  await k.ekran("Книги", async () => {
    await k.tap(cab.locator('a[href$="/center/books"]'));
    await expect(cab.getByTestId("books-list")).toBeVisible();
  }, ["какая книга"]);
  await k.ekran("Карточка книги", async () => {
    await k.tap(cab.getByTestId("books-list").getByRole("link", { name: /Вера/ }));
    await expect(cab.getByTestId("hand-go")).toBeVisible();
  }, ["что с книгой сделать"]);
  await k.ekran("Три способа", async () => {
    await k.tap(cab.getByTestId("hand-go"));
    await expect(cab.getByTestId("hand-ways")).toBeVisible();
  }, ["карточка, ссылка или планшет"]);
  await k.ekran("Ссылка готова", async () => {
    await k.tap(cab.getByTestId("hand-make-link"));
    await expect(cab.getByTestId("hand-wa")).toBeVisible();
  }, ["WhatsApp или скопировать"]);
  k.itog();
});
