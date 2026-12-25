// Ц4 (флаг centers_v1, docs/v3/CENTERS.md §12.3) на iPad: планшет центра от кода подключения до отключения.
//   1) кабинет: руководитель получает код планшета и личный код волонтёра; планшет подключается и берёт языки и приветствие центра;
//   2) код волонтёра: неверный — «осталось попыток», верный — главный экран с именем; запись идёт без ссылки семьи ни в странице, ни в запросах;
//   3) «Завершить день» — планшет подключён, код спросят снова; пять ошибок — пауза; отключили в кабинете — планшет закрыт.
// Центр, почты и люди выдуманные, свои на каждый прогон. Флаг выключен — спек пропускается, прежний киоск держит kiosk*.spec.ts.
import { randomUUID } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { addMember, CENTERS_ON, db, enterByEmail, must, newCenter, tidy } from "./centers-support";
import { fakeMicrophone, recordWithMic } from "./support";

const run = Date.now().toString(36);
const NAME = `Архив ${run}`;
const BOSS = `kiosk-${run}@e2e.test`;
const VOLUNTEER = `Волонтёр Выдуманный ${run}`;
const TOKEN = `c4${run}`.padEnd(64, "e").replace(/[^0-9a-f]/g, "0");
const BOOK = { family: randomUUID(), teller: randomUUID() };

test.skip(!CENTERS_ON, "centers_v1 выключен");
test.use({ extraHTTPHeaders: { "x-forwarded-for": "198.51.100.71" } });

/** Снимок после появления экрана: короткие анимации доиграли, бесконечные не ждём. */
async function shot(page: Page, name: string) {
  await page.evaluate(() => {
    const short = document.getAnimations().filter((a) => a.effect?.getComputedTiming().iterations !== Infinity);
    return Promise.race([Promise.all(short.map((a) => a.finished.catch(() => null))).then(() => null), new Promise((r) => setTimeout(r, 1500, null))]);
  });
  await page.screenshot({ path: `e2e-screens/centers/kiosk-${name}.jpg`, type: "jpeg", quality: 60 });
}

/** Крупно и целиком: кнопки ≥ 64 px, ссылки внутри текста согласия ≥ 48 px (правило каталога), ничего не вылезает вбок. */
async function big(page: Page, name: string) {
  await shot(page, name);
  const bad = await page.evaluate(() => {
    const out: string[] = [];
    if (document.documentElement.scrollWidth > window.innerWidth + 1) out.push("прокрутка вбок");
    for (const el of document.querySelectorAll<HTMLElement>("main button, main a")) {
      const r = el.getBoundingClientRect();
      const min = el.tagName === "A" && el.closest('[data-testid="consent-check"]') ? 47.5 : 63.5;
      if (r.width > 0 && r.height > 0 && r.height < min) out.push(`«${el.innerText.trim().slice(0, 30)}» — ${Math.round(r.height)} px`);
    }
    return out;
  });
  expect.soft(bad, name).toEqual([]);
}

async function typeCode(page: Page, code: string) {
  await page.getByTestId("kiosk-code-input").fill(code);
  await page.getByTestId("kiosk-code-go").click();
}

const other = (code: string, n: number) => String((Number(code) + n) % 10_000).padStart(4, "0");

