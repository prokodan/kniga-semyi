// S3b: сквозной путь платящей семьи SaaS v3 (FLAGS_ON=*, AI_MODE=mock) — один сценарий от /start до админки:
//   /start с почтой → код → владелец (согласие — галочкой там же) → интервью (3 ответа) → глава «Корни» собрана →
//   Ф2: с книги → «Тариф и покупки» (/checkout/<токен>/plan) → цифра «Стандарт» 14 900 → повышение до «Полной» 16 900
//   (доплата 2 000) → печать «Стандарт» с зачётом всего уплаченного за цифру (33 900 − 16 900 = 17 000) → «Сказка» 6 900
//   там же (купленное — в «Дополнениях») → «Записать книгу для ещё одного родственника» —
//   вторая книга −20 % (14 900 → 11 920) → /account: демо-чек, заявка на возврат «Сказки», архив собран (ZIP), удаление →
//   ссылка семьи — «Книга удаляется» → отмена → книга открывается → «Деньги → Оплаты и возвраты»: заявка видна → «Вернуть и снять права» →
//   S3d: печать «Передано в типографию» → в кабинете статус печати, возврат печати и удаление закрыты тёплым текстом →
//   «Отправлено семье» → удалить снова можно.
//   Т9: в кабинете книги владелец приглашает соавтора по почте → соавтор входит по своей почте и вводит код приглашения →
//   книга в его «Мои книги» с ролью «соавтор», открывается по личной ссылке; оплатить не может → владелец снимает доступ →
//   личная ссылка соавтора «устарела».
//
// Два прогона одного сценария (playwright.config.ts):
//   • saas             — iPhone 13 (WebKit), сайт :3000 с FLAGS_ON=* → repo_sql включён: области за флагом идут Kysely;
//                        тут же «ключевые экраны» на телефоне: без горизонтальной прокрутки, главные кнопки ≥ 48 px, снимки;
//   • saas-supabase-js — Desktop Chrome, второй сайт :3001 — те же флаги без repo_sql: области `prod: false` идут прежним
//                        путём supabase-js, как в Production сегодня (auth и cabinet — `prod: true`, всегда Kysely).
// Семьи создаются только в локальной базе e2e; почты выдуманные (@e2e.test), своя на прогон.
import { mkdirSync } from "node:fs";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { FIXTURE_STORY_SEEDS } from "@/fixtures/sample/family";
import { adminLogin, audioFile, continueAfterChapter, E2E_ENV, familyIdByToken, reloadUntil, SAVED_ANY, SAVED_WAIT, skipOwnerEmail, startFirstStory } from "./support";
import { pgInsertStories, pgQuery, plainDb } from "./plain-db";
import { DELIVERY, fillDelivery } from "./delivery";
import { openPrintPay, PRINT_FULL } from "./print-book";
import { planOffer } from "./plan-shop";
import { stepOrder } from "./print-center-support";
import { enterCode } from "./auth-code";

const DIR = "e2e-screens/saas";
/** Сумма как на экране (formatKzt: неразрывные пробелы), не часть большей: 6 900 ₸ не находится в «16 900 ₸». */
const KZT = (n: number) => new RegExp(`(?<!\\d)(?<!\\d\\s)${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\\s")}\\s₸`);

const run = Date.now().toString(36);
const email = (tag: string) => `${tag}-${test.info().project.name}-${run}@e2e.test`;

/** Экран кода (вход, владелец, «код ещё раз»): код из подсказки тестового сайта (MAIL_MODE=dev). */
async function enterDevCode(page: Page) {
  const hint = page.getByTestId("dev-code");
  await expect(hint).toBeVisible();
  const code = ((await hint.locator("strong").textContent()) ?? "").trim();
  expect(code).toMatch(/^\d{6}$/);
  await enterCode(page, code);
}

/** Ключевой экран: нет горизонтальной прокрутки, главные кнопки ≥ 48 px; на iPhone — снимок в e2e-screens/saas/. */
async function keyScreen(page: Page, name: string, buttons: Locator[] = []) {
  const { overflow, wide } = await page.evaluate(() => {
    const w = document.documentElement.clientWidth;
    // самые глубокие элементы, вылезающие за экран: тег, классы, начало текста — чтобы по логу CI было видно, что чинить
    const wide = [...document.querySelectorAll("body *")]
      .filter((el) => el.getBoundingClientRect().right > w + 1 && ![...el.children].some((c) => c.getBoundingClientRect().right > w + 1))
      .slice(0, 5)
      .map((el) => `${el.tagName.toLowerCase()}.${String(el.getAttribute("class") ?? "").split(/\s+/).slice(0, 4).join(".")} «${(el.textContent ?? "").trim().slice(0, 30)}»`);
    return { overflow: document.documentElement.scrollWidth - w, wide };
  });
  expect(overflow, `${name}: горизонтальная прокрутка — ${wide.join("; ")}`).toBeLessThanOrEqual(1);
  for (const b of buttons) {
    const box = await b.boundingBox();
    expect(box?.height ?? 0, `${name}: кнопка ниже 48 px`).toBeGreaterThanOrEqual(48);
  }
  if (test.info().project.name !== "saas") return;
  mkdirSync(DIR, { recursive: true });
  await page.screenshot({ path: `${DIR}/${name}.jpg`, type: "jpeg", quality: 60, fullPage: true }).catch(() => undefined);
}

/**
 * Ф2: покупка с экрана «Тариф и покупки» (/checkout/<токен>/plan): строка тарифа → кнопка с ценой из каталога →
 * экран оплаты уже с этим тарифом → сверить строку зачёта / скидки и итог → «Оплатить (демо)» → «Дополнения».
 */
