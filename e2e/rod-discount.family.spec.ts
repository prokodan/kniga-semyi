// Р6б (docs/v3/ROD.md §11; флаги rod_discount + rod_v1 + payments_v2, в e2e включены все): скидка и зачёт Рода на экранах оплаты.
// Телефон 390 px, без ИИ, оплата — демо, семьи вымышленные, каждая — в своём браузере.
//  1) цена до приглашения, пока ждём, и после «Да, это наши» → заказ ровно на ту сумму, что была на экране;
//  2) заплатили раньше подтверждения → зачёт: сначала «заработает…», книгу собрали → аудиокнига дешевле, один раз.
// На обоих путях экран не говорит, почему скидки нет, и ничего — о другой семье. Снимки — e2e-screens/rod-discount/.
import { expect, test, type Browser, type Page } from "@playwright/test";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { TreeSource } from "@/lib/tree/build";
import { ownBook } from "@/lib/tree/fixtures/two-books";
import { familyIdByToken, skipWelcome } from "./support";
import { enterCode } from "./auth-code";
import { openPrintPay, PRINT_STANDARD, tellStories } from "./print-book";

const VIEW = { width: 390, height: 844 };
test.use({ viewport: VIEW });
// свои адреса x-forwarded-for: лимит «20 кодов на IP в час» общий у всех спеков
const IP = (who: "host" | "guest") => `198.51.100.${(who === "host" ? 81 : 83) + (test.info().project.name === "pixel" ? 1 : 0)}`;
test.beforeEach(async ({ page }) => page.context().setExtraHTTPHeaders({ "x-forwarded-for": IP("host") }));

const FULL = 14_900;
const LESS = 11_920;
const CREDIT = 2_980;
const AUDIO = 6_900;
/** «11 920 ₸» — пробел между тысячами в разметке неразрывный */
const kzt = (n: number) => new RegExp(`(^|[^\\d])${String(n).replace(/(\d)(?=(\d{3})+$)/g, "$1\\s")}\\s₸`);

function db(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  test.skip(!url || !key, "нужна локальная база e2e (supabase start)");
  return createClient(url!, key!, { auth: { persistSession: false } });
}
const must = async (what: string, p: PromiseLike<{ error: { message: string } | null }>) => {
  const { error } = await p;
  if (error) throw new Error(`${what}: ${error.message}`);
};

/** Снимок целиком; без горизонтальной прокрутки, кнопки и ссылки экрана — не ниже 48 px. */
async function shot(page: Page, name: string) {
  await page.waitForTimeout(300);
  await page.screenshot({ path: `e2e-screens/rod-discount/${test.info().project.name}-${name}.jpg`, type: "jpeg", quality: 60, fullPage: true });
  const { scroll, width } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, width: window.innerWidth }));
  expect.soft(scroll, `${name}: горизонтальная прокрутка (${scroll} > ${width})`).toBeLessThanOrEqual(width);
  const small = await page.evaluate(() =>
    [...document.querySelectorAll("main button, main a")]
      .map((b) => ({ t: (b.textContent ?? "").trim().slice(0, 30), r: b.getBoundingClientRect() }))
      .filter(({ r }) => r.width > 0 && r.height > 0 && r.height < 47.5)
      .map(({ t, r }) => `«${t}» ${Math.round(r.height)} px`),
  );
  expect.soft(small, `${name}: кнопки и ссылки ниже 48 px`).toEqual([]);
}

