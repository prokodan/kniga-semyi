// Чат P4 «Переключатель режима семьи»: на staging-подобном окружении (флаги включены ВСЕ — в e2e FLAGS_ON не задан)
// семью можно держать на «v2» или «v1»: /admin/families → «Режим: v1 / v2 / новая v2» переписывает families.labs
// готовым набором (lib/flags/presets.ts), запись "!имя" выключает флаг семье поверх окружения (lib/flags/core.ts).
//  1. «v2» (#747 — точно как в проде): labs = TEAM_INVITE_LABS + «!» остальным флагам → multi_topic и long_record у семьи не действуют
//     (карточка семьи: data-flags-on; экран записи: предел 5:00 без «до 20 минут»), остальное v2 — на месте. Режим посреди
//     интервью меняется только после подтверждения.
//  2. «v1»: все флаги с «!» → путь семьи как в проде: голосовое согласие, банк v1, уточнение, после главы сразу следующий
//     вопрос, страница семьи без глав-разделов и древа.
// Имя *.family.spec.ts — проекты iphone (WebKit) и pixel (Chromium).
import { expect, test, type Locator, type Page } from "@playwright/test";
import { TEAM_INVITE_LABS } from "@/lib/flags/invite";
import { ADMIN_ONLY_FLAGS, MODE_V2_FLAGS, modeLabs } from "@/lib/flags/presets";
import { adminLogin, agreeConsent, audioFile, fakeMicrophone, firstStoryLink, reloadUntil, startFormReady } from "./support";

test.beforeAll(async ({ request }) => {
  // Не тот режим — тест ничего не доказывает: окружение должно включать все флаги, как staging.
  const health = await (await request.get("/api/health")).json();
  for (const n of ["multi_topic", "long_record", "book_assembler", "consent_v2"]) expect(health.flags_on, "сайт должен быть запущен со всеми флагами").toContain(n);
});

/** /start со всеми флагами (как на staging): книга создана, согласие галочкой. Возвращает токен семьи. */
async function createFamily(page: Page, book: string): Promise<string> {
  await page.goto("/start?pack=koryo");
  await startFormReady(page); // #819
  await page.getByLabel("Как назовём книгу?").fill(book);
  await page.getByLabel("Имя, как зовут в семье").fill("Бабушка Мария");
  await page.getByLabel("Год рождения").fill("1941");
  await page.getByLabel("Где родились").fill("Уштобе");
  await agreeConsent(page);
  await page.getByRole("button", { name: "Создать книгу" }).click();
  await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
  const token = new URL(page.url()).pathname.split("/").pop()!;
  expect(token).toMatch(/^[0-9a-f]{64}$/);
  return token;
}

/** Карточка семьи в /admin/families. */
async function adminRow(page: Page, book: string): Promise<Locator> {
  await adminLogin(page, "/admin");
  await page.goto("/admin/families?source=family");
  const row = page.locator("li[data-family]").filter({ hasText: book });
  await expect(row).toBeVisible();
  return row;
}

const modeButton = (row: Locator, label: "v1" | "v2" | "новая v2") =>
  row.getByRole("group", { name: "Режим семьи" }).getByRole("button", { name: new RegExp(`^(✓ )?${label}$`) });

/** Флаги, которые действуют у семьи на этом окружении (сервер считает их так же, как страницы семьи). */
async function flagsOn(row: Locator): Promise<string[]> {
  return ((await row.getAttribute("data-flags-on")) ?? "").split(" ").filter(Boolean);
}