async function payFromPlan(
  page: Page,
  token: string,
  plan: string,
  want: { cta: RegExp; total: number; line?: { label: string; kzt: number }; note?: RegExp },
  screen?: string,
) {
  await page.goto(`/checkout/${token}/plan`);
  await expect(page.getByRole("heading", { level: 1, name: "Тариф и покупки" })).toBeVisible();
  const { row, cta } = planOffer(page, plan);
  await expect(cta).toHaveText(want.cta);
  if (want.note) await expect(row).toContainText(want.note);
  if (screen) await keyScreen(page, `${screen}-plan`, [cta]);
  await cta.click();
  await page.waitForURL(new RegExp(`/checkout/${token}\\?plan=${plan}$`));
  await expect(page.locator(`input[name="plan"][value="${plan}"]`)).toBeChecked();
  const bar = page.getByText("Итого", { exact: true }).locator("..").locator("..");
  await expect(bar.getByText("Итого", { exact: true }).locator("..")).toContainText(KZT(want.total));
  if (want.line) {
    const line = bar.getByText(want.line.label, { exact: true }).locator("..");
    await expect(line).toContainText(KZT(want.line.kzt));
  }
  await fillDelivery(page);
  const pay = page.getByRole("button", { name: "Оплатить (демо)" });
  if (screen) await keyScreen(page, screen, [pay]);
  await pay.click();
  await page.waitForURL(new RegExp(`/f/${token}\\?paid=1`));
  await expect(page.getByTestId("hub-paid")).toHaveAttribute("data-state", "paid");
}

const S = "[\\s\\u00a0]"; // пробел между разрядами (formatKzt — неразрывный)

/** Действие кабинета, которому нужен свежий код (экспорт, удаление): попросили «код ещё раз» — подтвердить и повторить. */
async function freshAction(page: Page, me: string, act: () => Promise<void>) {
  await act();
  const reauth = page.getByTestId("cabinet-reauth");
  await expect(page.getByTestId("cabinet-ok").or(reauth)).toBeVisible();
  if (await reauth.isVisible()) {
    await reauth.getByTestId("auth-email").fill(me);
    await reauth.getByTestId("auth-send").click();
    await enterDevCode(page);
    await expect(page).toHaveURL(/\/account\/books\/[0-9a-f-]{36}(\?|$)/);
    await expect(reauth).toHaveCount(0);
    await act();
    await expect(page.getByTestId("cabinet-ok")).toBeVisible();
  }
}

/** Локальная база e2e (supabase start) — service-ключ. */
function supabaseDb() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  expect(url && key, "нужна локальная база e2e (supabase start)").toBeTruthy();
  return createClient(url!, key!, { auth: { persistSession: false } });
}

