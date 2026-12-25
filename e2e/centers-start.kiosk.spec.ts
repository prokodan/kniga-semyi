// Ц5 (флаг centers_v1, docs/v3/CENTERS.md §4.3–§4.4): личный планшет центра — «Кого записываем?» → «Новый человек» →
// три вопроса о согласии → запись. По одному вопросу на экран, кнопки ≥ 64 px, текст ≥ 22 px. «Нет» на запись — книги нет.
// Вход по общему PIN (АКНЦ) остаётся прежним: его держат kiosk*.spec.ts. Проект ipad. Флаг выключен — спек пропускается.
import { expect, test, type Page } from "@playwright/test";
import { bookFromTablet, pairTablet } from "./centers-books-support";
import { CENTERS_ON, db, must, newCenter } from "./centers-support";
import { kioskCountry } from "./support";

test.beforeEach(() => test.skip(!CENTERS_ON, "centers_v1 выключен"));

/** Правило киоска: ничего не вылезает вбок, кнопки ≥ 64 px, текст ≥ 22 px — в альбоме и стоя. */
async function kiosk(page: Page, name: string) {
  const was = page.viewportSize()!;
  for (const size of [{ width: 820, height: 1180 }, was]) {
    await page.setViewportSize(size);
    await page.screenshot({ path: `e2e-screens/centers/${size.width}-${name}.jpg`, type: "jpeg", quality: 60, fullPage: true });
    const issues = await page.evaluate(() => {
      const out: string[] = [];
      if (document.documentElement.scrollWidth > window.innerWidth + 0.5) out.push(`прокрутка вбок: ${document.documentElement.scrollWidth}`);
      for (const el of document.querySelectorAll<HTMLElement>("main button, main a[class*=rounded-button]")) {
        const r = el.getBoundingClientRect();
        if (r.height > 0 && r.height < 63.5) out.push(`ниже 64 px: «${el.innerText.trim().slice(0, 30)}» — ${Math.round(r.height)}`);
      }
      for (const el of document.querySelectorAll<HTMLElement>("main [data-testid^=start-], main [data-testid^=start-] *")) {
        if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim())) continue;
        const px = parseFloat(getComputedStyle(el).fontSize);
        if (el.getBoundingClientRect().height > 0 && px < 21.5) out.push(`текст ${px} px: «${el.innerText.trim().slice(0, 30)}»`);
      }
      return out;
    });
    expect.soft(issues, `${size.width} · ${name}`).toEqual([]);
  }
}

const booksOf = (org: string) => must<{ family_id: string; plan: string; show_staff: boolean; show_screen: boolean; custody: string; origin: string }[]>("книги", db().from("org_books").select("*").eq("org_id", org));

async function card(page: Page, name: string) {
  await kioskCountry(page);
  await page.getByLabel(/Как зовут/).fill(name);
  await page.getByRole("button", { name: "Дальше", exact: true }).click();
  await expect(page.getByTestId("start-record")).toBeVisible();
  await expect(page.locator("[data-testid^=start-plan]")).toHaveCount(0); // «Кому будет книга?» не спрашиваем
}

