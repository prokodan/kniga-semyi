// Р5в (docs/v3/ROD.md §6, §8.1–§8.3, §10.1; флаг rod_v1, в e2e включены все флаги): приглашение в Род. Телефон 390 px, без ИИ,
// семьи вымышленные (из тестов Р1а и Р3а), каждая — в своём браузере.
//  1) три шага → страница ссылки без единого имени (на экране и в коде) → «Продолжить» → своя книга → запрос → у пригласившего
//     название, имя сокращённо и почта маской → «Да, это наши» → Род у обеих семей, о другой семье — только число;
//  2) отозванная, просроченная, использованная и чужая ссылка — один и тот же экран; «Не знаю этих людей»;
//  3) свежий код: без него ни ссылки, ни подтверждения.
// Выключенный флаг — rod-invite.prod.spec.ts. Снимки — e2e-screens/rod-invite/.
import { expect, test, type Browser, type Page } from "@playwright/test";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { TreeSource } from "@/lib/tree/build";
import { brothersFamily } from "@/lib/tree/fixtures/brothers";
import { ownBook } from "@/lib/tree/fixtures/two-books";
import { familyIdByToken, skipWelcome } from "./support";

const VIEW = { width: 390, height: 844 };
test.use({ viewport: VIEW });
// свои адреса x-forwarded-for: лимит «20 кодов на IP в час» общий у всех спеков (сайт за localhost видит один IP)
const IP = (who: "host" | "guest") => `198.51.100.${(who === "host" ? 71 : 73) + (test.info().project.name === "pixel" ? 1 : 0)}`;
test.beforeEach(async ({ page }) => page.context().setExtraHTTPHeaders({ "x-forwarded-for": IP("host") }));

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
  await page.screenshot({ path: `e2e-screens/rod-invite/${test.info().project.name}-${name}.jpg`, type: "jpeg", quality: 60, fullPage: true });
  const { scroll, width } = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, width: window.innerWidth }));
  expect.soft(scroll, `${name}: горизонтальная прокрутка (${scroll} > ${width})`).toBeLessThanOrEqual(width);
  const small = await page.evaluate(() =>
    [...document.querySelectorAll("main button, main a, main select, main label:has(input[type=checkbox])")]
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

const code = async (page: Page) => {
  await expect(page.getByTestId("dev-code")).toBeVisible();
  const c = ((await page.getByTestId("dev-code").locator("strong").textContent()) ?? "").trim();
  await page.getByTestId("auth-code").fill(c);
  await page.getByTestId("auth-verify").click();
};
const newEmail = () => `rod-${crypto.randomUUID().slice(0, 12)}@e2e.test`;

/** Форма старта: книга с почтой и код с экрана (адаптер dev). Куда вести дальше, решает /start. */
async function createBook(page: Page, title: string, narrator: string, email: string) {
  await page.getByLabel("Имя, как зовут в семье").fill(narrator);
  await page.getByLabel("Как назовём книгу?").fill(title);
  await page.getByRole("checkbox", { name: /знает, что (его|её|его \(её\)) рассказ записывается/ }).check();
  await page.getByTestId("start-email").fill(email);
  await page.getByRole("button", { name: "Создать книгу" }).click();
  await expect(page.getByTestId("start-owner-code")).toBeVisible();
  await code(page);
}

interface Host {
  email: string;
  id: string;
  person: (name: string) => string;
}
/** Пригласившая семья: книга бабушки. */
async function hostFamily(page: Page): Promise<Host> {
  const src = ownBook("grandmother");
  const email = newEmail();
  await page.goto("/start?country=KZ");
  await createBook(page, "Книга Лоскутовых", src.storytellers[0]!.name, email);
  await expect(page).toHaveURL(/\/f\/[0-9a-f]+/);
  const token = new URL(page.url()).pathname.split("/").pop()!;
  await skipWelcome(page, token);
  const id = await familyIdByToken(token);
  return { email, id, person: await fill(id, src) };
}

/** Другая семья — другой браузер: ничего общего с первой. */
async function other(browser: Browser): Promise<Page> {
  const ctx = await browser.newContext({ viewport: VIEW, locale: "ru-RU", baseURL: test.info().project.use.baseURL, extraHTTPHeaders: { "x-forwarded-for": IP("guest") } });
  return ctx.newPage();
}

/** Три шага приглашения. Возвращает адрес ссылки. */
async function invite(page: Page, h: Host, o: { shots?: boolean } = {}): Promise<string> {
  await page.goto("/account/rod");
  await page.getByTestId("rod-new").click();
  await expect(page.getByTestId("rod-step-1")).toBeVisible();
  await page.getByTestId("rod-person").selectOption(h.person("Лоскутов Фёдор Кузьмич"));
  if (o.shots) await shot(page, "02-step-1");
  await page.getByTestId("rod-next").click();
  await expect(page.getByTestId("rod-step-2")).toBeVisible();
  await expect(page.getByTestId("rod-warning")).toBeVisible();
  if (o.shots) {
    // без «Понимаю» дальше не пускает
    await page.getByTestId("rod-get").click();
    await expect(page.getByTestId("rod-step-2")).toBeVisible();
    await shot(page, "03-step-2");
  }
  await page.getByTestId("rod-ok").check();
  await page.getByTestId("rod-get").click();
  await expect(page.getByTestId("rod-step-3")).toBeVisible();
  if (o.shots) await shot(page, "04-step-3");
  expect(page.url(), "токена ссылки в адресе кабинета нет").not.toMatch(/[0-9a-f]{64}/);
  return page.getByTestId("rod-link").inputValue();
}

/** Ни на экране, ни в коде страницы: имена людей, название книги, почта и id пригласившей семьи */
async function clean(page: Page, h: Host) {
  const sent = await page.content();
  for (const secret of ["Лоскут", "Кузьмич", "Аграфена", h.email, h.id]) expect(sent, "данных пригласившей семьи на странице нет").not.toContain(secret);
}

test("пригласить → страница ссылки без имён → своя книга → запрос → «Да, это наши»", async ({ page, browser }) => {
  test.setTimeout(240_000);
  const h = await hostFamily(page);
  await page.goto("/account");
  await page.getByTestId("account-rod-link").click();
  await expect(page).toHaveURL(/\/account\/rod$/);
  await shot(page, "01-rod");
  const link = await invite(page, h, { shots: true });

  const guest = await other(browser);
  await test.step("ссылка без входа: ни имён, ни чья она", async () => {
    const res = await guest.goto(link);
    expect(res!.headers()["x-robots-tag"]).toContain("noindex");
    expect(res!.headers()["referrer-policy"]).toBe("same-origin");
    await expect(guest.getByTestId("rod-guest")).toBeVisible();
    await clean(guest, h);
    await shot(guest, "05-link");
  });

  await test.step("«Продолжить» → старт книги → сразу к запросу", async () => {
    await guest.getByTestId("rod-continue").click();
    await expect(guest).toHaveURL(/\/start\?/);
    // страна выбирается на шаге 0 — ссылка-приглашение переживает и его
    const url = new URL(guest.url());
    if (!url.searchParams.get("country")) {
      url.searchParams.set("country", "KZ");
      await guest.goto(url.toString());
    }
    await createBook(guest, "Книга Платона", "Платон", newEmail());
    await expect(guest).toHaveURL(/\/rod\/[0-9a-f]{64}$/);
    await expect(guest.getByTestId("rod-request")).toBeVisible();
    await expect(guest.getByTestId("rod-sees")).toContainText("Книга Платона");
    await clean(guest, h);
    await shot(guest, "06-request");
    await guest.getByTestId("rod-ok").check();
    await guest.getByTestId("rod-send").click();
    await expect(guest.getByTestId("rod-notice")).toHaveAttribute("data-result", "sent");
    await expect(guest.getByTestId("rod-waiting")).toBeVisible();
    await clean(guest, h);
    await shot(guest, "07-waiting");
  });

  const guestBook = (await guest.getByTestId("rod-book").getAttribute("data-family"))!;
  await fill(guestBook, brothersFamily("brother", "family"));

  await test.step("у пригласившего — карточка без людей древа → «Да, это наши»", async () => {
    await page.goto("/account/rod");
    const ask = page.getByTestId("rod-ask");
    await expect(ask).toContainText("Книга Платона");
    await expect(ask).toContainText(/r•+@e•+\.test/); // почта маской, домен тоже
    for (const name of brothersFamily("brother", "family").entities.map((e) => e.name_ru)) expect(await page.content()).not.toContain(name);
    await expect(page.getByTestId("rod-families")).toHaveCount(0);
    await shot(page, "08-ask");
    await page.getByTestId("rod-yes").click();
    await expect(page.getByTestId("rod-notice")).toHaveAttribute("data-result", "confirmed");
    await expect(page.getByTestId("rod-families")).toHaveAttribute("data-count", "2");
    await expect(page.getByTestId("rod-ask")).toHaveCount(0);
    await shot(page, "09-confirmed");
  });

  await test.step("у вступившей семьи Род есть, чужих имён нет; ссылка использована", async () => {
    await guest.goto("/account/rod");
    await expect(guest.getByTestId("rod-families")).toHaveAttribute("data-count", "2");
    await clean(guest, h);
    await guest.goto(link);
    await expect(guest.getByTestId("rod-gone")).toBeVisible();
    await clean(guest, h);
  });
  await guest.context().close();
});

test("отозванная, просроченная и чужая ссылка — один экран; «Не знаю этих людей»", async ({ page, browser }) => {
  test.setTimeout(240_000);
  const h = await hostFamily(page);
  const revoked = await invite(page, h);
  await page.getByTestId("rod-revoke").click();
  await expect(page.getByTestId("rod-notice")).toHaveAttribute("data-result", "revoked");
  await expect(page.getByTestId("rod-invite")).toHaveCount(0);

  const old = await invite(page, h);
  await must("срок вышел", db().from("rod_invites").update({ expires_at: new Date(Date.now() - 60_000).toISOString() }).eq("family_id", h.id));
  await page.goto("/account/rod");
  await expect(page.getByTestId("rod-book")).toBeVisible();
  await expect(page.getByTestId("rod-invite")).toHaveCount(0);

  const guest = await other(browser);
  const alien = new URL(`/rod/${"f".repeat(64)}`, revoked).toString();
  const texts: string[] = [];
  for (const link of [revoked, old, alien]) {
    await guest.goto(link);
    await expect(guest.getByTestId("rod-gone")).toBeVisible();
    await clean(guest, h);
    texts.push((await guest.locator("main").innerText()).trim());
  }
  expect(new Set(texts).size, "экраны неотличимы").toBe(1);
  await shot(guest, "10-gone");

  await test.step("запрос пришёл, но люди незнакомы", async () => {
    const link = await invite(page, h);
    await guest.goto(`/start?country=KZ&rod=${link.split("/").pop()}`);
    await createBook(guest, "Книга Незнакомцев", "Нина", newEmail());
    await expect(guest.getByTestId("rod-request")).toBeVisible();
    await guest.getByTestId("rod-ok").check();
    await guest.getByTestId("rod-send").click();
    await expect(guest.getByTestId("rod-waiting")).toBeVisible();
    await page.goto("/account/rod");
    await page.getByTestId("rod-no").click();
    await expect(page.getByTestId("rod-notice")).toHaveAttribute("data-result", "declined");
    await expect(page.getByTestId("rod-ask")).toHaveCount(0);
    await guest.goto("/account/rod");
    await expect(guest.getByTestId("rod-book")).toBeVisible();
    await expect(guest.getByTestId("rod-waiting")).toHaveCount(0);
    await expect(guest.getByTestId("rod-families")).toHaveCount(0);
  });
  await guest.context().close();
});

test("код старше 10 минут: ни ссылки, ни «Да, это наши» без нового кода", async ({ page }) => {
  test.setTimeout(120_000);
  const h = await hostFamily(page);
  const { data } = await db().from("family_members").select("account_id").eq("family_id", h.id).eq("role", "owner").single();
  const stale = () => must("код устарел", db().from("auth_sessions").update({ reauth_at: new Date(Date.now() - 11 * 60_000).toISOString() }).eq("account_id", data!.account_id));
  await stale();
  await page.goto(`/account/rod/invite?book=${h.id}&person=${h.person("Лоскутов Фёдор Кузьмич")}&step=2`);
  await expect(page.getByTestId("rod-reauth")).toBeVisible();
  await expect(page.getByTestId("rod-get")).toHaveCount(0);
  await shot(page, "11-reauth");
  // код устарел, пока читали предупреждение: действие тоже не пройдёт
  await must("код свежий", db().from("auth_sessions").update({ reauth_at: new Date().toISOString() }).eq("account_id", data!.account_id));
  await page.reload();
  await page.getByTestId("rod-ok").check();
  await stale();
  await page.getByTestId("rod-get").click();
  await expect(page.getByTestId("rod-reauth")).toBeVisible();
  await page.goto("/account/rod");
  await expect(page.getByTestId("rod-invite")).toHaveCount(0);
});