test("путь платящей семьи: книга → интервью → глава → оплаты и допы → вторая книга → кабинет → админка", async ({ page, browser }) => {
  test.setTimeout(8 * 60_000);
  const sqlOn = test.info().project.name === "saas";
  const me = email("payer");
  const title = `Книга семьи S3b ${run}`;
  let token = "";

  // В2: у всех областей prod: true — и с repo_sql (saas), и без него, как в Production (saas-supabase-js), семейные области идут Kysely.
  await test.step(`/api/health: ${sqlOn ? "с repo_sql" : "без repo_sql (как в проде)"} — семейные области на Kysely`, async () => {
    const h = (await (await page.request.get("/api/health")).json()) as { flags_on: string[]; sql: { configured: boolean; areas: Record<string, string> } };
    expect(h.flags_on.includes("repo_sql")).toBe(sqlOn);
    expect(h.sql.configured).toBe(true);
    for (const a of ["family", "payments", "book", "pipeline", "interview", "auth"]) expect(h.sql.areas[a], a).toBe("sql"); // prod: true — всегда Kysely
  });

  await test.step("/start с почтой и согласием → код → владелец книги", async () => {
    await page.goto("/start?country=KZ");
    await page.getByLabel("Имя, как зовут в семье").fill("Бабушка Анна");
    await page.getByLabel("Как назовём книгу?").fill(title);
    await page.getByRole("checkbox", { name: /знает, что (его|её|его \(её\)) рассказ записывается/ }).check();
    await page.getByTestId("start-email").fill(me);
    const create = page.getByRole("button", { name: "Создать книгу" });
    await keyScreen(page, "01-start", [create]);
    await create.click();
    await expect(page.getByTestId("start-owner-code")).toBeVisible();
    await enterDevCode(page);
    await expect(page).toHaveURL(/\/f\/[0-9a-f]+\?new=1/);
    token = new URL(page.url()).pathname.split("/").pop()!;
    await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
    // владелец: полоски «Сделать меня владельцем» нет
    await expect(page.getByTestId("owner-banner-claim")).toHaveCount(0);
  });

  await test.step("интервью: три ответа голосом, остальное в «Корнях» — пропустить", async () => {
    await startFirstStory(page);
    const h1 = page.getByRole("heading", { level: 1 });
    const rootsDone = page.getByRole("link", { name: "Посмотреть главу «Корни»" }).or(page.getByRole("heading", { name: "Глава «Корни» записана" }));
    for (let n = 1; n <= 3; n++) {
      await expect(h1.first()).toBeVisible({ timeout: 90_000 });
      if (await rootsDone.first().isVisible()) break;
      const text = ((await h1.first().textContent()) ?? "").trim();
      await page.locator('input[type="file"]').setInputFiles(audioFile(`otvet-${n}.wav`, 8));
      await page.getByRole("button", { name: "Отправить рассказ" }).click();
      await expect(page.getByText(SAVED_ANY)).toBeVisible(SAVED_WAIT);
      if (n < 3) await continueAfterChapter(page, { not: text, timeout: 90_000 });
    }
    const skip = page.getByRole("button", { name: "Пропустить", exact: true });
    await expect(async () => {
      if (await rootsDone.first().isVisible()) return;
      await skip.click({ timeout: 5000 });
      await expect(rootsDone.first()).toBeVisible({ timeout: 1500 });
    }).toPass({ timeout: 120_000, intervals: [300] });
  });

  await test.step("глава «Корни» собрана", async () => {
    await page.goto(`/f/${token}/chapter/roots`);
    const section = page.getByTestId("section-page");
    await reloadUntil(page, () => expect(section).toHaveAttribute("data-status", "chapter", { timeout: 2000 }), 150_000);
  });

  await test.step("с книги → «Тариф и покупки»: ничего не куплено, сказка закрыта — сколько осталось", async () => {
    await page.goto(`/f/${token}`);
    const tile = page.getByTestId("tile-extras");
    await expect(tile).toContainText("Тариф и покупки");
    await tile.click();
    // П1 (pay_one_screen): ничего не куплено — сразу версии и оплата; прежний экран — ссылкой на дополнения
    await expect(page).toHaveURL(new RegExp(`/checkout/${token}\\?from=book$`));
    await expect(page.getByTestId("checkout-pay")).toBeVisible();
    await page.getByTestId("checkout-extras").click();
    await expect(page).toHaveURL(new RegExp(`/checkout/${token}/plan$`));
    // #1918: версии — один раз, карточками; строк тех же тарифов под ними нет
    await expect(page.getByTestId("shop-editions").getByRole("listitem").filter({ has: page.getByTestId(/^edition-choose-/) })).toHaveCount(3);
    await expect(page.getByTestId("shop-tariff")).toHaveCount(0);
    await expect(page.locator('[data-row="tale2"]')).toHaveAttribute("data-state", "closed");
    await expect(page.locator('[data-row="tale2"]')).toContainText(/Откроется после 12 историй, осталось \d+/);
    // «Дополнения» — только купленное: пока пусто
    await page.getByTestId("shop-extras").click();
    await expect(page.getByTestId("additions-empty")).toBeVisible();
  });

  await test.step("цифра «Стандарт» 14 900 ₸ (демо)", async () => {
    await payFromPlan(page, token, "digital-2", { cta: new RegExp(`^Выбрать «Стандарт» · 14${S}900${S}₸$`), total: 14_900 }, "02-checkout");
    await expect(page.getByText(/Цифровая · Стандарт · 14\s900/)).toBeVisible();
  });

  await test.step("повышение до «Полной» 16 900 ₸: доплата 2 000 ₸", async () => {
    await payFromPlan(page, token, "digital-3", {
      cta: new RegExp(`^Перейти на «Полная» · \\+2${S}000${S}₸$`),
      total: 2_000,
      line: { label: "Зачтён уже оплаченный тариф", kzt: 14_900 },
    });
  });

  await test.step("печать «Полной» 42 900 ₸: макет, «Всё верно», зачёт уплаченного за цифру (14 900 + 2 000) → 26 000 ₸", async () => {
    // П4 (флаг print_partners_v1): печать покупают на экране «Печатная книга» — цена зависит от книги, макет смотрят до оплаты;
    // книга «Полная» печатается только «Полной»: в «Стандарт» её главы и фото не войдут
    await page.goto(`/checkout/${token}/plan`);
    await page.getByTestId("print-entry").click();
    await page.waitForURL(new RegExp(`/print-book/${token}`));
    await openPrintPay(page, token);
    await expect(page.getByTestId("print-price")).toHaveText(KZT(PRINT_FULL.first));
    await expect(page.getByTestId("print-line-credit")).toContainText(KZT(16_900));
    await expect(page.getByTestId("print-total")).toHaveText(KZT(26_000));
    await fillDelivery(page);
    const pay = page.getByTestId("print-pay-button");
    await keyScreen(page, "02-print-book", [pay]);
    await pay.click();
    await page.waitForURL(new RegExp(`/f/${token}\\?paid=1`));
    await expect(page.getByTestId("hub-print").getByTestId("print-steps")).toHaveAttribute("data-state", "paid");
    // после печати цифровые тарифы не предлагаются — цифровая версия входит в печатную
    await page.goto(`/checkout/${token}/plan`);
    await expect(page.getByTestId("shop-tariff").getByTestId("shop-cta")).toHaveCount(0);
  });

  await test.step("«Сказка» 6 900 ₸ (порог сказки — готовые истории в базе e2e)", async () => {
    // Порог «Сказки» — 12 готовых историй из 4 разделов; интервью дало три в «Корнях». Остальные — истории демо в других
    // разделах прямо в локальной базе (как tales.family.spec), чтобы не диктовать ещё 9 ответов.
    const familyId = await familyIdByToken(token);
    const db = plainDb() ? null : supabaseDb(); // С2: в workflow kz1 Supabase нет — обычный Postgres
    const { data: teller, error: e1 } = db
      ? await db.from("storytellers").select("id").eq("family_id", familyId).limit(1).single()
      : { data: (await pgQuery("select id from public.storytellers where family_id = $1 limit 1", [familyId]))[0] ?? null, error: null };
    expect(e1?.message ?? null).toBeNull();
    const seeds = FIXTURE_STORY_SEEDS.filter((s) => s.block !== "roots");
    const rows = Array.from({ length: 12 }, (_, i) => {
      const s = seeds[i % seeds.length]!;
      return {
        family_id: familyId,
        storyteller_id: (teller as { id: string }).id,
        block: s.block,
        question_id: s.question_id,
        transcript: s.transcript,
        text_ru: s.edit.text_ru,
        title: s.edit.title,
        quote: s.edit.quote,
        status: "ready",
        duration_sec: 120,
        created_at: new Date(Date.now() - (30 - i) * 60_000).toISOString(),
      };
    });
    if (db) {
      const { error: e2 } = await db.from("stories").insert(rows);
      expect(e2?.message ?? null).toBeNull();
    } else {
      await pgInsertStories(rows);
    }

    // Ф2: сказку оформляют на экране «Тариф и покупки»; купленное — в «Дополнениях»
    // без «#tale»: страница уже открыта на этом адресе — переход по якорю не перечитал бы её (порог сказки пройден только что)
    await page.goto(`/checkout/${token}/plan`);
    const card = page.locator("#tale");
    const buy = card.getByRole("button", { name: /^Оформить сказку · 6\s900\s₸$/ });
    await keyScreen(page, "03-plan-tale", [buy]);
    await buy.click();
    await page.waitForURL(new RegExp(`/extras/${token}\\?tale=ok`));
    await expect(page.getByTestId("tale-bought")).toContainText("Сказка оформлена (демо).");
    await expect(card.getByText("оформлено")).toBeVisible();
    await expect(page.locator('[data-testid="addition"][data-item="book"]')).toBeVisible();
    await keyScreen(page, "03-extras");
  });

  let token2 = "";
  await test.step("«Записать книгу для ещё одного родственника» → вторая книга −20 %: 14 900 → 11 920 ₸", async () => {
    await page.goto(`/f/${token}`);
    await expect(page.getByTestId("second-book")).toContainText("со скидкой");
    await page.getByTestId("second-book").click();
    await expect(page).toHaveURL(new RegExp(`/start\\?from=${token}`));
    await page.getByTestId("start-country-next").click(); // С1 (country_gate_v1): страна — и для второй книги
    await expect(page.getByText(/Вторая книга в семье/)).toBeVisible(); // И2: оплачена одна — обещаем, и ниже цена та же
    await page.getByLabel("Имя, как зовут в семье").fill("Дедушка Пётр");
    await page.getByLabel("Как назовём книгу?").fill(`Вторая книга S3b ${run}`);
    await page.getByRole("checkbox", { name: /знает, что (его|её|его \(её\)) рассказ записывается/ }).check();
    await skipOwnerEmail(page);
    await page.getByRole("button", { name: "Создать книгу" }).click();
    await expect(page.getByRole("heading", { name: "Книга создана ✓" })).toBeVisible();
    token2 = new URL(page.url()).pathname.split("/").pop()!;
    expect(token2).not.toBe(token);
    await payFromPlan(page, token2, "digital-2", {
      cta: new RegExp(`^Выбрать «Стандарт» · 11${S}920${S}₸$`),
      total: 11_920,
      line: { label: "Вторая книга", kzt: 2_980 },
    });
  });

  await test.step("И2 (#1705, #1687, #1684): оплачены две — третью со скидкой не обещают ни первая книга, ни вторая, ни «Мои книги», ни /start", async () => {
    for (const t of [token, token2]) {
      await page.goto(`/f/${t}`);
      await expect(page.getByTestId("second-book")).toHaveAttribute("href", `/start?from=${t}`);
      await expect(page.getByTestId("second-book")).toHaveAttribute("data-offer", "none");
      await expect(page.getByTestId("second-book")).not.toContainText("%");
    }
    await page.goto("/account");
    await expect(page.getByTestId("account-new-book")).toHaveAttribute("data-offer", "none");
    await page.goto(`/start?country=KZ&from=${token2}`);
    await expect(page.getByLabel("Имя, как зовут в семье")).toBeVisible();
    await expect(page.getByText(/Вторая книга в семье/)).toHaveCount(0);
  });

  let taleOrder = "";
  let printOrder = "";
  await test.step("/account → книга: четыре заказа, демо-чек, заявка на возврат «Сказки»", async () => {
    await page.goto("/account");
    const item = page.getByTestId("account-books").locator("li", { hasText: title });
    await expect(item.getByText("Вы — владелец")).toBeVisible();
    // #1079: «Создать ещё книгу» у непустого списка — со ссылкой книги, где вы владелец (вторая книга −20 %)
    await expect(page.getByTestId("account-new-book")).toHaveAttribute("href", /^\/start\?from=[0-9a-f]{64}$/);
    await item.getByTestId("account-book-settings").click();
    await expect(page).toHaveURL(/\/account\/books\/[0-9a-f-]{36}$/);
    await expect(page.getByRole("heading", { name: title })).toBeVisible();

    const orders = page.getByTestId("order");
    await expect(orders).toHaveCount(4);
    for (const kzt of [14_900, 2_000, 26_000, 6_900]) await expect(orders.filter({ hasText: KZT(kzt) }).first()).toBeVisible();
    for (const o of await orders.all()) await expect(o).toContainText("оплачен");

    const print = orders.filter({ hasText: KZT(26_000) }).first();
    printOrder = (await print.getAttribute("data-order")) ?? "";
    expect(printOrder).toMatch(/^\d+$/);
    await expect(print.getByTestId("print-steps")).toHaveAttribute("data-state", "paid");
    await print.getByTestId("receipt").locator("summary").click();
    await expect(print.getByText("Демо-оплата: деньги не списывались.")).toBeVisible();
    await expect(print.getByText(/Скидка и зачёт: −16\s900\s₸/)).toBeVisible();
    await expect(page.getByTestId("refund-rule")).toContainText("14 дней");
    expect(await page.content()).not.toContain(me); // почта целиком на странице не показывается

    const tale = orders.filter({ hasText: "Сказка" }).first();
    taleOrder = (await tale.getAttribute("data-order")) ?? "";
    expect(taleOrder).toMatch(/^\d+$/);
    await tale.getByTestId("refund-open").click();
    await tale.getByTestId("refund-reason").selectOption("changed_mind");
    await tale.getByTestId("refund-send").click();
    await expect(page.getByTestId("cabinet-ok")).toContainText(`Заявка на возврат по заказу № ${taleOrder}`);
    await expect(page.locator(`[data-order="${taleOrder}"]`).getByTestId("refund-requested")).toBeVisible();
    await keyScreen(page, "04-cabinet");
  });

  // Т9 (#1080, #1081): соавтор — приглашение по почте, «Мои книги», личная ссылка, роли; снять доступ
  const co = email("coauthor");
  let coLink = "";
  let cabinet = "";
  await test.step("Т9: владелец приглашает соавтора по почте → соавтор входит, вводит код → книга в «Мои книги» с ролью «соавтор»", async () => {
    cabinet = page.url().split(/[?#]/)[0]!; // без ?ok= прошлого шага — иначе его плашка спутает ожидания ниже
    await page.goto(cabinet);
    const members = page.getByTestId("cabinet-members");
    await expect(members.locator('[data-testid="member"][data-role="owner"]')).toContainText("(вы)");
    await expect(members.locator('[data-testid="member"][data-role="narrator"]')).toContainText("рассказчик");
    const invite = async () => {
      await page.getByTestId("invite-email").fill(co);
      await page.getByTestId("invite-send").click();
    };
    // приглашение — опасное действие: код ещё раз, если вход старше 10 минут
    await invite();
    const reauth = page.getByTestId("cabinet-reauth");
    await expect(page.getByTestId("invite-ok").or(reauth)).toBeVisible();
    if (await reauth.isVisible()) {
      await reauth.getByTestId("auth-email").fill(me);
      await reauth.getByTestId("auth-send").click();
      await enterDevCode(page);
      await expect(reauth).toHaveCount(0);
      await invite();
    }
    await expect(page.getByTestId("invite-ok")).toContainText("Приглашение отправлено");
    const code = ((await page.getByTestId("dev-invite-code").locator("strong").textContent()) ?? "").trim();
    expect(code).toMatch(/^[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}$/);
    await page.goto(cabinet);
    await expect(page.getByTestId("invites-list").getByTestId("invite")).toHaveCount(1);
    expect(await page.content()).not.toContain(co); // почта приглашённого — только маской

    // свой адрес x-forwarded-for — лимит кодов на IP у соавтора отдельный (как у проектов в playwright.config.ts)
    const coCtx = await browser.newContext({ extraHTTPHeaders: { "x-forwarded-for": sqlOn ? "198.51.100.41" : "198.51.100.42" } });
    const c = await coCtx.newPage();
    await c.goto("/account/invite");
    await expect(c).toHaveURL(/\/login\?next=%2Faccount%2Finvite/);
    await c.getByTestId("auth-email").fill(co);
    await c.getByTestId("auth-send").click();
    await enterDevCode(c);
    await expect(c).toHaveURL(/\/account\/invite$/);
    await c.getByTestId("invite-code").fill(code.toLowerCase());
    await c.getByTestId("invite-accept").click();
    await expect(c).toHaveURL(/\/account\?joined=1$/);
    await expect(c.getByTestId("account-joined")).toBeVisible();
    const item = c.getByTestId("account-books").locator("li", { hasText: title });
    await expect(item.getByTestId("account-book-role")).toHaveAttribute("data-role", "editor");
    await expect(item).toContainText("Вы — соавтор");
    // #1081: «Открыть книгу» — личная ссылка участника, не ссылка семьи
    await item.getByTestId("account-book-open").click();
    await expect(c).toHaveURL(/\/f\/[0-9a-f]{64}$/);
    coLink = new URL(c.url()).pathname.split("/").pop()!;
    expect(coLink).not.toBe(token);
    await expect(c.getByRole("heading", { name: title })).toBeVisible();
    // соавтор не платит: оплата по его ссылке — «войдите как владелец»
    const pay = await c.request.post("/api/checkout", { headers: { "x-family-token": coLink, origin: new URL(c.url()).origin }, data: { plan: "print-1" } });
    expect(pay.status()).toBe(403);
    expect(((await pay.json()) as { error?: string }).error).toBe("need_owner");
    // #1680: права оплаты нет — и скидку на вторую книгу соавтору не обещаем
    await expect(c.getByTestId("second-book")).toHaveAttribute("href", "/start");
    await expect(c.getByTestId("second-book")).not.toContainText("%");
    // кабинет книги у соавтора: роли, без возврата и удаления
    await c.goto("/account");
    await c.getByTestId("account-books").locator("li", { hasText: title }).getByTestId("account-book-settings").click();
    await expect(c.getByTestId("cabinet-role")).toHaveAttribute("data-role", "editor");
    await expect(c.getByTestId("cabinet-members").locator('[data-testid="member"]')).toHaveCount(3);
    await expect(c.getByTestId("refund-open")).toHaveCount(0);
    await expect(c.getByTestId("deletion-request")).toHaveCount(0);
    await keyScreen(c, "08-coauthor-cabinet");
    await coCtx.close();
  });

  await test.step("Т9: владелец снимает доступ → книги нет в «Мои книги» соавтора, его ссылка устарела", async () => {
    await page.goto(cabinet);
    const coRow = page.getByTestId("cabinet-members").locator('[data-testid="member"][data-role="editor"]');
    await expect(coRow).toHaveCount(1);
    await coRow.getByTestId("member-remove").click();
    const reauth = page.getByTestId("cabinet-reauth");
    await expect(page.getByTestId("cabinet-ok").or(reauth)).toBeVisible();
    if (await reauth.isVisible()) {
      await reauth.getByTestId("auth-email").fill(me);
      await reauth.getByTestId("auth-send").click();
      await enterDevCode(page);
      await page.getByTestId("cabinet-members").locator('[data-testid="member"][data-role="editor"]').getByTestId("member-remove").click();
    }
    await expect(page.getByTestId("cabinet-ok")).toContainText("Доступ снят");
    await expect(page.getByTestId("cabinet-members").locator('[data-testid="member"][data-role="editor"]')).toHaveCount(0);
    const guest = await browser.newContext();
    const g = await guest.newPage();
    await g.goto(`/f/${coLink}`);
    await expect(g.getByRole("heading", { name: "Эта ссылка устарела" })).toBeVisible();
    await guest.close();
    await page.goto(cabinet); // дальше — экспорт: страница без плашки этого шага
  });

  // Т10 (#1098): рассказчик по ссылке книги с владельцем не видит кнопок оплаты — тёплый текст «оплачивает владелец»
  await test.step("Т10: рассказчик по ссылке книги — вместо «Тариф и покупки», оплаты и допов текст «Оплату делает владелец книги»", async () => {
    const guest = await browser.newContext();
    const g = await guest.newPage();
    for (const path of [`/checkout/${token}/plan`, `/checkout/${token}`]) {
      await g.goto(path);
      const note = g.getByTestId("owner-pays");
      await expect(note).toContainText("Оплату делает владелец книги");
      await expect(note).toContainText("•••@"); // маска почты владельца, не адрес целиком
      await expect(note.getByTestId("owner-pays-login")).toHaveAttribute("href", /^\/login\?next=%2Fcheckout%2F/);
      expect(await g.content()).not.toContain("₸"); // без цен «купить»
      expect(await g.content()).not.toContain(me);
    }
    await g.goto(`/extras/${token}`);
    await expect(g.getByTestId("owner-pays")).toContainText("Оплату делает владелец книги");
    await expect(g.getByTestId("additions-shop")).toHaveCount(0);
    // записывать и править рассказчик по-прежнему может
    await g.goto(`/f/${token}`);
    await expect(g.getByTestId("continue-record")).toBeVisible();
    await expect(g.getByTestId("reader-note")).toHaveCount(0);
    // #1680: начать ещё одну книгу рассказчик может, но скидку ему не обещаем — по его ссылке её не будет; и на /start тоже
    const more = g.getByTestId("second-book");
    await expect(more).toHaveAttribute("href", "/start");
    await expect(more).not.toContainText("%");
    await more.click();
    await expect(g).toHaveURL(/\/start$/);
    await g.getByTestId("start-country-next").click(); // С1 (country_gate_v1): страна — до имён
    await expect(g.getByLabel("Имя, как зовут в семье")).toBeVisible();
    await expect(g.getByText(/Вторая книга в семье/)).toHaveCount(0);
    // то же на древе: «Записать историю …» есть у обоих, плательщик в адресе — только у владельца; строки про скидку нет ни у кого:
    // у владельца оплачены уже две книги (И2)
    const kin = "Ким Олег Т10";
    await g.goto(`/f/${token}/tree`);
    const add = g.locator("section").filter({ has: g.getByRole("heading", { name: "Добавить человека" }) });
    await add.getByLabel("Имя", { exact: true }).fill(kin);
    await add.getByLabel("Кем приходится").selectOption("son");
    await add.getByLabel("Для кого").selectOption({ index: 1 });
    await add.getByRole("button", { name: "Добавить", exact: true }).click();
    await expect(g.getByRole("button", { name: new RegExp(kin) }).first()).toBeVisible();
    const own = await page.context().newPage();
    await own.goto(`/f/${token}/tree`);
    for (const [who, pays] of [[g, false], [own, true]] as const) {
      await who.getByRole("button", { name: new RegExp(kin) }).first().click();
      const sheet = who.getByRole("dialog");
      await expect(sheet.getByTestId("record-story")).toHaveAttribute("href", pays ? new RegExp(`^/start\\?from=${token}&`) : /^\/start\?(?!.*from=)/);
      await expect(sheet.getByText(/Вторая книга в семье/)).toHaveCount(0);
    }
    await own.close();
    await guest.close();
  });

  // Т10 (#1099): читатель — приглашение, «Мои книги», личная ссылка без записи и покупок; журнал доступа; снять может владелец
  const reader = email("reader");
  await test.step("Т10: владелец приглашает читателя → он входит, вводит код → «Мои книги» с ролью «читатель»; книга читается, записи и покупок нет", async () => {
    await page.goto(cabinet);
    await page.getByTestId("invite-role-viewer").check();
    const send = async () => {
      await page.getByTestId("invite-email").fill(reader);
      await page.getByTestId("invite-send").click();
    };
    await send();
    const reauth = page.getByTestId("cabinet-reauth");
    await expect(page.getByTestId("invite-ok").or(reauth)).toBeVisible();
    if (await reauth.isVisible()) {
      await reauth.getByTestId("auth-email").fill(me);
      await reauth.getByTestId("auth-send").click();
      await enterDevCode(page);
      await expect(reauth).toHaveCount(0);
      await page.getByTestId("invite-role-viewer").check();
      await send();
    }
    await expect(page.getByTestId("invite-ok")).toContainText("читатель");
    const code = ((await page.getByTestId("dev-invite-code").locator("strong").textContent()) ?? "").trim();
    expect(code).toMatch(/^[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}$/);
    await page.goto(cabinet);
    await expect(page.getByTestId("invites-list").getByTestId("invite")).toHaveCount(1);
    await expect(page.getByTestId("invites-list")).toContainText("читатель");
    expect(await page.content()).not.toContain(reader);

    const rdCtx = await browser.newContext({ extraHTTPHeaders: { "x-forwarded-for": sqlOn ? "198.51.100.43" : "198.51.100.44" } });
    const r = await rdCtx.newPage();
    await r.goto("/account/invite");
    await expect(r).toHaveURL(/\/login\?next=%2Faccount%2Finvite/);
    await r.getByTestId("auth-email").fill(reader);
    await r.getByTestId("auth-send").click();
    await enterDevCode(r);
    await expect(r).toHaveURL(/\/account\/invite$/);
    await r.getByTestId("invite-code").fill(code.toLowerCase());
    await r.getByTestId("invite-accept").click();
    await expect(r).toHaveURL(/\/account\?joined=viewer$/);
    await expect(r.getByTestId("account-joined")).toContainText("читатель");
    const item = r.getByTestId("account-books").locator("li", { hasText: title });
    await expect(item.getByTestId("account-book-role")).toHaveAttribute("data-role", "viewer");
    await expect(item).toContainText("Вы — читатель");
    await item.getByTestId("account-book-open").click();
    await expect(r).toHaveURL(/\/f\/[0-9a-f]{64}$/);
    const rdLink = new URL(r.url()).pathname.split("/").pop()!;
    expect(rdLink).not.toBe(token);
    // книга читается; записи нет — вместо кнопок спокойный текст
    await expect(r.getByRole("heading", { name: title })).toBeVisible();
    await expect(r.getByTestId("reader-note")).toContainText("читатель");
    await expect(r.getByTestId("continue-record")).toHaveCount(0);
    await r.goto(`/record/${rdLink}`);
    await expect(r.getByTestId("reader-no-record")).toBeVisible();
    // #1222 (флаг design_v3): читатель — на тёмном экране v3, кнопка к книге ≥ 56 px
    if ((await r.locator("html").getAttribute("data-design")) === "v3") {
      await expect(r.getByTestId("record-screen-v3")).toHaveCSS("background-color", "rgb(33, 27, 24)");
      expect((await r.getByTestId("reader-no-record").getByRole("link").boundingBox())!.height).toBeGreaterThanOrEqual(55.5);
    }
    // сервер то же говорит без экрана: запись — «нельзя», оплата — «войдите как владелец»
    const origin = new URL(r.url()).origin;
    const rec = await r.request.post("/api/stories/parts", { headers: { "x-family-token": rdLink, origin }, data: {} });
    expect(rec.status()).toBe(403);
    const pay = await r.request.post("/api/checkout", { headers: { "x-family-token": rdLink, origin }, data: { plan: "print-1" } });
    expect(pay.status()).toBe(403);
    expect(((await pay.json()) as { error?: string }).error).toBe("need_owner");
    await r.goto(`/checkout/${rdLink}/plan`);
    await expect(r.getByTestId("owner-pays")).toContainText("Оплату делает владелец книги");
    await keyScreen(r, "09-reader-hub");
    // А5-2 (#1108): на страницах дерева, имён, «Решений» и главы читатель видит книгу без единой кнопки правки
    await r.goto(`/f/${rdLink}/names`);
    await expect(r.getByRole("heading", { name: "Словарь имён" })).toBeVisible();
    await expect(r.getByRole("heading", { name: "Добавить в словарь" })).toHaveCount(0);
    await expect(r.getByRole("button", { name: /Исправить|Это тот же|Имя верное|Место верное|Слово верное/ })).toHaveCount(0);
    await r.goto(`/f/${rdLink}/tree`);
    await expect(r.getByRole("heading", { name: /Древо семьи/ })).toBeVisible();
    await expect(r.getByRole("heading", { name: "Добавить человека" })).toHaveCount(0);
    await expect(r.getByTestId("record-story")).toHaveCount(0);
    await expect(r.getByRole("link", { name: /Словарь имён/ })).toHaveCount(0);
    await r.goto(`/f/${rdLink}/decisions`);
    await expect(r.getByTestId("decisions-page")).toBeVisible();
    await expect(r.getByRole("button", { name: /Как в рассказе|Как в анкете|Так верно|Оставить|Показывать/ })).toHaveCount(0);
    for (const id of ["word-keep", "word-suggestion", "word-own-save", "decision-as-in"]) await expect(r.getByTestId(id)).toHaveCount(0);
    await r.goto(`/f/${rdLink}`);
    const firstChapter = r.locator('a[href*="/chapter/"]').first();
    if (await firstChapter.count()) {
      await firstChapter.click();
      await expect(r.getByTestId("back-to-toc")).toBeVisible();
      await expect(r.getByRole("link", { name: "Продолжить запись" })).toHaveCount(0);
      await expect(r.getByText("поправить имена и даты")).toHaveCount(0);
    }
    // по ссылке книги (рассказчик) — те же страницы с правкой: контроль, что читатель не видит лишнего именно из-за роли
    // (вошедший читатель по ссылке книги остаётся читателем — роль аккаунта сильнее ссылки, поэтому контроль — в чистом браузере)
    await rdCtx.close();
    const narratorCtx = await browser.newContext();
    const n = await narratorCtx.newPage();
    await n.goto(`/f/${token}/names`);
    await expect(n.getByRole("heading", { name: "Добавить в словарь" })).toBeVisible();
    await narratorCtx.close();
  });

  await test.step("Т10: журнал доступа владельца — приглашение читателя и принятие; владелец снимает читателя", async () => {
    await page.goto(cabinet);
    const rows = page.getByTestId("log-rows");
    await expect(rows).toContainText("отправил приглашение в книгу");
    await expect(rows).toContainText("принял приглашение в книгу");
    await expect(rows).toContainText("читатель");
    expect(await page.content()).not.toContain(reader);
    const row = page.getByTestId("cabinet-members").locator('[data-testid="member"][data-role="viewer"]');
    await expect(row).toHaveCount(1);
    // А5-2 (#1112): владелец меняет роль без снятия и нового приглашения: читатель → соавтор → читатель; запись в журнале
    await freshAction(page, me, () => page.getByTestId("cabinet-members").locator('[data-testid="member"][data-role="viewer"]').getByTestId("member-role").click());
    await expect(page.getByTestId("cabinet-ok")).toContainText("Теперь участник — соавтор");
    await expect(page.getByTestId("cabinet-members").locator('[data-testid="member"][data-role="editor"]')).toHaveCount(1);
    await expect(page.getByTestId("cabinet-members").locator('[data-testid="member"][data-role="viewer"]')).toHaveCount(0);
    await expect(page.getByTestId("invites-list").getByTestId("invite")).toHaveCount(0); // нового приглашения нет
    await freshAction(page, me, () => page.getByTestId("cabinet-members").locator('[data-testid="member"][data-role="editor"]').getByTestId("member-role").click());
    await expect(page.getByTestId("cabinet-ok")).toContainText("Теперь участник — читатель");
    await expect(page.getByTestId("cabinet-members").locator('[data-testid="member"][data-role="viewer"]')).toHaveCount(1);
    await page.goto(cabinet);
    const roleRows = page.getByTestId("log-rows").locator("li", { hasText: "сменил роль участника книги" });
    await expect(roleRows).toHaveCount(2);
    await expect(roleRows.first()).toContainText("→");
    expect(await page.content()).not.toContain(reader);
    await freshAction(page, me, () =>
      page.getByTestId("cabinet-members").locator('[data-testid="member"][data-role="viewer"]').getByTestId("member-remove").click(),
    );
    await expect(page.getByTestId("cabinet-ok")).toContainText("Доступ снят");
    await expect(page.getByTestId("cabinet-members").locator('[data-testid="member"][data-role="viewer"]')).toHaveCount(0);
    // в журнале два «снял доступ»: соавтора (Т9) и читателя
    await expect(page.getByTestId("log-rows").locator("li", { hasText: "снял доступ к книге" })).toHaveCount(2);
    await page.goto(cabinet);
  });

  await test.step("архив книги собран: ZIP по ссылке", async () => {
    await freshAction(page, me, () => page.getByTestId("export-request").click());
    await expect(page.getByTestId("cabinet-ok")).toContainText("Собираем архив");
    const download = page.getByTestId("export-download");
    await expect(async () => {
      // jobs_v2 в e2e включён: задание family.export подталкивает тик само; на всякий случай — толчок очереди (без расписания)
      if (!(await download.isVisible())) {
        await page.request.post("/api/cron/tick?nudge=1", { headers: { authorization: `Bearer ${E2E_ENV.CRON_SECRET}` } }).catch(() => undefined);
        await page.reload();
      }
      await expect(download).toBeVisible({ timeout: 2000 });
    }).toPass({ timeout: 90_000, intervals: [1000, 2000, 3000] });
    const zip = await page.request.get((await download.getAttribute("href"))!);
    expect(zip.ok(), `архив: HTTP ${zip.status()}`).toBe(true);
    expect((await zip.body()).subarray(0, 2).toString("latin1")).toBe("PK");
  });

  await test.step("удаление: ссылка семьи — «Книга удаляется»", async () => {
    const request = page.getByTestId("deletion-request");
    await keyScreen(page, "05-delete", [request]);
    await freshAction(page, me, async () => {
      await page.getByTestId("deletion-confirm").check();
      await page.getByTestId("deletion-request").click();
    });
    await expect(page.getByTestId("cabinet-ok")).toContainText("Удаление запланировано");
    await expect(page.getByTestId("deletion-scheduled")).toBeVisible();

    const guest = await browser.newContext();
    const g = await guest.newPage();
    await g.goto(`/f/${token}`);
    await expect(g.getByRole("heading", { name: "Книга удаляется" })).toBeVisible();
    await expect(g.getByRole("heading", { name: title })).toHaveCount(0);
    await keyScreen(g, "06-deleting");
    await guest.close();
  });

  await test.step("«Отменить удаление» → книга снова открывается по ссылке", async () => {
    const cancel = page.getByTestId("deletion-cancel");
    await expect(cancel).toBeVisible();
    expect((await cancel.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(48);
    await cancel.click();
    await expect(page.getByTestId("cabinet-ok")).toContainText("Удаление отменено");
    await page.goto(`/f/${token}`);
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
  });

  await test.step("«Деньги → Оплаты и возвраты»: заявка видна → «Вернуть и снять права» → «Сказка» снова не оформлена", async () => {
    const staff = await browser.newContext();
    const a = await staff.newPage();
    await adminLogin(a, "/admin"); // как admin.spec: PIN на /admin, потом раздел
    await a.goto("/admin/families?view=money"); // 3А: очередь возвратов — в «Деньгах»
    const req = a.getByTestId("admin-refund-queue").locator(`[data-refund-request="${taleOrder}"]`);
    await expect(req).toContainText(KZT(6_900));
    await expect(req).toContainText("(демо)");
    await req.locator("summary").click(); // 3А: сначала вопрос с суммой
    await expect(req).toContainText(/Вернём семье 6\s900\s₸/);
    await req.getByRole("button", { name: "Да, вернуть деньги" }).click();
    await expect(a.getByText(`Заказ № ${taleOrder}: возврат проведён, права сняты`)).toBeVisible();
    await expect(a.getByTestId("admin-refund-queue").locator(`[data-refund-request="${taleOrder}"]`)).toHaveCount(0);
    await staff.close();

    // права сняты: «Сказка» снова продаётся на экране «Тариф и покупки», в «Дополнениях» её нет
    await page.goto(`/checkout/${token}/plan`);
    await expect(page.locator("#tale").getByRole("button", { name: /^Оформить сказку · 6\s900\s₸$/ })).toBeVisible();
    await page.goto(`/extras/${token}`);
    await expect(page.locator('[data-testid="addition"][data-item="tale2"]')).toHaveCount(0);
    await page.goto("/account");
    await page.getByTestId("account-books").locator("li", { hasText: title }).getByTestId("account-book-settings").click();
    await expect(page.locator(`[data-order="${taleOrder}"]`)).toContainText("деньги возвращены");
  });

  await test.step("S3d печать: «Передано в типографию» → возврат печати и удаление закрыты → «Отправлено семье» → удалить снова можно", async () => {
    const staff = await browser.newContext();
    const a = await staff.newPage();
    await adminLogin(a, "/admin");
    // П6: печать ведёт общая очередь; на прежней странице — адрес и ссылка на заказ печати, своих отметок у заказа там нет
    const inQueue = a.getByTestId("admin-print-queue").locator(`[data-print-order="${printOrder}"]`);
    const open = async () => {
      await a.goto("/admin/centers/print");
      await expect(inQueue.getByText("Передано в типографию")).toHaveCount(0);
      const link = inQueue.getByTestId("print-led");
      expect((await link.boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(48);
      await link.click();
      await expect(a.getByTestId("order-state")).toBeVisible();
    };
    const cabinet = async () => {
      await page.goto("/account");
      await page.getByTestId("account-books").locator("li", { hasText: title }).getByTestId("account-book-settings").click();
      await expect(page).toHaveURL(/\/account\/books\/[0-9a-f-]{36}$/);
      return page.locator(`[data-order="${printOrder}"]`);
    };

    await open();
    const state = await a.getByTestId("order-state").getAttribute("data-status");
    if (state === "new") await stepOrder(a, "accept", "accepted"); // есть партнёр — заказ ушёл ему сам
    else await stepOrder(a, "take", "accepted");
    await stepOrder(a, "file_ok", "file_ok");
    await stepOrder(a, "start_print", "printing");
    let print = await cabinet();
    await expect(print.getByTestId("print-steps")).toHaveAttribute("data-state", "printing");
    await expect(print.getByTestId("refund-locked")).toContainText("уже в типографии");
    await expect(print.getByTestId("refund-open")).toHaveCount(0);
    await expect(page.getByTestId("deletion-in-print")).toContainText("сейчас в типографии");
    await expect(page.getByTestId("deletion-request")).toHaveCount(0);
    await keyScreen(page, "07-in-print");

    // 2А (#1910): адрес — по кнопке и с записью в журнал; «Стереть адрес» — у доставленного, и заказ уходит с этой страницы
    await a.goto("/admin/centers/print");
    await expect(inQueue).not.toContainText(DELIVERY.phone);
    await inQueue.getByTestId("print-address-show").click();
    await expect(inQueue.getByTestId("print-address")).toContainText(DELIVERY.address);
    await open();
    await stepOrder(a, "ready", "ready");
    await stepOrder(a, "send", "sent", { tracking: "KZ000000002" });
    await stepOrder(a, "deliver", "delivered");
    await a.goto("/admin/centers/print");
    await inQueue.locator("summary", { hasText: "Стереть адрес" }).click();
    await inQueue.getByRole("button", { name: "Да, стереть" }).click();
    await expect(a.getByText(`Заказ № ${printOrder}: вручена, адрес доставки стёрт`)).toBeVisible();
    await expect(inQueue).toHaveCount(0);
    await staff.close();
    print = await cabinet();
    await expect(print.getByTestId("print-steps")).toHaveAttribute("data-state", "delivered");
    await expect(print.getByTestId("refund-open")).toHaveCount(0); // печать после типографии не возвращается
    await expect(page.getByTestId("deletion-in-print")).toHaveCount(0);
    await expect(page.getByTestId("deletion-request")).toBeVisible();
  });
});
