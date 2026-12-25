// Ф10: сайт с точным набором «прод + партии 1…N» (поле flags = «партия N», docs/FLAGS_LAUNCH.md): включённое видно, следующие партии — нет,
// флаг одной книге (labs) действует там, где план обещает «да», и ничего не меняет там, где «нет». Партия 5 — ещё и закрытый показ.
import type { Page } from "@playwright/test";
import { FLAG_NAMES } from "@/lib/flags/registry";
import { alwaysOnFlags } from "../../env";
import { db, labs, must, newBook, signedIn, type Family } from "../b31";
import { expect, osmotr } from "../stand";

const NABOR = (process.env.OSM_FLAGS || FLAG_NAMES.join(",")).split(",");
const on = (flag: string) => NABOR.includes(flag);
const slovo = (flag: string) => (on(flag) ? "есть" : "ещё нет");
const statusOf = async (page: Page, path: string) => (await page.goto(path))!.status();
/** Блок на странице есть ровно тогда, когда должен. Ждём страницу целиком: «нет» до загрузки ничего не значит. */
async function seenIff(page: Page, path: string, id: string, want: boolean) {
  await page.goto(path);
  await expect(page.locator("main")).toBeVisible();
  await page.waitForLoadState("networkidle", { timeout: 5_000 }).catch(() => undefined);
  await expect(page.getByTestId(id), `${id}: ${want ? "должен быть" : "не должно быть"}`).toHaveCount(want ? 1 : 0);
}

osmotr("Набор партии: включённое видно, следующее — нет", { role: "семья", places: ["mock"], timeoutMin: 8 }, async ({ page, osm }) => {
  await osm.check("Сайт работает ровно с этим набором", async () => {
    const health = await (await page.request.get("/api/health")).json();
    expect([...health.flags_on].sort()).toEqual([...new Set([...NABOR, ...alwaysOnFlags()])].sort());
    osm.note(`чего не хватает из настроек: ${JSON.stringify(health.launch?.summary ?? null).slice(0, 300)}`);
  });
  await osm.check(`Старт: вопрос о стране первым — ${slovo("country_gate_v1")}`, () => seenIff(page, "/start", "start-country-next", on("country_gate_v1")));
  await osm.check(`Старт: короткая форма — ${slovo("start_short")}`, async () => {
    await page.goto("/start?country=KZ");
    const yes = page.getByTestId("start-country-yes");
    await expect(yes.or(page.locator("form[data-ready]")).first()).toBeVisible();
    if (await yes.isVisible()) await yes.click();
    await expect(page.locator("form[data-ready]")).toHaveCount(1);
    await expect(page.getByTestId("start-more")).toHaveCount(on("start_short") ? 1 : 0);
  });
  await osm.check(`Сайт по-английски — ${slovo("i18n_v1")}`, async () => {
    const html = await (await page.request.get("/", { headers: { "accept-language": "en-US,en;q=0.9" } })).text();
    expect(/<html[^>]*\blang="(\w+)"/.exec(html)?.[1]).toBe(on("i18n_v1") ? "en" : "ru");
  });

  const owner = await signedIn(osm);
  const f = await newBook(osm, owner, { what: "набор" });
  const hub = `/f/${f.token}`;
  const checkout = `/checkout/${f.token}`;
  await osm.check(`Книга: две ссылки, рассказчику и родным — ${slovo("narrator_link")}`, () => seenIff(owner, hub, "share-two", on("narrator_link")), { page: owner });
  await osm.check(`Оформление: три версии книги — ${slovo("book_editions")}`, () => seenIff(owner, checkout, "edition-compare", on("book_editions")), { page: owner });
  await osm.check(`Оформление: промокод — ${slovo("promo_v1")}`, async () => {
    await owner.goto(checkout);
    await expect(owner.getByTestId("checkout-pay")).toBeVisible();
    await expect(owner.getByTestId("promo-open").or(owner.getByTestId("promo-row"))).toHaveCount(on("promo_v1") ? 1 : 0);
  }, { page: owner });
  await osm.check(`Аккаунт: «Мои книги» с полоской — ${slovo("books_nav")}`, async () => {
    await owner.goto("/account");
    await expect(owner.getByTestId("account-books")).toBeVisible();
    await expect(owner.locator('[data-testid="account-books"][data-view="books-nav"]')).toHaveCount(on("books_nav") ? 1 : 0);
  }, { page: owner });
  await osm.check(`Аккаунт: «Заказы» и «Настройки» — ${slovo("account_nav")}; «Как связаны книги» — ${slovo("family_tree")}`, async () => {
    for (const path of ["/account/orders", "/account/settings"]) expect(await statusOf(owner, path), path).toBe(on("account_nav") ? 200 : 404);
    expect(await statusOf(owner, "/account/links")).toBe(on("family_tree") ? 200 : 404);
  }, { page: owner });

  await odnoyKnige(osm, owner, f);
});