test("режим «v2» на окружении со всеми флагами: семья без multi_topic и long_record; смена посреди интервью — с подтверждением", async ({ page }) => {
  const book = `Книга семьи E2E режим v2 ${test.info().project.name} ${Date.now().toString(36)}`;
  await fakeMicrophone(page);
  const token = await createFamily(page, book);

  await test.step("до переключения: labs пусто, окружение включает всё — и multi_topic, и long_record; режим — «свой набор»", async () => {
    const row = await adminRow(page, book);
    await expect(row).not.toContainText("labs:");
    await expect(row.getByRole("group", { name: "Режим семьи" })).toHaveAttribute("data-mode", "custom");
    await expect(row.getByText("свой набор")).toBeVisible();
    expect(await flagsOn(row)).toEqual(expect.arrayContaining(["multi_topic", "long_record", "book_assembler"]));
  });

  await test.step("«v2»: записей нет — labs переписаны сразу, без вопроса", async () => {
    const row = await adminRow(page, book);
    // #834: то же, что у «v1» ниже, — на pixel нажатие иногда не даёт ответа 15 с (PR #854). Ждём ответ действия по
    // адресу (?ok= / ?err=); нет за 5 с — нажимаем ещё раз (после медленного первого ответ — «уже «v2»», итог тот же).
    await expect(async () => {
      if (!/[?&](ok|err)=/.test(page.url())) await modeButton(row, "v2").click();
      await page.waitForURL(/[?&](ok|err)=/, { timeout: 5_000 });
    }).toPass({ timeout: 30_000 });
    await expect(page.getByText(/^Режим (семьи \S+ уже )?«v2»/)).toBeVisible();
    await expect(page.locator("[data-mode-confirm]")).toHaveCount(0);
    await expect(row.getByRole("group", { name: "Режим семьи" })).toHaveAttribute("data-mode", "v2");
    await expect(modeButton(row, "v2")).toHaveAttribute("aria-pressed", "true");
    await expect(row).toContainText(`labs: ${modeLabs("v2").join(", ")}`);
    for (const n of ["multi_topic", "long_record", "third_lang", "start_v2", "demo_flag"]) await expect(row).toContainText(`!${n}`);
    const on = await flagsOn(row);
    for (const n of ["multi_topic", "long_record", "third_lang", "start_v2", "demo_flag"]) expect(on).not.toContain(n);
    // #747: действует ровно то, что у приглашённой семьи в проде (+ только-админские — их решает окружение)
    // U1 (#770): + книжный модуль book_nav — режимы v2 включают его поверх основы
    expect(on.filter((n) => !(ADMIN_ONLY_FLAGS as readonly string[]).includes(n)).sort()).toEqual([...TEAM_INVITE_LABS, ...MODE_V2_FLAGS].sort());
    expect(on).toEqual(expect.arrayContaining(["book_assembler", "consent_v2", "interview_ux", "family_tree", "question_voice"]));
    // запрет виден и в переключателях флагов; остальные кнопки на месте
    await expect(row.getByRole("button", { name: "⊘ multi_topic — выключен семье, снять запрет" })).toBeVisible();
    await expect(row.getByRole("button", { name: "✓ book_assembler — выключить семье" })).toBeVisible();
  });

  await test.step("экран записи семьи: v2 без записи до 20 минут — предел 5:00 (long_record выключен записью «!»)", async () => {
    await page.goto(`/record/${token}`);
    // чат G3 (#840): welcome_intro — в режимах v2 (MODE_V2_FLAGS): у семьи без историй сначала приветствие рассказчика
    await expect(page.getByRole("heading", { level: 1, name: /^Здравствуйте/ })).toBeVisible({ timeout: 30_000 });
    await page.getByRole("button", { name: "К первому вопросу" }).click();
    await expect(page.getByRole("button", { name: "Начать запись" })).toBeVisible({ timeout: 30_000 });
    await page.getByRole("button", { name: "Начать запись" }).click();
    await expect(page.getByRole("button", { name: "Готово" })).toBeVisible();
    await expect(page.getByText("/ 5:00")).toBeVisible();
    await expect(page.getByTestId("rec-limit")).toHaveCount(0);
    await expect(page.getByTestId("rec-continue")).toHaveCount(0);
  });

  await test.step("семья записала рассказ", async () => {
    await page.goto(`/record/${token}`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 30_000 });
    await page.locator('input[type="file"]').setInputFiles(audioFile("otvet.wav", 8));
    await page.getByRole("button", { name: "Отправить рассказ" }).click();
    await expect(page.getByText("Спасибо! Рассказ сохранён.")).toBeVisible();
  });

  await test.step("у семьи есть записи: «новая v2» — вопрос «Режим меняется посреди интервью»; «Не менять» — режим прежний", async () => {
    const row = await adminRow(page, book);
    // DIAG #868 (временно)
    const diag = (s: string) => console.log(`DIAG868 [${test.info().project.name}] ${s}`);
    page.on("request", (r) => { if (r.method() === "POST") diag(`req POST ${r.url()} action=${r.headers()["next-action"] ?? "-"} nav=${r.isNavigationRequest()}`); });
    page.on("response", (r) => { if (r.request().method() === "POST") diag(`resp ${r.status()} ${r.url()} loc=${r.headers()["location"] ?? r.headers()["x-action-redirect"] ?? "-"}`); });
    page.on("framenavigated", (f) => { if (f === page.mainFrame()) diag(`nav ${f.url()}`); });
    page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") diag(`console.${m.type()} ${m.text().slice(0, 300)}`); });
    page.on("pageerror", (e) => diag(`pageerror ${e.message.slice(0, 300)}`));
    const btn = modeButton(row, "новая v2");
    diag(`url=${page.url()} rows=${await page.locator("li[data-family]").count()} forms=${await page.locator("form").count()} html=${(await page.content()).length}`);
    diag(`btn count=${await btn.count()} box=${JSON.stringify(await btn.boundingBox())} viewport=${JSON.stringify(page.viewportSize())}`);
    diag(`hydrated=${await btn.evaluate((el) => Object.keys(el).some((k) => k.startsWith("__reactFiber")))} form=${await btn.evaluate((el) => { const f = el.closest("form")!; return `${f.getAttribute("action")}|${f.method}|${[...f.querySelectorAll("input")].map((i) => i.name + "=" + i.value.slice(0, 40)).join(",")}`; })}`);
    await btn.click();
    diag(`after click url=${page.url()}`);
    await page.waitForTimeout(6000);
    diag(`+6s url=${page.url()} confirm=${await page.locator("[data-mode-confirm]").count()} hydrated=${await btn.evaluate((el) => Object.keys(el).some((k) => k.startsWith("__reactFiber"))).catch(() => "?")}`);
    diag(`group=${(await row.getByRole("group", { name: "Режим семьи" }).innerHTML().catch(() => "?")).replace(/\s+/g, " ").slice(0, 1500)}`);
    const ask = row.locator('[data-mode-confirm="v2new"]');
    await expect(ask).toContainText("Режим меняется посреди интервью");
    await expect(row.getByRole("group", { name: "Режим семьи" })).toHaveAttribute("data-mode", "v2"); // ещё не сменили
    await ask.getByRole("link", { name: "Не менять" }).click();
    await expect(page.locator("[data-mode-confirm]")).toHaveCount(0);
    await expect(row.getByRole("group", { name: "Режим семьи" })).toHaveAttribute("data-mode", "v2");
    expect(await flagsOn(row)).not.toContain("multi_topic");
  });

  await test.step("«Да, сменить» — «новая v2»: как «v2», но multi_topic и long_record включены", async () => {
    const row = await adminRow(page, book);
    await modeButton(row, "новая v2").click();
    await row.getByRole("button", { name: "Да, сменить на «новая v2»" }).click();
    await expect(page.getByText(/^Режим «новая v2» — семье /)).toBeVisible();
    await expect(row.getByRole("group", { name: "Режим семьи" })).toHaveAttribute("data-mode", "v2new");
    await expect(row).toContainText(`labs: ${modeLabs("v2new").join(", ")}`);
    await expect(row).not.toContainText("!multi_topic");
    await expect(row).not.toContainText("!long_record");
    for (const n of ["third_lang", "start_v2", "demo_flag"]) await expect(row).toContainText(`!${n}`);
    // действует ровно то, что у приглашённой семьи в проде, + два флага #677 (+ только-админские — их решает окружение)
    const on = await flagsOn(row);
    expect(on.filter((n) => !(ADMIN_ONLY_FLAGS as readonly string[]).includes(n)).sort()).toEqual([...TEAM_INVITE_LABS, ...MODE_V2_FLAGS, "multi_topic", "long_record"].sort());
  });
});

