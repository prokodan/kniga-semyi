// #1243: поля и галочки, заполненные до гидрации (медленный телефон: HTML формы уже на экране, скрипты ещё грузятся), включают
// кнопку после загрузки. React 19 оставляет набранное в DOM, но onChange не зовёт — кнопка с `disabled={!значение}`
// оставалась выключенной, пока поле не изменят ещё раз. Исправлено общим хуком components/ui/useEarlyFields (приём Д5a).
// Каждый тест: скрипты задержаны → набрано → кнопка выключена (серверная разметка) → скрипты отпущены → кнопка включена,
// набранное на месте. Ничего не отправляем: демо-семья общая. /start, /login, PIN киоска и центра — свои спеки
// (start-early-input, email-early-input, kiosk-pin-early); кабинет центра — early-input-forms.center, админка — early-input-admin.
// Галочки и выбор в списках — с force: пока скрипты задержаны, WebKit может не нарисовать ни одного кадра (#1220).
import { expect, test, type Page } from "@playwright/test";
import { FIXTURE_FAMILY, FIXTURE_STORY_SEEDS } from "@/fixtures/sample/family";
import { openFold } from "./plan-shop";
import { holdScripts, typedEarly } from "./support";

const T = FIXTURE_FAMILY.access_token;

/** Новая книга без согласия — как делают админка и кабинет АКНЦ (см. consent-v2): экран согласия и смена языков. */
async function newFamily(page: Page): Promise<string> {
  const res = await page.request.post("/api/families", {
    multipart: { region: "KZ", name: `Книга семьи E2E ранний ввод ${Date.now().toString(36)}`, storytellerName: "Дедушка Иван" },
  });
  expect(res.status()).toBe(201);
  return ((await res.json()) as { token: string }).token;
}

test("оплата: код общины, набранный до гидрации, включает «Применить»", async ({ page }) => {
  const code = page.locator("#community-code");
  const apply = page.locator("#community-code + button");
  await typedEarly(page, `/checkout/${T}`, apply, async () => {
    await openFold(page, "codes", { early: true });
    await code.fill("РАННИЙ-КОД");
  });
  await expect(code).toHaveValue("РАННИЙ-КОД");
});

test("словарь имён: имя, набранное до гидрации, включает «Добавить»", async ({ page }) => {
  const section = page.locator("section", { has: page.getByRole("heading", { name: "Добавить в словарь" }) });
  const name = section.locator('input[name="name_ru"]');
  const description = section.locator('input[name="description"]');
  const add = section.getByRole("button", { name: "Добавить", exact: true });
  await typedEarly(page, `/f/${T}/names`, add, async () => {
    await name.fill("Ранний Ввод");
    await description.fill("набрано до гидрации");
  });
  await expect(name).toHaveValue("Ранний Ввод");
  await expect(description).toHaveValue("набрано до гидрации");
});

test("древо: имя, «кем приходится» и «для кого», выбранные до гидрации, включают «Добавить»", async ({ page }) => {
  const section = page.locator("section", { has: page.getByRole("heading", { name: "Добавить человека" }) });
  const name = section.locator('input[name="name"]');
  const role = section.locator('select[name="role"]');
  const other = section.locator('select[name="other"]');
  const year = section.locator('input[name="birthYear"]');
  const add = section.getByRole("button", { name: "Добавить", exact: true });
  await typedEarly(page, `/f/${T}/tree`, add, async () => {
    await name.fill("Ранний Ввод");
    await year.fill("1950");
    await role.selectOption({ index: 1 });
    await other.selectOption({ index: 1 });
  });
  await expect(name).toHaveValue("Ранний Ввод");
  await expect(year).toHaveValue("1950");
  await expect(role).not.toHaveValue("");
  await expect(other).not.toHaveValue("");
});

test("правка главы: заголовок, исправленный до гидрации, включает «Сохранить»", async ({ page }) => {
  const title = page.getByLabel("Заголовок главы");
  const save = page.getByRole("button", { name: "Сохранить", exact: true });
  let edited = "";
  await typedEarly(page, `/draft/${FIXTURE_STORY_SEEDS[0]!.id}?token=${T}`, save, async () => {
    await expect(title).toBeVisible();
    edited = `${await title.inputValue()} (уточнено)`;
    await title.fill(edited);
  });
  await expect(title).toHaveValue(edited);
});

test("согласие /consent: галочка, поставленная до гидрации, включает «Продолжить к записи»", async ({ page }) => {
  const token = await newFamily(page);
  const box = page.getByRole("checkbox", { name: /знает, что (его|её|его \(её\)) рассказ записывается/ });
  const go = page.getByRole("button", { name: "Продолжить к записи" });
  await typedEarly(page, `/consent/${token}?next=record`, go, async () => {
    await expect(box).toBeVisible();
    await box.check({ force: true });
  });
  await expect(box).toBeChecked();
});

test("смена языков книги: галочка, поставленная до гидрации, включает «Сменить языки книги»", async ({ page }) => {
  const token = await newFamily(page);
  const box = page.getByRole("checkbox", { name: "Согласен" });
  const change = page.getByRole("button", { name: "Сменить языки книги" });
  await typedEarly(page, `/consent/${token}/langs?to=${encodeURIComponent("ru,kk")}`, change, async () => {
    await expect(box).toBeVisible();
    await box.check({ force: true });
  });
  await expect(box).toBeChecked();
});

test("«Добавить язык»: галочка, поставленная до гидрации, включает оплату", async ({ page }) => {
  const box = page.getByRole("checkbox", { name: "Согласен" });
  const pay = page.getByTestId("lang-pay");
  await typedEarly(page, `/checkout/${T}/lang?add=kk`, pay, async () => {
    await expect(box).toBeVisible();
    await box.check({ force: true });
  });
  await expect(box).toBeChecked();
});

test("#2092 голос родного: имя, «кем приходитесь» и согласие, заполненные до гидрации, открывают запись", async ({ page }) => {
  const token = await newFamily(page);
  const h = { "x-family-token": token };
  const paid = await page.request.post("/api/checkout", { headers: h, data: { plan: "digital-3", extras: [], idempotencyKey: `e2e-voice-early-${Date.now()}` } });
  expect(paid.ok(), await paid.text()).toBe(true);
  const link = await page.request.post("/api/voices/link", { headers: h, data: {} });
  expect(link.status()).toBe(200);
  const { path } = (await link.json()) as { path: string };

  const name = page.getByTestId("voice-name");
  const relation = page.getByTestId("voice-relation");
  const agree = page.getByTestId("voice-agree");
  const release = await holdScripts(page);
  try {
    await page.goto(path, { waitUntil: "commit" });
    await name.fill("Анна");
    await relation.selectOption("granddaughter", { force: true });
    await agree.check({ force: true });
    await expect(page.getByRole("button", { name: "Начать запись" })).toHaveCount(0); // JS задержан — это серверная разметка
  } finally {
    release();
  }
  await expect(page.getByRole("button", { name: "Начать запись" })).toBeEnabled({ timeout: 20_000 });
  await expect(name).toHaveValue("Анна");
  await expect(relation).toHaveValue("granddaughter");
  await expect(agree).toBeChecked();
});
