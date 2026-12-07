// #819: общий сценарий «напечатали до гидрации» для v2 (все флаги, *.family.spec.ts) и прода (*.prod.spec.ts; с 07.12 — v2+).
// Медленный телефон: HTML формы уже на экране, JS ещё грузится — человек пишет имя, название и год. React 19 при гидрации
// оставляет набранное в полях, но onChange не зовёт; без #819 первый же ререндер (следующее поле, галочка) стирал имя и
// год, а название заменял подсказкой «<имя> — книга семьи».
import { expect, type Page } from "@playwright/test";
import { agreeConsent, holdScripts, startFormReady } from "./support";

export async function typedBeforeHydration(page: Page, { book, storyteller, consent }: { book: string; storyteller: string; consent: boolean }) {
  const release = await holdScripts(page);
  await page.goto("/start", { waitUntil: "commit" });
  const title = page.getByLabel("Как назовём книгу?");
  const who = page.getByLabel("Имя, как зовут в семье");
  const year = page.getByLabel("Год рождения");
  await expect(title).toBeVisible();
  await expect(page.locator("form[data-ready]")).toHaveCount(0); // JS задержан — форма ещё не ожила
  await who.fill(storyteller);
  await title.fill(book);
  await year.fill("1950");
  await expect(page.locator("form[data-ready]")).toHaveCount(0); // всё набрано до гидрации

  release();
  await startFormReady(page);
  // ререндер после гидрации: следующее поле и галочка согласия — набранное до гидрации на месте
  await page.getByLabel("Где родились").fill("Уштобе");
  if (consent) await agreeConsent(page);
  await expect(title).toHaveValue(book);
  await expect(who).toHaveValue(storyteller);
  await expect(year).toHaveValue("1950");

  // на сервер уходит набранное (форма берёт значения из состояния, не из DOM)
  const [req] = await Promise.all([
    page.waitForRequest((r) => r.method() === "POST" && new URL(r.url()).pathname === "/api/families"),
    page.getByRole("button", { name: "Создать книгу" }).click(),
  ]);
  const body = req.postDataBuffer()?.toString("utf8") ?? "";
  for (const v of [book, storyteller, "1950", "Уштобе"]) expect(body, `в запросе создания нет «${v}»`).toContain(v);
  await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
}
