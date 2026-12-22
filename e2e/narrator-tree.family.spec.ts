// Р3б (docs/v3/ROD.md §4, флаг family_tree; в e2e включены все флаги): переключатель «показывать рассказчику древо семьи» в кабинете
// книги. По умолчанию выключен; владелец включает и выключает без нового кода; без входа кабинета нет. Кто какие имена видит —
// lib/tree/family-layer.test.ts. Почта и книга — выдуманные.
import { expect, test } from "@playwright/test";
import { familyIdByToken } from "./support";

const SIZE = { width: 390, height: 844 } as const;
test.use({ viewport: SIZE });

test("владелец включает и выключает древо семьи для рассказчика", async ({ page, browser }) => {
  const tag = `${test.info().project.name}-${Date.now().toString(36)}`;
  // свой адрес: лимит «20 кодов на IP в час» общий у всех спеков, повтор соседнего теста забирал последний код
  await page.context().setExtraHTTPHeaders({ "x-forwarded-for": `198.51.100.${test.info().project.name === "pixel" ? 82 : 81}` });
  await page.goto("/start?country=KZ");
  await page.getByLabel("Имя, как зовут в семье").fill("Анна");
  await page.getByLabel("Как назовём книгу?").fill(`Древо рассказчику ${tag}`);
  await page.getByRole("checkbox", { name: /знает, что (его|её|его \(её\)) рассказ записывается/ }).check();
  await page.getByTestId("start-email").fill(`r3b-${tag}@e2e.test`);
  await page.getByRole("button", { name: "Создать книгу" }).click();
  const hint = page.getByTestId("dev-code");
  await expect(hint).toBeVisible();
  await page.getByTestId("auth-code").fill(((await hint.locator("strong").textContent()) ?? "").trim());
  await page.getByTestId("auth-verify").click();
  await expect(page).toHaveURL(/\/f\/[0-9a-f]+/);
  const id = await familyIdByToken(new URL(page.url()).pathname.split("/").pop()!);

  await page.goto(`/account/books/${id}`);
  const section = page.getByTestId("cabinet-narrator-tree");
  const toggle = page.getByTestId("narrator-tree-toggle");
  await expect(section).toHaveAttribute("data-on", "false");
  expect((await toggle.boundingBox())!.height).toBeGreaterThanOrEqual(48);

  await toggle.click();
  await expect(page.getByTestId("cabinet-ok")).toBeVisible();
  await expect(section).toHaveAttribute("data-on", "true");
  await page.goto(`/account/books/${id}`); // записано, а не только показано
  await expect(section).toHaveAttribute("data-on", "true");

  await toggle.click();
  await expect(section).toHaveAttribute("data-on", "false");

  // без входа — ни кабинета, ни переключателя
  const stranger = await (await browser.newContext({ viewport: SIZE })).newPage();
  await stranger.goto(`/account/books/${id}`);
  await expect(stranger.getByTestId("cabinet-narrator-tree")).toHaveCount(0);
  await stranger.context().close();
});