test("Согласия: книга появляется только после последнего ответа", async ({ page, context, baseURL }) => {
  test.setTimeout(150_000);
  const run = Date.now().toString(36);
  const org = await newCenter(`Музей ${run}`);
  const { volunteer } = await pairTablet(context, baseURL!, org);

  await test.step("«Кого записываем?»: пусто, одна главная кнопка", async () => {
    await page.goto("/kiosk/queue");
    await expect(page.getByTestId("kiosk-today")).toContainText(volunteer);
    await kiosk(page, "ipad-01-today");
    await page.getByTestId("kiosk-new-person").click();
  });

  await test.step("не разрешил запись — ничего не создано", async () => {
    await card(page, `Пример Отказов ${run}`);
    await kiosk(page, "ipad-03-record");
    await page.getByTestId("start-no").click();
    await expect(page.getByTestId("start-declined")).toBeVisible();
    await kiosk(page, "ipad-04-declined");
    await page.getByTestId("start-home").click();
    await expect(page.getByTestId("kiosk-today")).toBeVisible();
    expect(await booksOf(org)).toEqual([]);
  });

  await test.step("«Назад» возвращает к карточке со всем написанным; «Да» — книга с ответами и экран записи", async () => {
    await page.getByTestId("kiosk-new-person").click();
    await card(page, `Пример Рассказчик ${run}`);
    await page.getByTestId("start-back").click();
    await expect(page.getByLabel(/Как зовут/)).toHaveValue(`Пример Рассказчик ${run}`);
    // #1976: системная «Назад» — то же самое, что кнопка на экране
    await page.getByLabel(/Год рождения/).fill("1941");
    await page.getByRole("button", { name: "Дальше", exact: true }).click();
    await expect(page.getByTestId("start-record")).toBeVisible();
    await page.goBack();
    await expect(page.getByLabel(/Как зовут/)).toHaveValue(`Пример Рассказчик ${run}`);
    await expect(page.getByLabel(/Год рождения/)).toHaveValue("1941");
    await page.getByRole("button", { name: "Дальше", exact: true }).click();
    await page.getByTestId("start-yes").click();
    await expect(page.getByTestId("start-staff")).toBeVisible();
    await page.goBack();
    await expect(page.getByTestId("start-record")).toBeVisible();
    // передумал: «Нет», «Назад», «Вперёд» — снова отказ, а не следующий вопрос
    await page.getByTestId("start-no").click();
    await expect(page.getByTestId("start-declined")).toBeVisible();
    await page.goBack();
    await expect(page.getByTestId("start-record")).toBeVisible();
    await page.goForward();
    await expect(page.getByTestId("start-declined")).toBeVisible();
    await page.goBack();
    await page.getByTestId("start-yes").click();
    await expect(page.getByTestId("start-staff")).toBeVisible();
    await kiosk(page, "ipad-05-staff");
    await page.getByTestId("start-yes").click();
    await expect(page.getByTestId("start-screen")).toBeVisible();
    await kiosk(page, "ipad-06-screen");
    expect(await booksOf(org)).toEqual([]);
    // #2100: пропала сеть — объяснение видно сразу, стоит над «Попробовать ещё раз»
    const size = page.viewportSize()!;
    await page.setViewportSize({ width: 1280, height: 640 });
    await page.route("**/api/kiosk/families", (r) => r.abort());
    await page.getByTestId("start-no").click();
    const why = page.getByTestId("start-screen").getByRole("alert");
    await expect(why).toBeInViewport({ ratio: 0.99 });
    await expect(page.getByTestId("start-retry")).toBeInViewport({ ratio: 0.99 });
    expect((await why.boundingBox())!.y).toBeLessThan((await page.getByTestId("start-retry").boundingBox())!.y);
    await page.unroute("**/api/kiosk/families");
    await page.setViewportSize(size);
    await page.getByTestId("start-retry").click();
    await page.waitForURL(/\/kiosk\/session\//);
    const [book, ...more] = await booksOf(org);
    expect(more).toEqual([]);
    expect(book).toMatchObject({ plan: "center", show_staff: true, show_screen: false, custody: "center", origin: "kiosk" });
    expect(page.url()).toContain(book!.family_id);
    // Согласие уже дано вопросом «Можно записать?»: галочки второй раз нет, сразу первый вопрос (планшет запомнил книгу — Ц4)
    await expect(page.getByTestId("kiosk-skip")).toBeVisible({ timeout: 60_000 });
    await expect(page.getByTestId("kiosk-consent-next")).toHaveCount(0);
    // карточка этого человека в истории вкладки не осталась: «Назад» ведёт к началу, а не к чужим ответам
    await page.goBack();
    await expect(page.getByTestId("kiosk-country-next")).toBeVisible();
    await expect(page.getByText(`Пример Рассказчик ${run}`)).toHaveCount(0);
  });

  await test.step("вопрос о согласии — на языке, который выбрал старейшина", async () => {
    await must("языки центра", db().from("org_brand").insert({ org_id: org, langs: ["ru", "kk"] }));
    await context.addCookies([{ name: "ks_kiosk_lang", value: "kk", domain: new URL(baseURL!).hostname, path: "/kiosk" }]);
    await page.goto("/kiosk/new");
    await page.getByTestId("kiosk-country-next").click();
    await page.locator('input[name="name"]').fill(`Мысал Адам ${run}`);
    await page.locator('main form button[type="submit"]').last().click();
    await expect(page.getByTestId("start-record")).toContainText("Әңгімеңізді жазуға бола ма?");
    await kiosk(page, "ipad-07-record-kk");
    expect(await booksOf(org)).toHaveLength(1); // вопрос без ответа книгу не создаёт
  });
});

// #2096: язык нажимают кнопкой, как старейшина. Cookie, положенная тестом, ошибку скрывала: в запрос, который заводит книгу, выбор не доходил
test("Язык, выбранный кнопкой на планшете: и вопросы на нём", async ({ page, context, baseURL }) => {
  test.setTimeout(150_000);
  const org = await newCenter(`Языки ${Date.now().toString(36)}`);
  await pairTablet(context, baseURL!, org);
  await must("языки центра", db().from("org_brand").insert({ org_id: org, langs: ["ru", "ko", "en"] }));
  await page.goto("/kiosk");
  for (const [lang, label, title] of [["ko", "한국어", "뿌리"], ["en", "English", "Roots"]] as const) {
    await test.step(label, async () => {
      const was = new Set((await booksOf(org)).map((b) => b.family_id));
      await page.getByTestId("kiosk-langs").getByRole("button", { name: label }).click();
      await expect(page.locator("[data-kiosk-v3]")).toHaveAttribute("lang", lang);
      await page.getByTestId("kiosk-home-record").click();
      await page.getByTestId("kiosk-new-person").click();
      await page.getByTestId("kiosk-country-next").click();
      await page.locator('input[name="name"]').fill(`Name ${lang}`);
      await page.locator('main form button[type="submit"]').last().click();
      for (const q of ["record", "staff", "screen"]) {
        await expect(page.getByTestId(`start-${q}`)).toBeVisible();
        await page.getByTestId("start-yes").click();
      }
      await expect(page.getByTestId("kiosk-skip")).toBeVisible({ timeout: 60_000 });
      const ask = page.locator('[data-ask="question"]');
      await expect(ask).toContainText(title, { ignoreCase: true });
      expect(await ask.innerText()).not.toMatch(/[А-Яа-яЁё]/);
      const [book] = (await booksOf(org)).filter((b) => !was.has(b.family_id));
      expect(await must("рассказчик", db().from("storytellers").select("spoken_langs").eq("family_id", book!.family_id))).toEqual([{ spoken_langs: [lang] }]);
      await page.getByTestId("kiosk-finish").click();
      await page.getByTestId("kiosk-done-close").click();
      // экран сам уходит на начальный; следующий старейшина начинает с языка центра
      await expect(page.getByTestId("kiosk-langs")).toBeVisible();
      await expect(page.locator("[data-kiosk-v3]")).toHaveAttribute("lang", "ru");
    });
  }
});

test("без «да» книгу не создаёт и прямой запрос; без планшета — вход закрыт", async ({ page, context, baseURL, playwright }) => {
  const org = await newCenter(`Клуб ${Date.now().toString(36)}`);
  const { tablet } = await pairTablet(context, baseURL!, org);
  const post = (extra: Record<string, string>) => page.request.post("/api/kiosk/families", { multipart: { name: "Пример Прямой", region: "kz", plan: "later", showStaff: "yes", showScreen: "yes", ...extra } });
  for (const extra of [{}, { consent: "no" }, { consent: "true" }] as Record<string, string>[]) {
    const res = await post(extra);
    expect([res.status(), ((await res.json()) as { error: string }).error]).toEqual([403, "consent_required"]);
  }
  expect(await booksOf(org)).toEqual([]);
  await bookFromTablet(page.request, "Пример Прямой", { plan: "later", staff: false, screen: false });
  expect(await booksOf(org)).toHaveLength(1);

  await must("отключить планшет", db().from("org_tablets").update({ revoked_at: new Date().toISOString() }).eq("id", tablet));
  expect((await post({ consent: "yes" })).status()).toBe(401);
  const bare = await playwright.request.newContext({ baseURL: baseURL! });
  expect((await bare.post("/api/kiosk/families", { multipart: { name: "Пример", consent: "yes" } })).status()).toBe(401);
  await bare.dispose();
  expect(await booksOf(org)).toHaveLength(1);
});

// #1940: ни значка битой картинки вместо логотипа, ни «принятого» снимка, который не открывается
test("Картинка не открылась: название центра, просьба о другом снимке, «memoroots» словом", async ({ page, context, baseURL }) => {
  const name = `Без картинок ${Date.now().toString(36)}`;
  const org = await newCenter(name);
  await pairTablet(context, baseURL!, org);
  await must("логотип, которого нет", db().from("org_brand").insert({ org_id: org, logo_path: `org/${org}/logo-none.png` }));
  await page.route("**/brand/memoroots-wordmark-light.svg", (r) => r.abort());
  await page.goto("/kiosk");
  await expect(page.getByTestId("kiosk-home")).toBeVisible();
  await expect(page.locator("[data-center-logo]")).toHaveCount(0);
  await expect(page.getByTestId("kiosk-home").getByText(name, { exact: true }).first()).toBeVisible();
  await expect(page.locator("[data-made-with] img")).toHaveCount(0);
  await expect(page.locator("[data-made-with]")).toContainText("memoroots");

  await page.goto("/kiosk/new");
  await kioskCountry(page);
  await page.waitForLoadState("networkidle");
  await page.locator('input[name="photoFile"]').setInputFiles({ name: "foto.jpg", mimeType: "image/jpeg", buffer: Buffer.from("это не снимок") });
  await expect(page.getByText("Снимок не открылся")).toBeVisible();
  await expect(page.locator('main img[src^="blob:"]')).toHaveCount(0);
});
