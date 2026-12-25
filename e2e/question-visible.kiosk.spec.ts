// А3 (#1876): киоск — вопрос и «Озвучить» видны целиком до записи, во время, на паузе и после: планшет и телефон в обеих
// ориентациях. Раньше на узком экране «Озвучить» стояла под записью (за краем), а длинный вопрос в альбоме обрезался.
import { expect, test, type Page } from "@playwright/test";
import { EXTRA_LONG, fakeQuestion, longestQuestion, PHONES, TABLETS, visibleAt, walkStates } from "./question-visible";
import { E2E_ENV, fakeMicrophone, kioskCountry } from "./support";

async function toQuestions(page: Page, text: string) {
  await fakeMicrophone(page);
  await page.setViewportSize({ width: 1180, height: 820 });
  await page.goto("/kiosk");
  await page.getByLabel("PIN волонтёра").fill(E2E_ENV.KIOSK_PIN);
  await page.getByRole("button", { name: "Войти" }).click();
  await page.getByRole("link", { name: "+ Новый старейшина" }).click();
  await kioskCountry(page);
  await page.getByLabel("Как зовут старейшину").fill(`Тен Вера А3 ${Date.now().toString(36)}`);
  await page.getByLabel("Год рождения").fill("1940");
  await page.getByLabel("Где родились").fill("Уштобе");
  const newVolunteer = page.getByRole("button", { name: "+ Я новый волонтёр" });
  if (await newVolunteer.isVisible()) await newVolunteer.click();
  await page.getByPlaceholder("Ваше имя").fill("Волонтёр А3");
  await page.getByRole("button", { name: "Дальше — согласие и запись" }).click();
  await page.waitForURL(/\/kiosk\/session\//);
  await page.getByRole("checkbox", { name: /рассказ записывается/ }).check();
  await fakeQuestion(page, text);
  await page.getByRole("button", { name: "Дальше — к вопросам" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(text, { timeout: 30_000 });
}

for (const [name, text, strictButton] of [
  ["вопрос банка", longestQuestion("ru"), true],
  ["очень длинный", EXTRA_LONG, false],
] as const) {
  test(`киоск: вопрос виден целиком во всех состояниях записи — ${name}`, async ({ page }) => {
    test.setTimeout(180_000);
    await toQuestions(page, text);
    const tag = name === "вопрос банка" ? "" : "длинный · ";
    await walkStates(page, (s) =>
      visibleAt(page, [...TABLETS, PHONES[1]!, PHONES[4]!], `киоск · ${tag}${s}`, {
        listen: "kiosk-listen",
        strictButton,
        dir: "kiosk",
        shot: tag || s === "пауза" ? [] : ["820x1180", "1180x820", "390x844", "844x390"],
      }),
    );
  });
}

// #2036: размеры блоков приходят и после начала записи (шрифт, перевод вопроса, полоска под микрофоном) — экран сам доезжает до «Готово».
test("киоск на телефоне: вопрос вырос уже во время записи — «Готово» на экране; прокрутил человек — место не меняем", async ({ page }) => {
  await toQuestions(page, "Где вы родились?");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByTestId("record-start").click();
  const done = page.getByTestId("record-done");
  await expect(done).toBeVisible();
  const grow = async (px: number) => {
    await page.evaluate((h) => {
      const q = document.querySelector('[data-ask="question"]')!;
      const late = q.querySelector<HTMLElement>("[data-late]") ?? q.appendChild(Object.assign(document.createElement("div"), { innerHTML: "" }));
      late.dataset.late = "";
      late.style.cssText = `flex:none;width:100%;height:${h}px`;
    }, px);
    await page.waitForTimeout(150);
    return page.evaluate(() => window.scrollY);
  };
  let px = 0;
  let y = 0;
  while (y === 0 && px < 700) {
    y = await grow((px += 20));
    const box = (await done.boundingBox())!;
    expect(box.y + box.height, `вопрос вырос на ${px} px, прокрутка ${y}`).toBeLessThanOrEqual(844.5);
  }
  expect(y, "экран доехал сам").toBeGreaterThan(0);

  await page.evaluate(() => window.scrollTo(0, 0));
  expect(await grow(px + 20), "прокрутил человек").toBe(0);
});
