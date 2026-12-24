// А3 (#1876): вопрос и «Прослушать вопрос» видны целиком — телефон и планшет, портрет и альбом, до записи, во время, на паузе и
// после. Раньше нижняя панель записи (З1, #2) закрывала конец длинного вопроса и кнопку. Ещё: языки рассказа, крупный шрифт
// телефона, рецепт семьи. Семьи — вымышленные, в локальной базе e2e. Проекты iphone (WebKit) и pixel (Chromium).
// Без флагов (прежний вид) то же — question-visible.prod.spec.ts, киоск — question-visible.kiosk.spec.ts.
import { expect, test, type Page } from "@playwright/test";
import { EXTRA_LONG, fakeQuestion, hideMicHint, longestQuestion, PHONES, TABLETS, visibleAt, walkStates } from "./question-visible";
import { fakeMicrophone, skipWelcome } from "./support";

const PHONE = PHONES[0]!;
const FOUR = ["390x664", "844x390", "820x1180", "1180x820"] as const;

async function newFamily(page: Page, o: { spoken?: string; packs?: string } = {}): Promise<string> {
  const res = await page.request.post("/api/families", {
    multipart: {
      region: "KZ",
      name: `Книга семьи E2E А3 ${Date.now().toString(36)}`,
      storytellerName: "Бабушка Вера",
      packs: o.packs ?? "general",
      spoken: o.spoken ?? "ru",
      book: "ru",
      consent: "1",
    },
  });
  expect(res.status(), `POST /api/families: ${await res.text()}`).toBe(201);
  const { url } = (await res.json()) as { url: string };
  const token = decodeURIComponent(/\/f\/([^/?#]+)/.exec(url)![1]!);
  await skipWelcome(page, token);
  return token;
}

test("вопрос виден целиком во всех состояниях записи: телефон и планшет, обе ориентации", async ({ page }) => {
  test.setTimeout(180_000);
  await hideMicHint(page);
  await fakeMicrophone(page);
  await page.setViewportSize(PHONE);
  const token = await newFamily(page);
  await fakeQuestion(page, longestQuestion("ru"));
  await page.goto(`/record/${token}`);
  await walkStates(page, (s) => visibleAt(page, [...PHONES, ...TABLETS], s, { shot: s === "пауза" ? [] : FOUR }));
});

test("очень длинный вопрос интервьюера и крупный шрифт: вопрос и «Прослушать» не закрыты", async ({ page }) => {
  test.setTimeout(180_000);
  await hideMicHint(page);
  await fakeMicrophone(page);
  await page.setViewportSize(PHONE);
  const token = await newFamily(page);
  const setText = await fakeQuestion(page, EXTRA_LONG);
  await page.goto(`/record/${token}`);
  await walkStates(page, (s) => visibleAt(page, [PHONES[0]!, PHONES[1]!, PHONES[4]!, TABLETS[0]!, TABLETS[2]!], `длинный · ${s}`, { strictButton: false }));

  // запись больше не нужна: иначе после перезагрузки её восстановит черновик, и «готов» был бы не экраном «Начать запись»
  await page.getByTestId("record-again").click();
  await expect(page.getByTestId("record-start")).toBeVisible();
  setText(longestQuestion("ru"));
  for (const scale of [125, 150]) {
    await page.setViewportSize(PHONE);
    await page.reload();
    await page.addStyleTag({ content: `html{font-size:${scale}%}` });
    await expect(page.getByTestId("record-start")).toBeVisible({ timeout: 30_000 });
    await visibleAt(page, [PHONES[0]!, PHONES[1]!, TABLETS[0]!, TABLETS[2]!], `шрифт ${scale} %`, { strictButton: false, shot: scale === 150 ? ["390x664"] : [] });
  }
});

for (const [lang, spoken, packs] of [
  ["ko", "ko", "general"],
  ["kk", "kk", "general"],
  ["en", "en", "general"],
  ["uk", "uk", "ua"],
  ["tr", "tr", "general"],
] as const) {
  test(`язык рассказа ${lang}: вопрос виден целиком до записи и во время`, async ({ page }) => {
    await hideMicHint(page);
    await fakeMicrophone(page);
    await page.setViewportSize(PHONE);
    const token = await newFamily(page, { spoken, packs });
    await fakeQuestion(page, longestQuestion(lang));
    await page.goto(`/record/${token}`);
    const sizes = [PHONES[0]!, PHONES[1]!, PHONES[4]!, TABLETS[0]!, TABLETS[2]!];
    await expect(page.getByTestId("record-start")).toBeVisible({ timeout: 30_000 });
    await visibleAt(page, sizes, `${lang} · готов`);
    await page.getByTestId("record-start").click();
    await expect(page.getByTestId("record-done")).toBeVisible();
    await visibleAt(page, sizes, `${lang} · идёт запись`);
  });
}

test("рецепт семьи: вопрос и «Прослушать вопрос» видны целиком", async ({ page }) => {
  await hideMicHint(page);
  await fakeMicrophone(page);
  await page.setViewportSize(PHONE);
  const token = await newFamily(page);
  const first = await page.goto(`/record/${token}/recipe`);
  test.skip(first?.status() === 404, "family_recipe_v2 выключен");
  await page.getByTestId("recipe-begin").click();
  await expect(page.getByTestId("recipe-question")).toBeVisible();
  await walkStates(page, (s) => visibleAt(page, [PHONES[0]!, PHONES[1]!, PHONES[4]!, TABLETS[0]!, TABLETS[2]!], `рецепт · ${s}`, { listen: "recipe-listen" }));
});
