// А3 (#1876): то же, что question-visible.family.spec и .kiosk.spec, — «как в проде» (FLAGS_ON=none): прежний вид экрана записи
// и киоска без design_v3. Именно его сегодня видят семьи. Имя *.prod.spec.ts — только проект prod (job e2e-prod).
import { expect, test } from "@playwright/test";
import { fakeQuestion, hideMicHint, longestQuestion, PHONES, TABLETS, visibleAt, walkStates } from "./question-visible";
import { E2E_ENV, fakeMicrophone, skipWelcome } from "./support";

const FOUR = ["390x664", "844x390", "820x1180", "1180x820"] as const;

test("как в проде: вопрос и «Прослушать вопрос» видны целиком во всех состояниях записи", async ({ page }) => {
  test.setTimeout(180_000);
  await hideMicHint(page);
  await fakeMicrophone(page);
  await page.setViewportSize(PHONES[0]!);
  const res = await page.request.post("/api/families", {
    multipart: { region: "KZ", name: `Книга семьи E2E А3 prod ${Date.now().toString(36)}`, storytellerName: "Бабушка Вера", consent: "1" },
  });
  expect(res.status(), await res.text()).toBe(201);
  const token = decodeURIComponent(/\/f\/([^/?#]+)/.exec(((await res.json()) as { url: string }).url)![1]!);
  await skipWelcome(page, token);
  await fakeQuestion(page, longestQuestion("ru"));
  await page.goto(`/record/${token}`);
  await walkStates(page, (s) => visibleAt(page, [...PHONES, ...TABLETS], `прежний вид · ${s}`, { shot: s === "готов" || s === "идёт запись" ? FOUR : [], dir: "prod" }));
});

test("как в проде: киоск — вопрос и «Озвучить» видны целиком", async ({ page }) => {
  test.setTimeout(180_000);
  await fakeMicrophone(page);
  await page.setViewportSize({ width: 1180, height: 820 });
  await page.goto("/kiosk");
  await page.getByLabel("PIN волонтёра").fill(E2E_ENV.KIOSK_PIN);
  await page.getByRole("button", { name: "Войти" }).click();
  await page.getByRole("link", { name: "+ Новый старейшина" }).click();
  await page.getByLabel("Как зовут старейшину").fill(`Ли Пётр А3 ${Date.now().toString(36)}`);
  await page.getByLabel("Год рождения").fill("1939");
  await page.getByLabel("Где родились").fill("Уштобе");
  const newVolunteer = page.getByRole("button", { name: "+ Я новый волонтёр" });
  if (await newVolunteer.isVisible()) await newVolunteer.click();
  await page.getByPlaceholder("Ваше имя").fill("Волонтёр А3");
  await page.getByRole("button", { name: "Дальше — согласие и запись" }).click();
  await page.waitForURL(/\/kiosk\/session\//);
  await page.getByRole("checkbox", { name: /рассказ записывается/ }).check();
  await fakeQuestion(page, longestQuestion("ru"));
  await page.getByRole("button", { name: "Дальше — к вопросам" }).click();
  await walkStates(page, (s) =>
    visibleAt(page, [...TABLETS, PHONES[1]!, PHONES[4]!], `прежний киоск · ${s}`, { listen: "kiosk-listen", dir: "prod-kiosk", shot: s === "готов" ? ["820x1180", "1180x820"] : [] }),
  );
});
