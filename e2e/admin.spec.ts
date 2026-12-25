// Админка (I13; меню и адреса — 3А): «Тестовые инструменты» → «Собрать заново» пересоздаёт тестовую семью; /admin/ai показывает расход в mock.
// Идёт последним проектом (admin): сброс меняет фикстуру, на которой работают остальные тесты.
import { expect, test } from "@playwright/test";
import { FIXTURE_FAMILY, FIXTURE_KIOSK_FAMILY, FIXTURE_STORY_SEEDS, FIXTURE_STORYTELLER } from "@/fixtures/sample/family";
import { createClient } from "@supabase/supabase-js";
import { adminLogin, adminMenu, E2E_ENV, holdScripts, reloadUntil } from "./support";

test("«Сегодня» → «Тестовые инструменты»: «Собрать заново» спрашивает и пересобирает тестовую семью", async ({ page }) => {
  await adminLogin(page, "/admin");
  await expect(page.getByRole("heading", { name: "Сегодня", exact: true })).toBeVisible();
  await expect(page.getByTestId("admin-today")).toBeVisible();
  await adminMenu(page, "Настройки", "Тестовые инструменты");
  await expect(page.getByRole("heading", { name: "Тестовые инструменты" })).toBeVisible();
  const reset = page.getByTestId("tools-reset");
  await reset.locator("summary").click();
  await expect(reset).toContainText("Всё, что вы в ней поменяли, пропадёт");
  await reset.getByRole("button", { name: "Да, собрать заново" }).click();
  await expect(page.getByText(/Тестовая семья собрана заново за [\d.]+ с: 7 глав, сказка, история киоска, книга \d+ стр\./)).toBeVisible({ timeout: 90_000 });
  await expect(page.getByText(`Готовых глав: ${FIXTURE_STORY_SEEDS.length} из ${FIXTURE_STORY_SEEDS.length}`, { exact: false })).toBeVisible();
  await expect(page.getByText("История киоска: есть")).toBeVisible();
});