/** Столбец «Одной книге» из плана: «да» — включается и выключается поимённо, «нет» — имя у книги ничего не меняет. */
async function odnoyKnige(osm: Parameters<typeof signedIn>[0], owner: Page, f: Family) {
  await osm.check("Одной книге: две ссылки включаются и выключаются поимённо", async () => {
    await labs(f, ["narrator_link"]);
    await seenIff(owner, `/f/${f.token}`, "share-two", true);
    await labs(f, ["!narrator_link"]);
    await seenIff(owner, `/f/${f.token}`, "share-two", false);
  }, { page: owner });
  await osm.check("Одной книге: версии и промокод включаются поимённо", async () => {
    await labs(f, ["book_editions", "promo_v1"]);
    await seenIff(owner, `/checkout/${f.token}`, "edition-compare", true);
    await expect(owner.getByTestId("promo-open").or(owner.getByTestId("promo-row"))).toHaveCount(1);
  }, { page: owner });
  await osm.check("Только всем: «Мои книги» и «Заказы» имя у одной книги не включает", async () => {
    await labs(f, ["books_nav", "account_nav", "family_tree"]);
    await owner.goto("/account");
    await expect(owner.getByTestId("account-books")).toBeVisible();
    await expect(owner.locator('[data-testid="account-books"][data-view="books-nav"]')).toHaveCount(on("books_nav") ? 1 : 0);
    expect(await statusOf(owner, "/account/orders")).toBe(on("account_nav") ? 200 : 404);
    expect(await statusOf(owner, "/account/links")).toBe(on("family_tree") ? 200 : 404);
    await labs(f, []);
  }, { page: owner });
}

const pokaz = async (accounts: string[]) =>
  must(
    "список показа",
    db().from("app_settings").upsert({ key: "closed_show", value: JSON.stringify({ centers: false, rod: false, aknc: false, accounts: accounts.map((id) => ({ id, at: new Date().toISOString(), by: "osmotr" })) }) }),
  );

osmotr("Закрытый показ: центры и Род видит только список", { role: "владелец", places: ["mock"], timeoutMin: 8 }, async ({ page, osm }) => {
  const mine = await signedIn(osm, "svoy");
  const other = await signedIn(osm, "chuzhoy");
  const f = await newBook(osm, mine, { what: "показ" });
  await newBook(osm, other, { what: "чужая" });
  const [me] = await must<{ account_id: string }[]>("аккаунт", db().from("family_members").select("account_id").eq("family_id", f.familyId).eq("role", "owner"));
  const vidno = async (p: Page, centers: boolean, rod: boolean) => {
    expect(await statusOf(p, "/centers/start"), "анкета центра").toBe(centers ? 200 : 404);
    expect(await statusOf(p, "/account/rod"), "страница Рода").toBe(rod ? 200 : 404);
    await seenIff(p, "/account", "account-rod-link", rod);
  };
  await osm.check("Список пуст, как сразу после включения: не видит никто", async () => {
    await vidno(mine, false, false);
    expect(await statusOf(page, "/centers/start"), "без входа").toBe(404);
    await page.goto("/center");
    await expect(page.locator("main")).toBeVisible();
  }, { page: mine });
  await pokaz([me!.account_id]);
  await osm.check(`Свой аккаунт в списке: центры — ${slovo("centers_v1")}, Род — ${slovo("rod_v1")}`, () => vidno(mine, on("centers_v1"), on("rod_v1")), { page: mine });
  await osm.check("Чужой аккаунт и гость по-прежнему не видят", async () => {
    await vidno(other, false, false);
    expect(await statusOf(page, "/centers/start"), "без входа").toBe(404);
  }, { page: other });
  await pokaz([]);
  await osm.check("Быстрый откат: убрали из списка — следующий же экран закрыт", () => vidno(mine, false, false), { page: mine });
});
