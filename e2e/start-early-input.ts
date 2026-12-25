// #819: общий сценарий «напечатали до гидрации» для v2 (все флаги, *.family.spec.ts) и прода (*.prod.spec.ts; с 07.12 — v2+).
// Медленный телефон: HTML формы уже на экране, JS ещё грузится — человек пишет имя, название и год. React 19 при гидрации
// оставляет набранное в полях, но onChange не зовёт; без #819 первый же ререндер (следующее поле, галочка) стирал имя и
// год, а название заменял подсказкой «<имя> — книга семьи».
// #1063: и выпадающий список региона (select) — выбран до гидрации, остаётся и уходит на сервер.
// #833: то же для галочек и переключателей — согласие, «Кто ваша семья», пол: React оставляет `checked` в DOM, но onChange не
// зовёт, и первый ререндер снимал отметки (кнопка «Создать книгу» без согласия оставалась недоступной).
// #2080: и почта с «Позже» (accounts_v1): набранный адрес остаётся, а нажатие «Позже» не пропадает (laterBeforeHydration).
import { expect, type Page } from "@playwright/test";
import { holdScripts, skipOwnerEmail, startFormReady } from "./support";

const CONSENT = /знает, что (его|её|его \(её\)) рассказ записывается/;

const EMAIL = "before-hydration@example.com";

export async function typedBeforeHydration(page: Page, { book, storyteller, consent, path = "/start" }: { book: string; storyteller: string; consent: boolean; path?: string }) {
  const release = await holdScripts(page);
  await page.goto(path, { waitUntil: "commit" });
  const title = page.getByLabel("Как назовём книгу?");
  const who = page.getByLabel("Имя, как зовут в семье");
  const year = page.getByLabel("Год рождения");
  await expect(title).toBeVisible();
  await expect(page.locator("form[data-ready]")).toHaveCount(0); // JS задержан — форма ещё не ожила
  await who.fill(storyteller);
  await title.fill(book);
  await year.fill("1950");
  // #833: и отметки до гидрации — слой «Казахская» (к серверному «Корё»), пол, согласие
  const kazakh = page.getByRole("checkbox", { name: "Казахская" });
  const koryo = page.getByRole("checkbox", { name: "Корё-сарам" });
  const consentBox = page.getByRole("checkbox", { name: CONSENT });
  const koryoDefault = await koryo.isChecked();
  // С1: с country_gate_v1 (в обычном e2e включён) списка нет — страну выбрали шагом раньше, ниже hasRegion = false
  // #1063: и список региона (флаг family_region) — выбрано до гидрации, не должно вернуться к серверному
  const region = page.getByTestId("start-region");
  const hasRegion = (await region.count()) > 0;
  if (hasRegion) await region.selectOption("RU");
  // #1220: force — пока скрипты задержаны, WebKit может не нарисовать ни одного кадра (нет first paint), а check() и click()
  // ждут «стабильности» элемента по двум кадрам requestAnimationFrame и висят до таймаута, не нажав. Замер в CI: 100 из 100
  // без кадров за 3 с; с force отметка ставится. Ждать гидрацию тут нельзя — тест как раз про нажатие до неё.
  await expect(kazakh).toBeVisible();
  await kazakh.check({ force: true });
  await page.getByText("Женщина", { exact: true }).click({ force: true });
  if (consent) await consentBox.check({ force: true });
  // #2080: почта владельца — поля нет, если вход выключен
  const email = page.getByTestId("start-email");
  const hasEmail = (await email.count()) > 0;
  if (hasEmail) await email.fill(EMAIL);
  await expect(page.locator("form[data-ready]")).toHaveCount(0); // всё набрано и отмечено до гидрации

  release();
  await startFormReady(page);
  // ререндер после гидрации: следующее поле — набранное и отмеченное до гидрации на месте
  await page.getByLabel("Где родились").fill("Уштобе");
  if (hasEmail) await expect(email).toHaveValue(EMAIL); // #2080
  if (consent) await skipOwnerEmail(page);
  await expect(title).toHaveValue(book);
  await expect(who).toHaveValue(storyteller);
  await expect(year).toHaveValue("1950");
  await expect(kazakh).toBeChecked();
  if (hasRegion) await expect(region).toHaveValue("RU"); // #1063
  await expect(koryo).toBeChecked({ checked: koryoDefault });
  await expect(page.getByRole("radio", { name: "Женщина" })).toBeChecked();
  if (consent) {
    await expect(consentBox).toBeChecked();
    await expect(page.getByRole("button", { name: "Создать книгу" })).toBeEnabled(); // согласие не сброшено
  }

  // на сервер уходит набранное (форма берёт значения из состояния, не из DOM)
  const [req] = await Promise.all([
    page.waitForRequest((r) => r.method() === "POST" && new URL(r.url()).pathname === "/api/families"),
    page.getByRole("button", { name: "Создать книгу" }).click(),
  ]);
  const body = req.postDataBuffer()?.toString("utf8") ?? "";
  for (const v of [book, storyteller, "1950", "Уштобе"]) expect(body, `в запросе создания нет «${v}»`).toContain(v);
  expect(body, "почта уходит только в код входа, не в создание книги").not.toMatch(/ownerEmail|emailLater|before-hydration@/);
  // #833: отметки до гидрации уходят на сервер
  expect(body).toMatch(/name="storytellerGender"\r\n\r\nf\r\n/);
  expect(body).toMatch(/name="packs"\r\n\r\nkz\r\n/);
  if (hasRegion) expect(body).toMatch(/name="region"\r\n\r\nRU\r\n/); // #1063
  await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
}

/** #2080: «Позже» под почтой нажали до гидрации — поле уходит сразу, а «Создать книгу» потом не просит адрес. */
export async function laterBeforeHydration(page: Page, path: string) {
  const release = await holdScripts(page);
  await page.goto(path, { waitUntil: "commit" });
  const email = page.getByTestId("start-email");
  await expect(email).toBeVisible();
  await page.getByLabel("Имя, как зовут в семье").fill("Бабушка Вера");
  const later = page.getByTestId("start-email-later");
  // force — см. #1220 выше; стили ждём сами: до них разметка ещё съезжает и нажатие по старым координатам уходит мимо
  await expect(later).toHaveCSS("position", "absolute");
  await later.check({ force: true });
  await expect(email).toBeHidden(); // видно, что нажатие сработало, хотя JS ещё нет
  await expect(page.locator("form[data-ready]")).toHaveCount(0);

  release();
  await startFormReady(page);
  await expect(page.getByTestId("start-email-skipped")).toBeVisible();
  await page.getByRole("checkbox", { name: CONSENT }).check();
  await page.getByRole("button", { name: "Создать книгу" }).click();
  await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
}