test("/admin/ai: расход и провайдеры в mock", async ({ page }) => {
  await page.goto("/admin/ai"); // #1947: своего входа здесь нет — ведёт на /admin
  await expect(page).toHaveURL(/\/admin$/);
  await adminLogin(page, "/admin");
  await page.goto("/admin/ai");
  await expect(page.getByRole("heading", { name: "ИИ: расход и модели" })).toBeVisible();
  await expect(page.getByText("Не удалось прочитать таблицы ai_*")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Расход" }).first()).toBeVisible();
});

test("/admin/families: все семьи, главы, книга, цена; демо — по имени и со ссылками (#201, А1е)", async ({ page }) => {
  await adminLogin(page, "/admin");
  await adminMenu(page, "Семьи", "Все семьи");
  await page.waitForURL(/\/admin\/families/);
  await expect(page.getByRole("heading", { name: "Все семьи", exact: true })).toBeVisible();
  const kim = page.locator(`[data-family="${FIXTURE_FAMILY.id}"]`);
  await expect(kim).toContainText(FIXTURE_FAMILY.name);
  await expect(kim).toContainText(`главы: ${FIXTURE_STORY_SEEDS.length} готово`);
  await expect(kim).toContainText("Цена книги:");
  await expect(kim.getByRole("link", { name: "Словарь имён" })).toHaveAttribute("href", /^\/f\/[^/]+\/names$/);
  await expect(page.locator(`[data-family="${FIXTURE_KIOSK_FAMILY.id}"]`)).toContainText("пример (киоск)");
  await page.getByRole("navigation", { name: "Источник семьи" }).getByRole("link", { name: "Центры", exact: true }).click(); // centers_v1 (в e2e включён): было «Киоск АКНЦ», адрес тот же
  await expect(kim).toHaveCount(0);
});

test("флаги #223: third_lang в /api/health, список флагов и включение семье (labs; чат 2C-7: demo_flag удалён)", async ({ page, request }) => {
  // e2e — не Production и без FLAGS_ON: окружением включены все флаги
  const health = await (await request.get("/api/health")).json();
  expect(health.flags_on).toContain("third_lang");

  await adminLogin(page, "/admin");
  await page.goto("/admin/families");
  await expect(page.locator('[data-flag="third_lang"]')).toContainText("включена на этом сайте");
  const kim = page.locator(`[data-family="${FIXTURE_FAMILY.id}"]`);
  // #871: кнопки флагов — в закрытом блоке «Флаги семьи»; после действия блок этой семьи остаётся открытым
  await expect(kim.getByRole("button", { name: "third_lang — включить семье" })).toBeHidden();
  await kim.locator("[data-labs] > summary").click();
  await kim.getByRole("button", { name: "third_lang — включить семье" }).click();
  await expect(page.getByText(`third_lang: включён семье ${FIXTURE_FAMILY.id.slice(0, 8)}`)).toBeVisible();
  await expect(kim).toContainText("Свои настройки функций: third_lang");
  await expect(page.locator('[data-flag="third_lang"]')).toContainText("семей с флагом: 1");
  // блок флагов этой семьи остался открытым — второй клик без раскрытия
  await expect(kim.locator("[data-labs]")).toHaveAttribute("open", "");
  // вернуть как было
  await kim.getByRole("button", { name: "✓ third_lang — выключить семье" }).click();
  await expect(page.getByText(`third_lang: выключен семье ${FIXTURE_FAMILY.id.slice(0, 8)}`)).toBeVisible();
  await expect(kim).not.toContainText("Свои настройки функций:");
});

// #1250: нажатое до гидрации (медленный телефон, скрипты не загружены) серверное действие должно отработать нативным POST.
// Раньше Referrer-Policy: no-referrer давал `Origin: null`, и Next отбрасывал действие — сообщения не было (редкий сбой теста выше).
test("флаги #223: кнопка, нажатая до гидрации, включает флаг семье (#1250)", async ({ page }) => {
  await adminLogin(page, "/admin");
  const kim = page.locator(`[data-family="${FIXTURE_FAMILY.id}"]`);
  const release = await holdScripts(page);
  try {
    await page.goto("/admin/families", { waitUntil: "commit" });
    // страница не отрисована (скрипты и кадры задержаны): клик в DOM, без прокрутки и проверки видимости
    await kim.locator("[data-labs] > summary").evaluate((el) => (el as HTMLElement).click());
    await kim.getByRole("button", { name: "third_lang — включить семье" }).evaluate((el) => (el as HTMLElement).click());
    release();
    await expect(page.getByText(`third_lang: включён семье ${FIXTURE_FAMILY.id.slice(0, 8)}`)).toBeVisible();
  } finally {
    release();
    // вернуть как было
    const off = kim.getByRole("button", { name: "✓ third_lang — выключить семье" });
    if (await off.isVisible().catch(() => false)) await off.click();
    await expect(kim).not.toContainText("Свои настройки функций:");
  }
});

test("носители #232: ссылка в /admin/reviews → правка и оценка с телефона → отозвать", async ({ page }) => {
  await adminLogin(page, "/admin");
  await adminMenu(page, "Языки", "Задания носителям");
  await page.waitForURL(/\/admin\/reviews/);
  await expect(page.getByRole("heading", { name: "Задания носителям", level: 1 })).toBeVisible();
  // с review_v2 форма «Новая ссылка» (v1) скрыта — запасной вход ?old=1; список прежних ссылок виден всегда
  await page.goto("/admin/reviews?old=1");
  await page.getByLabel("Проверяющий — только инициалы").fill("Тест Евал");
  await page.getByRole("button", { name: "Создать ссылку", exact: true }).click();
  const created = page.getByTestId("review-new-link");
  await expect(created).toContainText("Ссылка для Т. Е. (ru-ko");
  const href = await created.getByRole("link").getAttribute("href");
  expect(href).toMatch(/\/review\/[A-Za-z0-9_-]{32}$/);
  const reviewPath = new URL(href!).pathname;

  await page.goto(reviewPath);
  await expect(page.getByRole("heading", { name: /번역 검토/ })).toBeVisible();
  await page.getByRole("button", { name: "고치려면 누르세요: 1" }).click();
  await page.getByRole("textbox", { name: "고치기" }).fill("검토자가 고친 문장입니다.");
  await page.getByRole("button", { name: /^저장/ }).click();
  const first = page.locator('[data-paragraph="0"]');
  await expect(first).toContainText("검토자가 고친 문장입니다.");
  await expect(first).toContainText("수정됨");
  await page.getByRole("button", { name: "의미 4" }).click();
  await expect(page.getByRole("button", { name: "의미 4" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("✓ 저장됨")).toBeVisible();

  // сохранено на сервере: после перезагрузки — то же
  await page.reload();
  // открывается первый непроверенный текст — первый уже проверен, возвращаемся к нему
  await expect(page.getByTestId("review-progress")).toContainText("1개 확인");
  await page.getByRole("button", { name: /이전/ }).click();
  await expect(page.locator('[data-paragraph="0"]')).toContainText("검토자가 고친 문장입니다.");
  await expect(page.getByRole("button", { name: "의미 4" })).toHaveAttribute("aria-pressed", "true");

  await page.goto("/admin/reviews");
  const card = page.locator("[data-review-link]").filter({ hasText: "Т. Е." }).first();
  await expect(card).toContainText("Проверено 1 из");
  await expect(card).toContainText("правок абзацев 1");
  await expect(card).toContainText("смысл 4.0");
  await card.getByTestId("revoke").locator("summary").click();
  await card.getByRole("button", { name: "Да, отозвать" }).click();
  await expect(card).toContainText("отозвана");

  await page.goto(reviewPath);
  await expect(page.getByTestId("review-closed")).toBeVisible();
});

test("#447 сборщик глав: шаги /api/cron/assemble пишут book_chapters, /admin/chapters показывает итог", async ({ page, request }) => {
  // e2e — не Production: флаг book_assembler включён окружением. ИИ — заглушка: «сборка» — истории подряд, оценщик ставит 3
  // (ниже порога связности) → глава честно отклонена, семья по-прежнему видит истории.
  const headers = { authorization: `Bearer ${E2E_ENV.CRON_SECRET}` };
  expect((await request.post("/api/cron/assemble", { data: {} })).status()).toBe(401);
  const key = { family: FIXTURE_FAMILY.id, storyteller: FIXTURE_STORYTELLER.id, block: "roots" };
  const units: string[] = [];
  let last: { unit: string; status: string; more: boolean } = { unit: "", status: "", more: true };
  for (let i = 0; i < 5 && last.more; i++) {
    const res = await request.post("/api/cron/assemble", { headers, data: key });
    expect(res.ok(), await res.text()).toBe(true);
    last = await res.json();
    units.push(`${last.unit}:${last.status}`);
  }
  expect(units[0], units.join(" → ")).toMatch(/^assemble:(checking|assembling|rejected)$/);
  expect(last.more).toBe(false);
  expect(["ready", "rejected", "failed", "готово"]).toContain(last.status);
  // тот же вход ещё раз — пересборки нет (хэш источников тот же)
  const again = await (await request.post("/api/cron/assemble", { headers, data: key })).json();
  expect(again.unit).not.toBe("assemble");

  await adminLogin(page, "/admin");
  await adminMenu(page, "Книги", "Проверка глав и сказок");
  await page.waitForURL(/\/admin\/chapters/);
  await expect(page.getByRole("heading", { name: "Проверка глав и сказок" })).toBeVisible();
  await expect(page.getByText(`${FIXTURE_FAMILY.name} · «Корни» · ru`)).toBeVisible();
  await expect(page.getByText("Не удалось прочитать главы")).toHaveCount(0);
});

/**
 * А5-2 (#1119, п. 5): есть ли в базе активный суперадмин сотрудников (staff, флаг staff_v1). Тогда запасной PIN данные семей
 * не раскрывает — только break-glass (docs/AUTHZ.md §5), и сценарий «Показать данные семьи» по PIN невозможен по замыслу.
 * Так бывает на staging (первый суперадмин заведён руками) и пока идёт e2e/staff.spec.ts; таблицы staff нет — суперадмина нет.
 */
async function hasStaffSuperadmin(): Promise<boolean> {
  const d = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
  const { data, error } = await d.from("staff").select("id").eq("role", "superadmin").eq("active", true).limit(1);
  if (error) return false;
  return (data ?? []).length > 0;
}

/** Семья через POST /api/families: имя, рассказчик и токен известны тесту. */
async function newFamily(page: import("@playwright/test").Page, name: string) {
  const res = await page.request.post("/api/families", { multipart: { region: "KZ", name, storytellerName: "Зинаида Тестовая" } });
  expect(res.status()).toBe(201);
  return (await res.json()) as { familyId: string; token: string };
}

test("А1е: /admin без имён и ссылок — псевдоним; «Показать данные семьи» с причиной → access_log, имя и ссылки на 15 мин", async ({ page }) => {
  const name = `Книга семьи Приватная ${Date.now().toString(36)}`;
  const { familyId, token } = await newFamily(page, name);
  await adminLogin(page, "/admin");
  await page.goto("/admin/families?source=family");
  const card = page.locator(`[data-family="${familyId}"]`);
  await expect(card).toBeVisible();

  await test.step("тест-сторож: в HTML страницы нет имени, рассказчика и токена семьи — только псевдоним бота", async () => {
    const html = await page.content();
    expect(html).not.toContain(name);
    expect(html).not.toContain("Зинаида Тестовая");
    expect(html).not.toContain(token);
    await expect(card.locator("[data-family-label]")).toHaveText(/^fam-[a-z2-9]{6}$/);
    await expect(card.getByRole("link", { name: "Семья и главы" })).toHaveCount(0);
    // демо — исключение: имя и ссылки видны
    await expect(page.locator(`[data-family="${FIXTURE_FAMILY.id}"]`)).toContainText(FIXTURE_FAMILY.name);
    // следов режимов версий нет
    await expect(page.getByRole("region", { name: "Версия" })).toHaveCount(0);
    await expect(page.locator("[data-version]")).toHaveCount(0);
  });

  // А5-2 (#1119, п. 5): в базе есть активный суперадмин сотрудников → PIN семьи не раскрывает (A5-1: только break-glass).
  // Тест не падает от чужого суперадмина в базе staging, а проверяет то, что в этом случае должно быть, и останавливается.
  if (await hasStaffSuperadmin()) {
    await test.step("в staff есть суперадмин: у карточки нет «Показать данные семьи», есть break-glass; PIN имя и ссылки не открывает", async () => {
      await expect(card.locator("[data-reveal]")).toHaveCount(0);
      await expect(card.getByText("Показать данные семьи", { exact: true })).toHaveCount(0);
      await expect(card.locator(`[data-break-glass="${familyId}"]`)).toHaveAttribute("href", `/admin/access?family=${familyId}`);
      const html = await page.content();
      expect(html).not.toContain(name);
      expect(html).not.toContain(token);
      await expect(card).toHaveAttribute("data-open", "0");
      const { data, error } = await createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } })
        .from("access_log")
        .select("action")
        .eq("family_id", familyId);
      expect(error).toBeNull();
      expect(data).toEqual([]); // раскрытия не было — журнал семьи пуст
    });
    return;
  }

  await test.step("без причины не открывается; с причиной — запись в журнал, имя и ссылки", async () => {
    await card.getByText("Показать данные семьи", { exact: true }).first().click();
    const form = card.locator("[data-reveal] form"); // А1б: у карточки ещё форма «Перевыпустить ссылку» с той же причиной
    await form.getByRole("button", { name: "Показать данные семьи" }).click();
    await expect(page.locator(`[data-family="${familyId}"]`)).toHaveAttribute("data-open", "0"); // required — браузер не отправил
    await form.locator('select[name="reason"]').selectOption("support_request");
    await form.locator('input[name="ticket"]').fill("#e2e-1");
    await form.getByRole("button", { name: "Показать данные семьи" }).click();
    await page.waitForURL(/[?&]ok=/);
    // в CI бота нет — тревога честно «не ушла», журнал записан
    await expect(page.getByText(/открыты на 15 мин · запись в журнале доступа · тревога в бот/)).toBeVisible();
    const opened = page.locator(`[data-family="${familyId}"]`);
    await expect(opened).toHaveAttribute("data-open", "1");
    await expect(opened).toContainText(name);
    await expect(opened).toContainText("данные открыты");
    // А1б: открытого токена в базе нет — админка даёт ссылку поддержки (kind kiosk), а не ссылку семьи
    const support = await opened.getByRole("link", { name: "Семья и главы" }).getAttribute("href");
    expect(support).toMatch(/^\/f\/[0-9a-f]{64}$/);
    expect(support).not.toBe(`/f/${token}`);
  });

  await test.step("access_log: кто, когда, семья, причина, что открыто — без имени и текстов", async () => {
    const d = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
    const { data, error } = await d.from("access_log").select("*").eq("family_id", familyId);
    expect(error).toBeNull();
    // А5-2 (#1120): пока данные открыты, показ раздела пишет ещё и строку «read» (одну на показ, без причины и содержимого)
    const reveals = data!.filter((r) => r.action === "reveal");
    expect(reveals).toHaveLength(1);
    expect(reveals[0]).toMatchObject({ actor_kind: "operator", action: "reveal", reason_code: "support_request", ticket: "#e2e-1" });
    expect(String(reveals[0].actor_id)).toMatch(/^admin:[0-9a-f]{12}$/);
    const reads = data!.filter((r) => r.action === "read");
    expect(reads.length).toBeGreaterThanOrEqual(1);
    for (const r of reads) expect(r).toMatchObject({ actor_kind: "operator", resource: "page:families", reason_code: null, ticket: null });
    expect(data).toHaveLength(reveals.length + reads.length);
    expect(JSON.stringify(data)).not.toContain(name);
    expect(JSON.stringify(data)).not.toContain(token);
  });

  await test.step("«Скрыть сейчас» — снова псевдоним", async () => {
    await page.getByRole("button", { name: "Скрыть сейчас" }).click();
    await expect(page.getByText("Данные семей снова скрыты.")).toBeVisible();
    expect(await page.content()).not.toContain(token);
  });
});