test("режим «v1» на окружении со всеми флагами: интервью v1 — голосовое согласие, уточнение, глава = рассказ", async ({ page }) => {
  const book = `Книга семьи E2E режим v1 ${test.info().project.name} ${Date.now().toString(36)}`;
  const token = await createFamily(page, book);

  await test.step("«v1» в /admin/families: все флаги семьи выключены записями «!»", async () => {
    const row = await adminRow(page, book);
    // #819: раз в прогон нажатие не давало ответа 15 с (PR #811, pixel; трейса нет — отчёт грузился только при красном
    // job). Ждём ответ действия по адресу (?ok= / ?err=); нет ответа за 5 с — нажимаем ещё раз. Второе нажатие после
    // медленного первого отвечает «уже «v1»» — итог тот же, его и проверяем ниже (data-mode, labs, флаги).
    await expect(async () => {
      if (!/[?&](ok|err)=/.test(page.url())) await modeButton(row, "v1").click();
      await page.waitForURL(/[?&](ok|err)=/, { timeout: 5_000 });
    }).toPass({ timeout: 30_000 });
    await expect(page.getByText(/^Режим (семьи \S+ уже )?«v1»/)).toBeVisible();
    await expect(row.getByRole("group", { name: "Режим семьи" })).toHaveAttribute("data-mode", "v1");
    await expect(row).toContainText(`labs: ${modeLabs("v1").join(", ")}`);
    expect(await flagsOn(row)).toEqual([]);
  });

  await test.step("голосовое согласие — отдельным шагом (consent_v2 выключен), как в проде", async () => {
    await page.goto(`/record/${token}`);
    await page.waitForURL(new RegExp(`/consent/${token}`));
    await expect(page.getByRole("heading", { name: "Согласие на запись" })).toBeVisible();
    await expect(page.getByRole("checkbox", { name: /Рассказчи.* знает/ })).toHaveCount(0);
    await page.locator('input[type="file"]').setInputFiles(audioFile("soglasie.wav", 4));
    await page.getByRole("button", { name: "Сохранить согласие" }).click();
    await expect(page.getByText("Согласие записано ✓ Спасибо!")).toBeVisible();
    await page.getByRole("link", { name: "Записать первый рассказ" }).click();
  });

  const h1 = page.getByRole("heading", { level: 1 });
  let question = "";
  let followup = "";
  await test.step("короткий ответ → уточнение", async () => {
    await expect(h1).toBeVisible({ timeout: 30_000 });
    question = (await h1.textContent())!.trim();
    await page.locator('input[type="file"]').setInputFiles(audioFile("otvet.wav", 1));
    await page.getByRole("button", { name: "Отправить рассказ" }).click();
    await expect(page.getByText("Спасибо! Рассказ сохранён.")).toBeVisible();
    await expect(page.getByText(/· уточнение/)).toBeVisible({ timeout: 60_000 });
    await expect(h1).not.toHaveText(question);
    followup = (await h1.textContent())!.trim();
  });

  await test.step("ответ на уточнение → сразу следующий вопрос, без «Посмотреть главу» (interview_ux выключен)", async () => {
    await page.locator('input[type="file"]').setInputFiles(audioFile("utochnenie.wav", 8));
    await page.getByRole("button", { name: "Отправить рассказ" }).click();
    await expect(page.getByText("Спасибо! Дополнение сохранено.")).toBeVisible();
    await expect(h1).not.toHaveText(followup, { timeout: 60_000 });
    await expect(h1).not.toHaveText(question);
    await expect(page.getByText(/· уточнение/)).toBeHidden();
    await expect(page.getByRole("link", { name: /^Посмотреть/ })).toHaveCount(0);
  });

  await test.step("страница семьи v1: глава = рассказ, без глав-разделов, древа и выбора языков", async () => {
    await page.goto(`/f/${token}`);
    const chapter = firstStoryLink(page);
    await reloadUntil(page, () => expect(chapter).toContainText("читать →", { timeout: 2000 }));
    await expect(page.locator(`a[href="/f/${token}/tree"]`)).toHaveCount(0); // family_tree
    await expect(page.locator('[id^="chapter-"]')).toHaveCount(0); // book_assembler
    await expect(page.getByText("Языки книги")).toHaveCount(0); // lang_kk
  });
});