/** Люди готовой вымышленной книги — в базу, со своими id: у телефонов iPhone и Android база одна. */
async function fill(family: string, src: TreeSource): Promise<(name: string) => string> {
  const d = db();
  const own = new Map(src.entities.map((e) => [e.id, crypto.randomUUID() as string]));
  const st = src.storytellers[0]!;
  await must("прежние люди", d.from("family_entities").delete().eq("family_id", family));
  await must(
    "люди",
    d.from("family_entities").insert(
      src.entities.map((e) => ({ id: own.get(e.id), family_id: family, kind: "person", name_ru: e.name_ru, story_ids: [], source: "family", birth_year: e.birth_year, death_year: e.death_year, gender: e.gender })),
    ),
  );
  await must("связи", d.from("family_relations").insert(src.relations.map((r) => ({ family_id: family, from_entity_id: own.get(r.from_entity_id), to_entity_id: own.get(r.to_entity_id), kind: r.kind, source: "family" }))));
  await must("рассказчик на древе", d.from("storytellers").update({ entity_id: own.get(st.entity_id!), birth_year: st.birth_year, gender: st.gender }).eq("family_id", family));
  return (name) => own.get(src.entities.find((e) => e.name_ru === name)!.id)!;
}

/** Форма старта: книга с почтой и код с экрана (адаптер dev). Куда вести дальше, решает /start. */
async function createBook(page: Page, title: string, narrator: string) {
  await page.getByLabel("Имя, как зовут в семье").fill(narrator);
  await page.getByLabel("Как назовём книгу?").fill(title);
  await page.getByRole("checkbox", { name: /знает, что (его|её|его \(её\)) рассказ записывается/ }).check();
  await page.getByTestId("start-email").fill(`rod-${crypto.randomUUID().slice(0, 12)}@e2e.test`);
  await page.getByRole("button", { name: "Создать книгу" }).click();
  await expect(page.getByTestId("start-owner-code")).toBeVisible();
  await expect(page.getByTestId("dev-code")).toBeVisible();
  await enterCode(page, ((await page.getByTestId("dev-code").locator("strong").textContent()) ?? "").trim());
}

interface Book {
  token: string;
  id: string;
}
/** Экран оплаты «Стандарта» */
const checkout = async (page: Page, b: Book) => {
  await page.goto(`/checkout/${b.token}?plan=digital-2`);
  await expect(page.getByTestId("checkout-total")).toBeVisible();
};
async function paid(b: Book): Promise<{ amount_kzt: number; discount_rule: string | null }[]> {
  const { data, error } = await db().from("orders").select("amount_kzt, discount_rule, created_at").eq("family_id", b.id).eq("status", "paid").order("created_at");
  if (error) throw new Error(`заказы: ${error.message}`);
  return (data ?? []).map(({ amount_kzt, discount_rule }) => ({ amount_kzt, discount_rule }));
}
/** «Оплатить» на открытом экране: заказ — ровно на сумму с экрана */
async function pay(page: Page, b: Book, sum: number) {
  await expect(page.getByTestId("checkout-total")).toHaveText(kzt(sum));
  const before = (await paid(b)).length;
  await page.getByTestId("checkout-pay").click();
  await page.waitForURL(/\/f\/[^/?]+\?paid=1/);
  const all = await paid(b);
  expect(all).toHaveLength(before + 1);
  expect(all.at(-1)!.amount_kzt, "списано столько, сколько было на экране").toBe(sum);
}

/** Пригласившая семья: книга бабушки, «Стандарт» оплачен — без этого скидки у приглашённых нет. Возвращает ссылку-приглашение. */
async function hostFamily(page: Page): Promise<{ book: Book; link: string }> {
  const src = ownBook("grandmother");
  await page.goto("/start?country=KZ");
  await createBook(page, "Книга Лоскутовых", src.storytellers[0]!.name);
  await expect(page).toHaveURL(/\/f\/[0-9a-f]+/);
  const token = new URL(page.url()).pathname.split("/").pop()!;
  await skipWelcome(page, token);
  const book = { token, id: await familyIdByToken(token) };
  const person = await fill(book.id, src);
  await checkout(page, book);
  await expect(page.getByTestId("rod-discount")).toHaveCount(0);
  await pay(page, book, FULL);

  await page.goto("/account/rod");
  await page.getByTestId("rod-new").click();
  await page.getByTestId("rod-person").selectOption(person("Лоскутов Фёдор Кузьмич"));
  await page.getByTestId("rod-next").click();
  await page.getByTestId("rod-ok").check();
  await page.getByTestId("rod-get").click();
  await expect(page.getByTestId("rod-step-3")).toBeVisible();
  return { book, link: await page.getByTestId("rod-link").inputValue() };
}