test("А1б: ссылка семьи только хэшем; «Перевыпустить ссылку» → новая один раз, старая «устарела», access_log", async ({ page }) => {
  const { hashToken } = await import("../lib/db/token-core");
  const name = `Книга семьи Перевыпуск ${Date.now().toString(36)}`;
  const { familyId, token } = await newFamily(page, name);
  const d = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });

  await test.step("в базе нет открытого токена — только HMAC в family_tokens; ссылка открывается, Referer не уходит", async () => {
    const fam = await d.from("families").select("access_token").eq("id", familyId).single();
    expect(fam.data?.access_token ?? null).toBeNull();
    const rows = await d.from("family_tokens").select("token_hash, kind, revoked_at").eq("family_id", familyId);
    expect(rows.data).toEqual([{ token_hash: hashToken(token, E2E_ENV.TOKEN_PEPPER), kind: "family", revoked_at: null }]);
    expect(JSON.stringify(rows.data)).not.toContain(token);
    const res = await page.goto(`/f/${token}`);
    expect(res?.headers()["referrer-policy"]).toBe("same-origin");
    await expect(page.getByRole("heading", { name: "Ссылка не открылась" })).toHaveCount(0);
  });

  let fresh = "";
  await test.step("«Перевыпустить ссылку» с причиной — новая ссылка показывается один раз", async () => {
    await adminLogin(page, "/admin");
    await page.goto("/admin/families?source=family");
    const card = page.locator(`[data-family="${familyId}"]`);
    await card.getByText("Перевыпустить ссылку", { exact: true }).first().click();
    const form = card.locator("[data-reissue] form");
    await form.locator('select[name="reason"]').selectOption("incident");
    await form.getByRole("button", { name: "Перевыпустить ссылку" }).click();
    const box = card.locator("[data-new-link]");
    await expect(box).toBeVisible();
    fresh = await box.inputValue();
    expect(fresh).toMatch(/\/f\/[0-9a-f]{64}$/);
    expect(fresh).not.toContain(token);
    await expect(card.getByText(/перевыпущена · старых отозвано: 1 · запись в журнале доступа/)).toBeVisible();
    await page.reload();
    await expect(page.locator(`[data-family="${familyId}"] [data-new-link]`)).toHaveCount(0); // один раз
  });

  await test.step("старая ссылка — «Эта ссылка устарела», новая открывает книгу", async () => {
    await page.goto(`/f/${token}`);
    await expect(page.getByRole("heading", { name: "Эта ссылка устарела" })).toBeVisible();
    await page.goto(`/record/${token}`);
    await expect(page.getByRole("heading", { name: "Эта ссылка устарела" })).toBeVisible();
    await page.goto(new URL(fresh).pathname);
    await expect(page.getByRole("heading", { name: "Эта ссылка устарела" })).toHaveCount(0);
    await expect(page.getByRole("heading", { name: "Ссылка не открылась" })).toHaveCount(0);
  });

  await test.step("access_log: перевыпуск записан без токена и ссылки", async () => {
    const { data } = await d.from("access_log").select("*").eq("family_id", familyId).eq("action", "reissue_link");
    expect(data).toHaveLength(1);
    expect(data![0]).toMatchObject({ actor_kind: "operator", reason_code: "incident" });
    const json = JSON.stringify(data);
    expect(json).not.toContain(token);
    expect(json).not.toContain(new URL(fresh).pathname.slice(3));
  });
});