test("планшет центра: подключение, код, запись, конец дня, пауза, отключение", async ({ page, browser, baseURL }) => {
  test.setTimeout(240_000);
  const org = await newCenter(NAME);
  await must("оформление", db().from("org_brand").insert({ org_id: org, color: "sea", langs: ["ru", "kk"], greeting: { ru: "Добро пожаловать в архив" } }));
  await must("книга", db().from("families").insert({ id: BOOK.family, name: `Книга ${run}`, access_token: TOKEN, source: "kiosk", book_langs: ["ru"], culture_packs: ["general"] }));
  await must("рассказчица", db().from("storytellers").insert({ id: BOOK.teller, family_id: BOOK.family, name: "Выдуманная Анна", gender: "f", birth_year: 1941, birth_place: "Город" }));
  await must("книга центра", db().from("org_books").insert({ org_id: org, number: 1, family_id: BOOK.family, origin: "kiosk", plan: "later" }));

  const ctx = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, extraHTTPHeaders: { "x-forwarded-for": "198.51.100.72" } });
  const cabinet = await ctx.newPage();
  let code = "";
  let tabletCode = "";

  await test.step("кабинет: код планшета и личный код волонтёра", async () => {
    await cabinet.goto("/center");
    await enterByEmail(cabinet, BOSS);
    await expect(cabinet.getByTestId("center-none")).toBeVisible();
    await addMember(org, BOSS, "manager");
    await cabinet.goto("/center/volunteers");
    await expect(cabinet.getByText("Волонтёров пока нет")).toBeVisible();
    await cabinet.getByLabel("Имя и фамилия").fill(VOLUNTEER);
    await cabinet.getByRole("button", { name: "Добавить волонтёра" }).click();
    code = ((await cabinet.getByTestId("volunteer-code").first().textContent()) ?? "").trim();
    expect(code).toMatch(/^\d{4}$/);
    await tidy(cabinet, "kiosk-volunteers");
    await cabinet.goto("/center/tablets");
    await expect(cabinet.getByText("Планшетов пока нет")).toBeVisible();
    await cabinet.getByLabel("Название, чтобы не спутать").fill("Зал");
    await cabinet.getByRole("button", { name: "Добавить планшет" }).click();
    tabletCode = ((await cabinet.getByTestId("tablet-code").textContent()) ?? "").trim();
    await tidy(cabinet, "kiosk-tablets");
  });

  await test.step("планшет: код из кабинета, оформление и языки центра", async () => {
    await page.goto("/kiosk");
    await page.getByTestId("kiosk-connect").click();
    await expect(page.getByTestId("kiosk-connect-screen")).toBeVisible();
    await big(page, "01-connect");
    await page.getByTestId("kiosk-connect-input").fill(tabletCode.toLowerCase());
    await page.getByRole("button", { name: "Подключить" }).click();
    await expect(page.getByTestId("kiosk-connected")).toContainText(NAME);
    await page.getByRole("button", { name: "Начать" }).click();
    await expect(page.getByTestId("kiosk-home")).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Добро пожаловать в архив");
    await expect(page.locator("[data-made-with]")).toBeVisible();
    await big(page, "02-home");
    await page.getByTestId("kiosk-langs").getByRole("button", { name: "Қазақша" }).click();
    await expect(page.getByTestId("kiosk-home-record")).toContainText("Әңгіме жазу");
    await page.getByTestId("kiosk-langs").getByRole("button", { name: "Русский" }).click();
    await expect(page.getByTestId("kiosk-home-record")).toContainText("Записать рассказ");
    // код одноразовый: второй планшет с ним не подключится
    const again = await page.request.post("/api/kiosk/tablet/pair", { data: { code: tabletCode } });
    expect(again.ok()).toBe(false);
  });

  await test.step("код волонтёра: без него ни очереди, ни записи", async () => {
    for (const path of ["/kiosk/queue", "/kiosk/new", `/kiosk/session/${BOOK.family}`]) {
      await page.goto(path);
      await expect(page.getByTestId("kiosk-code"), path).toBeVisible();
    }
    await page.goto("/kiosk");
    // #2004: обычная ссылка планшета и медленный ответ — полоска сверху, пока старая страница на экране
    await page.route(/\/kiosk\/(queue|code)/, async (route) => {
      await new Promise((ok) => setTimeout(ok, 2000));
      await route.continue().catch(() => {});
    });
    // пока грузится новая страница, Playwright старую не читает: полоску замечает сама страница
    await page.evaluate(() => {
      new MutationObserver(() => {
        if (document.querySelector('[data-testid="nav-bar"]')) sessionStorage.setItem("e2e-nav-bar", "seen");
      }).observe(document.body, { childList: true, subtree: true });
    });
    await page.getByTestId("kiosk-home-record").click();
    await expect(page.getByTestId("kiosk-code")).toBeVisible();
    expect(await page.evaluate(() => sessionStorage.getItem("e2e-nav-bar"))).toBe("seen");
    await expect(page.getByTestId("nav-bar")).toHaveCount(0);
    await page.unrouteAll({ behavior: "ignoreErrors" });
    await typeCode(page, other(code, 1));
    await expect(page.getByText("Осталось попыток: 4")).toBeVisible();
    await big(page, "03-code");
    await typeCode(page, code);
    await expect(page).toHaveURL(/\/kiosk\/queue$/);
    await page.goto("/kiosk");
    await expect(page.getByTestId("kiosk-volunteer")).toContainText(VOLUNTEER);
  });

  await test.step("запись: ссылки семьи нет ни в странице, ни в запросах", async () => {
    await fakeMicrophone(page);
    const asked: string[] = [];
    page.on("request", (r) => asked.push(`${r.url()} ${JSON.stringify(r.headers())} ${/json/.test(r.headers()["content-type"] ?? "") ? (r.postData() ?? "") : ""}`));
    await page.goto(`/kiosk/session/${BOOK.family}`);
    await page.getByRole("checkbox").first().check();
    await big(page, "04-consent");
    await page.getByTestId("kiosk-consent-next").click();
    await expect(page.getByTestId("kiosk-skip")).toBeVisible({ timeout: 60_000 });
    await big(page, "05-question");
    await recordWithMic(page, "Начать запись", 1200);
    await page.getByRole("button", { name: "Сохранить рассказ" }).click();
    await expect(page.getByText("Записано рассказов сегодня: 1")).toBeVisible({ timeout: 60_000 });
    expect(await page.content()).not.toContain(TOKEN);
    expect(asked.filter((a) => a.includes(TOKEN))).toEqual([]);
    expect(asked.some((a) => a.includes("/api/kiosk/tablet/do/"))).toBe(true);
    // #816 (send_on_done): рассказ от 5 секунд уходит сам; «Завершить» посреди отсчёта его не бросает, а отправляет сразу
    await recordWithMic(page, "Начать запись", 5600);
    await expect(page.getByTestId("record-auto")).toBeVisible();
    await expect(page.getByTestId("kiosk-skip")).toBeDisabled();
    await big(page, "05-auto");
    await page.getByTestId("kiosk-finish").click();
    await expect(page.getByTestId("kiosk-done")).toContainText("Спасибо! Ваш рассказ сохранён");
    await big(page, "06-done");
    await page.getByTestId("kiosk-done-close").click();
    await expect(page.getByTestId("kiosk-home")).toBeVisible();
    const rows = () => must<{ id: string }[]>("рассказы", db().from("stories").select("id").eq("family_id", BOOK.family));
    await expect.poll(async () => (await rows()).length, { timeout: 30_000 }).toBe(2);
  });

  await test.step("«Завершить день» — планшет подключён, код спросят снова; пять ошибок — пауза", async () => {
    await page.getByTestId("kiosk-end-day").click();
    await expect(page.getByText("Планшет останется подключён")).toBeVisible();
    await page.getByTestId("kiosk-end-day-yes").click();
    await expect(page.getByTestId("kiosk-volunteer")).toHaveCount(0);
    await page.getByTestId("kiosk-home-record").click();
    for (let i = 1; i <= 5; i++) {
      await typeCode(page, other(code, i));
      if (i < 5) await expect(page.getByText(`Осталось попыток: ${5 - i}`)).toBeVisible();
    }
    await expect(page.getByTestId("kiosk-code-paused")).toBeVisible();
    await page.reload(); // перезагрузка паузу не снимает
    await expect(page.getByTestId("kiosk-code-paused")).toBeVisible();
    await big(page, "07-paused");
  });

  await test.step("отключили в кабинете — планшет закрыт, названия центра на нём нет", async () => {
    await cabinet.goto("/center/tablets");
    const card = cabinet.getByTestId("tablet-list").locator("li").filter({ hasText: "Зал" });
    await card.locator("summary").click();
    await expect(card.getByText("Планшет сразу потеряет доступ")).toBeVisible();
    await card.getByRole("button", { name: "Да, отключить" }).click();
    await expect(cabinet.getByText("Планшетов пока нет")).toBeVisible();
    await page.goto("/kiosk");
    await expect(page.getByTestId("kiosk-gone")).toBeVisible();
    await expect(page.getByText(NAME)).toHaveCount(0);
    await big(page, "08-gone");
    expect((await page.request.get("/api/kiosk/tablet")).status()).toBe(401);
  });
  await ctx.close();
});

test.afterAll(async () => {
  if (!CENTERS_ON) return;
  await must("строка книги", db().from("org_books").delete().eq("family_id", BOOK.family));
  await must("убрать книгу", db().from("families").delete().eq("id", BOOK.family));
});