/** Другая семья — другой браузер: ничего общего с первой. Книга создана, запрос ещё не отправлен. */
async function guestFamily(browser: Browser, link: string, title: string, narrator: string): Promise<{ guest: Page; book: Book }> {
  const ctx = await browser.newContext({ viewport: VIEW, locale: "ru-RU", baseURL: test.info().project.use.baseURL, extraHTTPHeaders: { "x-forwarded-for": IP("guest") } });
  const guest = await ctx.newPage();
  await guest.goto(`/start?country=KZ&rod=${link.split("/").pop()}`);
  const made = guest.waitForResponse((r) => r.url().endsWith("/api/families") && r.request().method() === "POST").then((r) => r.json() as Promise<{ token: string; familyId: string }>);
  await createBook(guest, title, narrator);
  const { token, familyId } = await made;
  await expect(guest.getByTestId("rod-request")).toBeVisible();
  return { guest, book: { token, id: familyId } };
}
async function ask(guest: Page, link: string) {
  await guest.goto(link);
  await guest.getByTestId("rod-ok").check();
  await guest.getByTestId("rod-send").click();
  await expect(guest.getByTestId("rod-waiting")).toBeVisible();
}
async function confirm(page: Page) {
  await page.goto("/account/rod");
  await page.getByTestId("rod-yes").click();
  await expect(page.getByTestId("rod-notice")).toHaveAttribute("data-result", "confirmed");
}
/** О пригласившей семье на экране оплаты — ни слова */
async function quiet(page: Page, h: Book) {
  const html = await page.content();
  for (const secret of ["Лоскут", "Кузьмич", h.id, h.token]) expect(html, "данных другой семьи на экране оплаты нет").not.toContain(secret);
}

test("цена до и после «Да, это наши»: на экране и в заказе одна сумма", async ({ page, browser }) => {
  test.setTimeout(240_000);
  const { book: h, link } = await hostFamily(page);
  const { guest, book: b } = await guestFamily(browser, link, "Книга Платона", "Платон");

  await test.step("запрос не отправлен — обычная цена, о скидке ни слова", async () => {
    await checkout(guest, b);
    await expect(guest.getByTestId("checkout-total")).toHaveText(kzt(FULL));
    await expect(guest.getByTestId("rod-discount")).toHaveCount(0);
    await quiet(guest, h);
  });

  await test.step("запрос ждёт — цена та же, рядом честно сказано, что будет", async () => {
    await ask(guest, link);
    await checkout(guest, b);
    const note = guest.getByTestId("rod-discount");
    await expect(note).toHaveAttribute("data-state", "waiting");
    await expect(note).toContainText("Ждёте подтверждения Рода?");
    await expect(note).toContainText("зачётом на сказку, язык или печать");
    await expect(guest.getByTestId("checkout-total")).toHaveText(kzt(FULL));
    await quiet(guest, h);
    await shot(guest, "01-waiting");
  });

  await test.step("подтвердили, пока экран был открыт: старую сумму не берём, показываем новую", async () => {
    await confirm(page);
    await guest.getByTestId("checkout-pay").click();
    await expect(guest.getByTestId("checkout-total")).toHaveText(kzt(LESS));
    await expect(guest.getByTestId("rod-discount")).toHaveAttribute("data-state", "on");
    expect(await paid(b)).toEqual([]);
  });

  await test.step("цена со скидкой — на оплате и в «Тариф и покупки»; платят её же", async () => {
    await guest.goto(`/checkout/${b.token}/plan`);
    await expect(guest.getByTestId("rod-discount")).toHaveAttribute("data-state", "on");
    await expect(guest.locator("main")).toContainText(kzt(LESS));
    await quiet(guest, h);
    await shot(guest, "02-plan-discount");
    await checkout(guest, b);
    await expect(guest.getByTestId("rod-discount")).toContainText("Книга Рода −20 %");
    await quiet(guest, h);
    await shot(guest, "03-discount");
    await pay(guest, b, LESS);
    expect((await paid(b)).at(-1)!.discount_rule).toBe("rod");
  });

  await test.step("скидка была один раз: дальше ни скидки, ни зачёта, ни слов о них", async () => {
    await guest.goto(`/checkout/${b.token}/plan`);
    await expect(guest.getByTestId("shop-row").first()).toBeVisible();
    await expect(guest.getByTestId("rod-discount")).toHaveCount(0);
    await expect(guest.getByTestId("rod-credit")).toHaveCount(0);
  });
  await guest.context().close();
});