test("#464 / #497 «Собрать главы семьи сейчас»: кнопка /admin/chapters запускает все разделы семьи тем же путём, что таймер", async ({ page }) => {
  await adminLogin(page, "/admin");
  await page.goto("/admin/chapters");
  await expect(page.getByRole("heading", { name: "Собрать главы семьи сейчас" })).toBeVisible();
  await page.locator('select[name="family"]').selectOption(FIXTURE_FAMILY.id);
  await page.getByRole("button", { name: "Собрать главы семьи сейчас" }).click();
  // демо Ким: разделы с готовой историей (7), книга RU + KR; окно 48 ч и ожидание 10 минут кнопке не нужны
  await expect(page.getByText(/запущено разделов — \d+, языки главы — ru, ko/)).toBeVisible({ timeout: 30_000 });
  // шаги идут своими функциями (/api/cron/assemble) — строка раздела, который таймер ещё не собирал, появляется сама
  await reloadUntil(page, () => expect(page.getByText(`${FIXTURE_FAMILY.name} · «Детство» · ru`)).toBeVisible({ timeout: 2000 }), 60_000);
});

test("#614 сказки в «Проверке глав и сказок»: план «Сказки 2.0» и результат проверки кода — только команде", async ({ page }) => {
  await adminLogin(page, "/admin");
  await page.goto("/admin/tales"); // 3А: старый адрес ведёт на общую страницу
  await page.waitForURL(/\/admin\/chapters/);
  await expect(page.getByRole("heading", { name: "Сказки: сюжет и проверка" })).toBeVisible();
  await expect(page.getByText("Не удалось прочитать сказки")).toHaveCount(0);
  // сказки написаны тестом tales.family.spec (проекты iphone / pixel идут раньше): план заглушки проходит проверку кода
  await expect(page.getByText(/Планов прошло проверку кода: \d+ из \d+/)).toBeVisible();
  await expect(page.getByText("план прошёл проверку с первой попытки").first()).toBeVisible();
  // А1е: семьи сказок — не демо: план (цель, герои, опоры) скрыт до «Показать данные семьи», видны числа
  await expect(page.getByText(/План: шагов \d+, препятствий \d+, попыток \d+; цель, герои и опоры — скрыто/).first()).toBeVisible();
});
