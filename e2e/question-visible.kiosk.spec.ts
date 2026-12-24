// А3 (#1876): киоск — вопрос и «Озвучить» видны целиком до записи, во время, на паузе и после: планшет и телефон в обеих
// ориентациях. Раньше на узком экране «Озвучить» стояла под записью (за краем), а длинный вопрос в альбоме обрезался.
import { expect, test } from "@playwright/test";
import { EXTRA_LONG, fakeQuestion, longestQuestion, PHONES, TABLETS, visibleAt, walkStates } from "./question-visible";
import { E2E_ENV, fakeMicrophone, kioskCountry } from "./support";

for (const [name, text, strictButton] of [
  ["вопрос банка", longestQuestion("ru"), true],
  ["очень длинный", EXTRA_LONG, false],
] as const) {
  test(`киоск: вопрос виден целиком во всех состояниях записи — ${name}`, async ({ page }) => {
    test.setTimeout(180_000);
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