test("заплатили раньше подтверждения: разница вернулась зачётом на дополнение — один раз", async ({ page, browser }) => {
  test.setTimeout(240_000);
  const { book: h, link } = await hostFamily(page);
  const { guest, book: b } = await guestFamily(browser, link, "Книга Нины", "Нина");
  await ask(guest, link);
  await checkout(guest, b);
  await pay(guest, b, FULL);
  await confirm(page);

  const row = guest.locator('[data-testid="shop-row"][data-row="audiobook-base-ru"]');
  await test.step("зачёт есть, но книга не собрана: видно, когда заработает; цены обычные", async () => {
    await guest.goto(`/checkout/${b.token}/plan`);
    const note = guest.getByTestId("rod-credit");
    await expect(note).toHaveAttribute("data-state", "pending");
    await expect(note).toContainText(kzt(CREDIT));
    await expect(note).toContainText("Заработает");
    await expect(row).toContainText(kzt(AUDIO));
    await quiet(guest, h);
    await shot(guest, "04-credit-pending");
  });

  await must("книгу собрали", db().from("books").insert({ family_id: b.id, title: "Книга Нины", status: "ready", built_at: new Date().toISOString() }));
  await test.step("книгу собрали: аудиокнига и печать — уже с зачётом", async () => {
    await guest.goto(`/checkout/${b.token}/plan`);
    await expect(guest.getByTestId("rod-credit")).toHaveAttribute("data-state", "active");
    await expect(row).toContainText(kzt(AUDIO - CREDIT));
    await expect(row).toContainText("с зачётом Рода");
    await shot(guest, "05-credit-active");
    await tellStories(b.id); // печать — после макета, а макет собирают из рассказов
    await openPrintPay(guest, b.token);
    await expect(guest.getByTestId("print-line-rod")).toContainText(kzt(CREDIT));
    await expect(guest.getByTestId("print-total")).toHaveText(kzt(PRINT_STANDARD.first - FULL - CREDIT));
    await quiet(guest, h);
    await shot(guest, "06-print-credit");
  });

  await test.step("платим за аудиокнигу: списано столько, сколько на экране", async () => {
    await guest.goto(`/checkout/${b.token}/audiobook?add=base&lang=ru`);
    await expect(guest.getByTestId("rod-credit-line")).toContainText(kzt(CREDIT));
    await expect(guest.getByTestId("audiobook-pay")).toContainText(kzt(AUDIO - CREDIT));
    await quiet(guest, h);
    await shot(guest, "07-audiobook-credit");
    await guest.getByTestId("audiobook-pay").click();
    await expect(guest.getByTestId("audiobook-done")).toBeVisible();
    expect((await paid(b)).map((o) => o.amount_kzt)).toEqual([FULL, AUDIO - CREDIT]);
    expect((await paid(b)).at(-1)!.discount_rule).toBe("rod_credit");
  });

  await test.step("зачёт потрачен: печать — по обычной цене, о зачёте ни слова", async () => {
    await openPrintPay(guest, b.token);
    await expect(guest.getByTestId("print-total")).toHaveText(kzt(PRINT_STANDARD.first - FULL));
    await expect(guest.getByTestId("print-line-rod")).toHaveCount(0);
  });
  await guest.context().close();
});
