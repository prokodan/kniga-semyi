// Д1б: опись кнопок и ссылок — «ни одна кнопка и ссылка не пропадает» (docs/design/v3/README.md §0, правило 2).
// Для каждого экрана на ширинах 390 и 1280 собирается набор действий; всё из эталона e2e/ui-inventory.baseline.json
// должно остаться на месте. Новые действия можно, пропавшие — красный тест «пропало: …».
//
// design_v3: переключается как все флаги — через FLAGS_ON (lib/flags). Обычный e2e включает все флаги реестра, значит
// после регистрации design_v3 проверка сама идёт с новым дизайном. Эталон снимается без него (e2e/env.ts).
// Обновить эталон (только руками, причину — в PR): npm run ui:inventory:update
//
// Д3c: добавлены экраны после оплаты (checkout-done, extras-paid, checkout-paid).
// Д4d: добавлена админка (admin-login и после входа по PIN — admin, admin-families, admin-staff, admin-mail-preview). На
// страницах с данными берём только каркас (scope) — без строк семей и сотрудников и без ссылок фикстуры (в них токены).
// Д4d (#1228): при design_v3 кнопка шапки сайта с 821 px — «Начать» вместо «Создать книгу», адрес тот же (RENAMED_V3).
// Д8b: блок «Рецепт семьи» — приглашение (recipe-start) и первый вопрос (recipe-question), флаг family_recipe_v2.
// Д4a: киоск дальше согласия (вопрос с записью, «Спасибо», новый старейшина, архив полками и списком, читалка, «▶ Показ»,
// «Показ 2.0») и кабинет центра после входа (семьи, архив, волонтёры) — пробел Д1б. Списки — по data-testid (имена людей не пишем).
// Приватность №1: в эталоне нет токенов, id, названий книг, имён и текстов — см. normalizeHref / collect.
// Семья здесь своя и вымышленная: общую демо-семью меняют другие спеки, эталон от них зависеть не должен.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, test, type Browser, type BrowserContext, type Page } from "@playwright/test";
import { adminLogin, audioFile, centerLogin, E2E_ENV, firstStoryLink, reloadUntil, SAVED_ANY, SAVED_WAIT, skipWelcome } from "./support";
import { AUDIT, auditScreen, writeAuditReport } from "./ui-audit";
import { enterCode } from "./auth-code";

const BASELINE = "e2e/ui-inventory.baseline.json";
const UPDATE = process.env.UI_INVENTORY_UPDATE === "1";
const WIDTHS = [390, 1280] as const;

type Inventory = Record<string, string[]>;

/** Переименования по решению (только при design_v3): действие эталона → чем оно стало на этом экране. */
const HEADER_START = { "link «Создать книгу» → /start": "link «Начать» → /start" };
const RENAMED_V3: Record<string, Record<string, string>> = {
  "home@1280": HEADER_START,
  "pricing@1280": HEADER_START,
  "centers@1280": HEADER_START,
};

/**
 * Переезды по решению: действие ушло на другой экран, на старом месте — дверь туда. Действует, только если дверь есть
 * (флаг включён). А-шапка (#1663, флаг account_nav, решение Данила 20.12): «Напоминания» — из /account в «Настройки».
 */
const SETTINGS_DOOR = { "testid:account-reminders-toggle": "testid:account-settings-link" };
/** 2А (#1918): у книги с версиями (флаг book_editions) тариф показан один раз — карточкой версии, без второй такой же строки. */
const EDITION_CARDS = {
  "testid:shop-cta[digital-1]": "testid:edition-choose-short",
  "testid:shop-cta[digital-2]": "testid:edition-choose-standard",
  "testid:shop-cta[digital-3]": "testid:edition-choose-full",
};
/** П1 (#2064, флаг narrator_link): одна ссылка стала двумя — «Отправить рассказчику» (сразу вопросы) и «Отправить родным» (книга). */
const SHARE_TWO = { "button «Отправить семье»": "button «Отправить родным»" };
/** П1 (#2064, флаг pay_one_screen): версии — прямо на оплате; «Тариф и покупки» — ссылкой на языки, аудиокнигу и сказку. */
const PAY_ONE = { "link «← Тариф и покупки» → /checkout/:token/plan": "testid:checkout-extras" };
/** П4 (#2164, флаг print_partners_v1): печать покупают на экране «Печатная книга», в «Тариф и покупки» — одна дверь туда. */
const PRINT_BOOK = { "testid:shop-cta[print-1]": "testid:print-entry", "testid:shop-cta[print-2]": "testid:print-entry" };
const MOVED: Record<string, Record<string, string>> = {
  "checkout@390": PAY_ONE,
  "checkout@1280": PAY_ONE,
  "book-owner@390": SHARE_TWO,
  "book-owner@1280": SHARE_TWO,
  "checkout-plan@390": { ...EDITION_CARDS, ...PRINT_BOOK },
  "checkout-plan@1280": { ...EDITION_CARDS, ...PRINT_BOOK },
  "account@390": SETTINGS_DOOR,
  "account@1280": SETTINGS_DOOR,
};

const run = Date.now().toString(36);
const BOOK = `Книга семьи UI ${run}`;
const TELLER = "Бабушка Опись";

/**
 * Действия видимой части страницы. Ключ — data-testid (для повторов в списках — с data-row / data-item), иначе
 * «роль «доступное имя» → адрес». У ссылок на содержимое (главы, книги, сессии) имя не берём: это тексты и имена людей.
 */
async function collect(page: Page, scope?: string): Promise<string[]> {
  return page.evaluate(
    ({ secrets, scope }) => {
      const normalizeHref = (raw: string): string => {
        if (/^(mailto|tel):/i.test(raw)) return `${raw.split(":")[0]}:…`;
        if (raw.startsWith("blob:") || raw.startsWith("data:")) return `${raw.split(":")[0]}:…`;
        const u = new URL(raw, location.href);
        const clean = (s: string) =>
          s
            .replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, ":id")
            .replace(/[0-9a-f]{32,}/gi, ":token")
            .replace(/\/\d+(?=\/|$)/g, "/:n");
        // значения параметров: короткие служебные (plan=digital-2, view=archive) оставляем, остальное — «…»
        const query = [...u.searchParams.entries()]
          .map(([k, v]) => {
            const value = clean(v);
            // s — подпись страницы голоса: не пишем никогда
            const safe = k !== "s" && (/^([a-z0-9_-]{0,20}|:token|:id)$/.test(value) || value.startsWith("/"));
            return `${k}=${safe ? value : "…"}`;
          })
          .sort()
          .join("&");
        const host = u.origin === location.origin ? "" : u.origin;
        return `${host}${clean(u.pathname)}${query ? `?${query}` : ""}${u.hash}`;
      };

      const text = (node: Node): string => {
        if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? "";
        if (!(node instanceof Element)) return "";
        if (node.getAttribute("aria-hidden") === "true") return "";
        if (node instanceof HTMLImageElement) return ` ${node.alt} `;
        return ` ${[...node.childNodes].map(text).join("")} `;
      };

      const name = (el: Element): string => {
        const labelledBy = el.getAttribute("aria-labelledby");
        const raw =
          el.getAttribute("aria-label") ||
          (labelledBy
            ? labelledBy
                .split(/\s+/)
                .map((id) => document.getElementById(id)?.textContent ?? "")
                .join(" ")
            : "") ||
          (el instanceof HTMLInputElement ? el.value : text(el)) ||
          el.getAttribute("title") ||
          "";
        let out = raw.replace(/\s+/g, " ").trim();
        for (const [value, label] of secrets) out = out.split(value).join(label);
        return out
          .replace(/\S*@\S+/g, "‹почта›")
          .replace(/\d+(?:[\s ]\d{3})*/g, "N")
          .slice(0, 80);
      };

      // свёрнутые блоки (чек, возврат) раскрываем — действия внутри тоже в описи
      for (const d of document.querySelectorAll("details")) d.open = true;

      const keys = new Set<string>();
      for (const el of document.querySelectorAll("button, a[href], input[type=submit], [role=button], [role=link]")) {
        if (el.closest("nextjs-portal")) continue;
        if (scope && !el.closest(scope)) continue;
        if (!el.checkVisibility({ visibilityProperty: true })) continue;
        const testid = el.getAttribute("data-testid");
        if (testid) {
          const row = el.closest("[data-row], [data-item]");
          const sub = row?.getAttribute("data-row") ?? row?.getAttribute("data-item");
          keys.add(`testid:${testid}${sub ? `[${sub}]` : ""}`);
          continue;
        }
        const href = el.getAttribute("href");
        const role = el.getAttribute("role") ?? (el.tagName === "A" ? "link" : "button");
        const to = href === null ? "" : normalizeHref(href);
        const content = /^\/(chapter|book|listen|draft)\/|^\/kiosk\/session\/|^\/center\/tree\/|\/chapter\/[a-z]+$/.test(to);
        keys.add(`${role}${content ? "" : ` «${name(el)}»`}${href === null ? "" : ` → ${to}`}`);
      }
      return [...keys].sort();
    },
    {
      scope,
      secrets: [
        [BOOK, "‹книга›"],
        [TELLER, "‹рассказчик›"],
      ] as [string, string][],
    },
  );
}

/** Набор действий, когда экран «успокоился»: два одинаковых снимка подряд (клиентские кнопки появляются после гидрации). */
async function stableCollect(page: Page, scope?: string): Promise<string[]> {
  await page.waitForLoadState("load");
  let previous = "";
  let current: string[] = [];
  await expect(async () => {
    current = await collect(page, scope);
    const next = JSON.stringify(current);
    const same = next === previous;
    previous = next;
    expect(same, "экран ещё меняется").toBe(true);
  }).toPass({ timeout: 30_000, intervals: [700] });
  return current;
}

async function snapshot(inventory: Inventory, page: Page, screen: string, scope?: string) {
  // Д5b: при UI_AUDIT — сначала снимок и замеры вёрстки на 390 / 768 / 1440 (e2e/ui-audit.ts; до описи: она раскрывает
  // все <details>, и меню и вопросы попали бы на снимок открытыми); без него — ничего
  await auditScreen(page, screen);
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 900 });
    const actions = await stableCollect(page, scope);
    expect(actions.length, `${screen}@${width}: на экране нет ни одного действия — он не открылся?`).toBeGreaterThan(0);
    inventory[`${screen}@${width}`] = actions;
  }
}

/** Свой x-forwarded-for — лимит «кодов на IP в час» входа по почте общий у всех спеков. */
const context = (browser: Browser, ip: number): Promise<BrowserContext> =>
  browser.newContext({ extraHTTPHeaders: { "x-forwarded-for": `198.51.100.${ip}` } });

async function enterDevCode(page: Page) {
  const hint = page.getByTestId("dev-code");
  await expect(hint).toBeVisible();
  await enterCode(page, ((await hint.locator("strong").textContent()) ?? "").trim());
}

test("опись действий: ни одна кнопка и ссылка не пропала", async ({ browser }) => {
  test.setTimeout((AUDIT ? 25 : 9) * 60_000);
  const actual: Inventory = {};
  const owner = await context(browser, 51);
  const guest = await context(browser, 52);
  const page = await owner.newPage();
  const anon = await guest.newPage();

  await test.step("публичные экраны", async () => {
    for (const [screen, path] of [
      ["home", "/"],
      ["pricing", "/pricing"],
      ["centers", "/centers"],
      ["start", "/start?country=KZ"],
      // С1 (country_gate_v1): вопрос о стране до имён и экран «пока не открылись»
      ["start-country", "/start"],
      ["start-closed", "/start?country=RU"],
      ["login", "/login"],
    ] as const) {
      await anon.goto(path);
      await snapshot(actual, anon, screen);
    }
  });

  // включён ли design_v3 на этом сайте — по самой странице (RENAMED_V3 действует только с ним)
  await anon.goto("/");
  const design = (await anon.locator("html").getAttribute("data-design")) === "v3";

  let token = "";
  await test.step("своя книга с владельцем", async () => {
    await page.goto("/start?country=KZ");
    await page.getByLabel("Имя, как зовут в семье").fill(TELLER);
    await page.getByLabel("Как назовём книгу?").fill(BOOK);
    await page.getByRole("checkbox", { name: /знает, что (его|её|его \(её\)) рассказ записывается/ }).check();
    await page.getByTestId("start-email").fill(`ui-owner-${run}@e2e.test`);
    await page.getByRole("button", { name: "Создать книгу" }).click();
    await expect(page.getByTestId("start-owner-code")).toBeVisible();
    await enterDevCode(page);
    await expect(page).toHaveURL(/\/f\/[0-9a-f]+\?new=1/);
    token = new URL(page.url()).pathname.split("/").pop()!;
  });

  await test.step("рассказчик: приветствие и запись", async () => {
    await anon.goto(`/record/${token}`);
    await expect(anon.getByTestId("welcome-go")).toBeVisible();
    await snapshot(actual, anon, "record-welcome");
    await skipWelcome(anon, token);
    await anon.reload();
    await expect(anon.getByTestId("record-start")).toBeVisible();
    await snapshot(actual, anon, "record");
    await anon.locator('input[type="file"]').setInputFiles(audioFile("opis.wav", 8));
    await expect(anon.getByTestId("record-send")).toBeVisible();
    await snapshot(actual, anon, "record-review");
    await anon.getByTestId("record-send").click();
    await expect(anon.getByText(SAVED_ANY)).toBeVisible(SAVED_WAIT);
  });

  // Д8b (флаг family_recipe_v2): блок «Рецепт семьи» — приглашение и первый вопрос (флаг выключен — экрана нет, пропускаем)
  await test.step("рассказчик: рецепт семьи", async () => {
    const res = await anon.goto(`/record/${token}/recipe`);
    if (res?.status() === 404) return;
    await expect(anon.getByTestId("recipe-begin")).toBeVisible({ timeout: 30_000 });
    await snapshot(actual, anon, "recipe-start");
    await anon.getByTestId("recipe-begin").click();
    await expect(anon.getByTestId("recipe-question")).toBeVisible({ timeout: 30_000 });
    await snapshot(actual, anon, "recipe-question");
  });

  await test.step("владелец: книга, раздел, глава, голос", async () => {
    await page.goto(`/f/${token}/chapter/roots`);
    const story = firstStoryLink(page);
    await reloadUntil(page, () => expect(story).toContainText("читать →", { timeout: 2000 }));
    await snapshot(actual, page, "section");
    await page.goto(`/f/${token}`);
    await expect(page.getByTestId("book-hub")).toBeVisible();
    await snapshot(actual, page, "book-owner");
    await page.goto(`/f/${token}/chapter/roots`);
    await firstStoryLink(page).click();
    await expect(page).toHaveURL(/\/chapter\/[0-9a-f-]{36}/);
    const listen = page.getByRole("link", { name: "Открыть страницу голоса" });
    await expect(listen).toBeVisible();
    await snapshot(actual, page, "chapter");
    await anon.goto((await listen.getAttribute("href"))!);
    await expect(anon.locator("audio")).toHaveCount(1);
    await snapshot(actual, anon, "listen");
  });

  await test.step("оплата и дополнения", async () => {
    for (const [screen, path] of [
      ["checkout", `/checkout/${token}`],
      ["checkout-plan", `/checkout/${token}/plan`],
      ["extras", `/extras/${token}`],
    ] as const) {
      await page.goto(path);
      await snapshot(actual, page, screen);
    }
  });

  let cabinet = "";
  await test.step("кабинет владельца", async () => {
    await page.goto("/account");
    await expect(page.getByTestId("account-books")).toBeVisible();
    await snapshot(actual, page, "account");
    await page.getByTestId("account-book-settings").click();
    await expect(page.getByTestId("book-cabinet")).toBeVisible();
    cabinet = page.url().split(/[?#]/)[0]!;
    await snapshot(actual, page, "account-book");
  });

  await test.step("читатель: приглашение → личная ссылка → книга", async () => {
    const email = `ui-reader-${run}@e2e.test`;
    await page.getByTestId("invite-role-viewer").check();
    await page.getByTestId("invite-email").fill(email);
    await page.getByTestId("invite-send").click();
    await expect(page.getByTestId("invite-ok")).toBeVisible();
    const code = ((await page.getByTestId("dev-invite-code").locator("strong").textContent()) ?? "").trim();
    await page.goto(cabinet);
    await snapshot(actual, page, "account-book-invited");

    const readerContext = await context(browser, 53);
    const reader = await readerContext.newPage();
    await reader.goto("/account/invite");
    await reader.getByTestId("auth-email").fill(email);
    await reader.getByTestId("auth-send").click();
    await enterDevCode(reader);
    await reader.getByTestId("invite-code").fill(code);
    await reader.getByTestId("invite-accept").click();
    await expect(reader).toHaveURL(/\/account\?joined=viewer$/);
    await reader.getByTestId("account-book-open").click();
    await expect(reader).toHaveURL(/\/f\/[0-9a-f]{64}$/);
    await expect(reader.getByTestId("book-hub")).toBeVisible();
    // #1206: у читателя нет плиток «Пригласить родных» (вела на #invite, которого у него нет) и покупок (нет права pay)
    await expect(reader.getByTestId("tile-invite")).toHaveCount(0);
    await expect(reader.getByTestId("tile-extras")).toHaveCount(0);
    await expect(reader.getByTestId("tile-book")).toBeVisible();
    await snapshot(actual, reader, "book-reader");
    await readerContext.close();
  });

  await test.step("киоск: вход, свой старейшина, очередь дня", async () => {
    await anon.goto("/kiosk");
    await expect(anon.getByLabel("PIN волонтёра")).toBeVisible();
    await snapshot(actual, anon, "kiosk-pin");
    await anon.getByLabel("PIN волонтёра").fill(E2E_ENV.KIOSK_PIN);
    await anon.getByRole("button", { name: "Войти" }).click();
    await expect(anon.getByRole("heading", { name: "Очередь дня" })).toBeVisible();
    // свой старейшина за сегодня: без него в очереди пусто или чужие записи — эталон зависел бы от соседних спеков
    await anon.goto("/kiosk/new?country=KZ");
    await anon.getByLabel("Как зовут старейшину").fill(`${TELLER} ${run}`);
    await anon.getByLabel("Год рождения").fill("1938");
    await anon.getByLabel("Где родились").fill("Ташкент");
    const newVolunteer = anon.getByRole("button", { name: "+ Я новый волонтёр" });
    if (await newVolunteer.isVisible()) await newVolunteer.click();
    await anon.getByPlaceholder("Ваше имя").fill("Волонтёр Опись");
    await anon.getByRole("button", { name: "Дальше — согласие и запись" }).click();
    await anon.waitForURL(/\/kiosk\/session\//);
    await expect(anon.getByTestId("kiosk-consent-next")).toBeVisible();
    await snapshot(actual, anon, "kiosk-consent");
    // Д4a: дальше согласия — вопрос (запись не начинаем: кнопки те же) и «Спасибо»
    await anon.getByRole("checkbox", { name: /знает, что (его|её|его \(её\)) рассказ записывается/ }).check();
    await anon.getByTestId("kiosk-consent-next").click();
    await expect(anon.getByTestId("record-start")).toBeVisible({ timeout: 30_000 });
    await snapshot(actual, anon, "kiosk-record");
    await anon.getByTestId("kiosk-finish").click();
    await expect(anon.getByTestId("kiosk-next-elder")).toBeVisible();
    await snapshot(actual, anon, "kiosk-finished");
    // волонтёр «Опись» уже есть — форма в виде «выбрать из списка»
    await anon.goto("/kiosk/new?country=KZ");
    await expect(anon.getByRole("heading", { name: "Новый старейшина" })).toBeVisible();
    await snapshot(actual, anon, "kiosk-new");
    await anon.goto("/kiosk/new"); // С1
    await expect(anon.getByTestId("kiosk-country-step")).toBeVisible();
    await snapshot(actual, anon, "kiosk-country");
    await anon.goto("/kiosk/new?country=RU");
    await expect(anon.getByTestId("kiosk-country-closed")).toBeVisible();
    await snapshot(actual, anon, "kiosk-closed");
    await anon.goto("/kiosk/queue");
    await expect(anon.locator('a[href^="/kiosk/session/"]').first()).toBeVisible();
    await snapshot(actual, anon, "kiosk");
  });

  // Д4a: архив киоска (полки, список, читалка) и оба показа. Книги — демо фикстуры (setup), без имён в описи.
  await test.step("киоск: архив, читалка, показы", async () => {
    await anon.goto("/kiosk/archive");
    await expect(anon.getByRole("heading", { name: "Архив", exact: true })).toBeVisible();
    await expect(anon.locator("[data-archive2]")).toHaveAttribute("data-ready", "1");
    await snapshot(actual, anon, "kiosk-archive");
    for (const width of WIDTHS) {
      await anon.setViewportSize({ width, height: 900 });
      await anon.goto("/kiosk/archive?tempo=0.1");
      await anon.getByTestId("kiosk-shelf-book").first().click();
      await expect(anon.locator("[data-reader]")).toHaveAttribute("data-phase", "read", { timeout: 15_000 });
      actual[`kiosk-archive-book@${width}`] = await stableCollect(anon);
    }
    await auditScreen(anon, "kiosk-archive-book"); // читалка открыта — снимки при смене ширины
    await anon.goto("/kiosk/archive?classic=1");
    await expect(anon.getByRole("heading", { name: "Архив", exact: true })).toBeVisible();
    await snapshot(actual, anon, "kiosk-archive-list");
    await anon.goto("/kiosk/archive/show");
    await expect(anon.getByText(/^1 из \d+$/)).toBeVisible();
    await snapshot(actual, anon, "kiosk-show");
    // «Показ 2.0» листает сам: опись — когда книга раскрыта (кнопки «‹» «›» есть только при чтении)
    for (const width of WIDTHS) {
      await anon.setViewportSize({ width, height: 900 });
      await anon.goto("/kiosk/archive/show2");
      await expect(anon.locator("[data-show2]")).toHaveAttribute("data-phase", "read", { timeout: 60_000 });
      actual[`kiosk-show2@${width}`] = await stableCollect(anon);
    }
    await auditScreen(anon, "kiosk-show2"); // книга раскрыта — снимки при смене ширины
  });

  await test.step("кабинет центра: вход и главная", async () => {
    await anon.goto("/center/aknc"); // А2: форма общего кода АКНЦ; флаг centers_v1 выключен — адрес ведёт на /center
    await expect(anon.getByLabel("PIN центра")).toBeVisible();
    await snapshot(actual, anon, "center-pin");
    await centerLogin(anon);
    await snapshot(actual, anon, "center");
    // Д4a: кабинет после входа (пробел Д1б)
    for (const [screen, path] of [
      ["center-families", "/center/families"],
      ["center-families-archive", "/center/families?view=archive"],
      ["center-archive", "/center/archive"],
      ["center-volunteers", "/center/volunteers"],
    ] as const) {
      await anon.goto(path);
      await snapshot(actual, anon, screen);
    }
  });

  // Д3c: экраны после оплаты (пробел Д1б). Последним шагом — оплата меняет книгу, а экраны выше снимаются без неё.
  await test.step("после оплаты (демо): из записи, «Дополнения», снова выбор книги", async () => {
    await page.goto(`/checkout/${token}?from=record`);
    await page.getByTestId("checkout-pay").click();
    await expect(page.getByRole("heading", { name: "Спасибо! Книга заказана (демо) ✓" })).toBeVisible();
    await snapshot(actual, page, "checkout-done");
    await page.goto(`/extras/${token}?paid=1`);
    await expect(page.getByRole("heading", { name: "Спасибо! Книга заказана" })).toBeVisible();
    await snapshot(actual, page, "extras-paid");
    await page.goto(`/checkout/${token}`);
    await expect(page.getByText(/Оплачено \(демо\) ✓/)).toBeVisible();
    await snapshot(actual, page, "checkout-paid");
  });

  // Д4d: админка — вход и главные страницы. PIN — запасной вход сотрудника: видит всё меню и не заводит строк в staff
  // (соседним спекам это не мешает). Разметка админки с design_v3 и без него одна — меняются только токены.
  await test.step("админка: вход по PIN, «Сегодня», семьи, сотрудники, письма", async () => {
    // свой браузер: у anon уже есть вход киоска и центра
    const adminContext = await context(browser, 54);
    const admin = await adminContext.newPage();
    await admin.goto("/admin");
    await expect(admin.getByLabel("PIN администратора")).toBeVisible();
    await snapshot(actual, admin, "admin-login");
    await adminLogin(admin, "/admin");
    await expect(admin.getByTestId("admin-today")).toBeVisible();
    // ссылки фикстуры (токены, названия глав) в опись не берём: только шапка, меню и кнопки форм
    // 3А: ссылки главной ушли в меню из 8 разделов: на телефоне в описи все пункты, на широком экране — разделы
    await snapshot(actual, admin, "admin", "main > header, main form, [data-testid^=admin-]");
    await admin.goto("/admin?view=tools");
    await expect(admin.getByRole("heading", { name: "Тестовые инструменты" })).toBeVisible();
    await snapshot(actual, admin, "admin-tools", "main form");
    await admin.goto("/admin/families");
    await expect(admin.getByRole("navigation", { name: "Источник семьи" })).toBeVisible();
    await snapshot(actual, admin, "admin-families", "main > header, main > nav[aria-label='Источник семьи']");
    await admin.goto("/admin/staff");
    await expect(admin.getByRole("heading", { name: "Сотрудники", level: 1 })).toBeVisible();
    await snapshot(actual, admin, "admin-staff", "main > header, main form:has(input[name=email])");
    await admin.goto("/admin/mail-preview");
    await expect(admin.getByRole("heading", { name: "Как выглядят письма", level: 1 })).toBeVisible();
    await snapshot(actual, admin, "admin-mail-preview", "main > a, main > nav");
    await adminContext.close();
  });

  // Д5b: только при UI_AUDIT — экраны, которых нет в описи: книга по ссылке у гостя (полоска «У книги появился владелец»),
  // книга без владельца («Сохраните книгу в аккаунт»), неверная ссылка, «Книга удаляется» (#1218). В опись не идут.
  if (AUDIT)
    await test.step("аудит: полоски владельца, неверная ссылка, «Книга удаляется»", async () => {
      await anon.goto(`/f/${token}`);
      await expect(anon.getByTestId("book-hub")).toBeVisible();
      await auditScreen(anon, "book-guest");
      await anon.goto(`/f/${"0".repeat(64)}`);
      await auditScreen(anon, "link-not-found");

      const second = await context(browser, 55);
      const p2 = await second.newPage();
      await p2.goto("/start?country=KZ");
      await p2.getByLabel("Имя, как зовут в семье").fill(TELLER);
      await p2.getByLabel("Как назовём книгу?").fill(`${BOOK} 2`);
      await p2.getByRole("checkbox", { name: /знает, что (его|её|его \(её\)) рассказ записывается/ }).check();
      await p2.getByTestId("start-email-later").click();
      await p2.getByRole("button", { name: "Создать книгу" }).click();
      await expect(p2.getByTestId("owner-banner-claim")).toBeVisible();
      await auditScreen(p2, "book-claim");
      const token2 = new URL(p2.url()).pathname.split("/").pop()!;
      // книга с владельцем → удаление (код свежий) → ссылка семьи — «Книга удаляется» → отмена
      await p2.getByTestId("owner-banner-claim").getByRole("link").click();
      await p2.getByTestId("auth-email").fill(`ui-owner2-${run}@e2e.test`);
      await p2.getByTestId("auth-send").click();
      await enterDevCode(p2);
      await expect(p2).toHaveURL(/\/account$/);
      await p2.getByTestId("account-book-settings").click();
      await p2.getByTestId("deletion-confirm").check();
      await p2.getByTestId("deletion-request").click();
      await expect(p2.getByTestId("deletion-scheduled")).toBeVisible();
      await anon.goto(`/f/${token2}`);
      await expect(anon.getByRole("heading", { name: "Книга удаляется" })).toBeVisible();
      await auditScreen(anon, "book-deleting");
      await p2.getByTestId("deletion-cancel").click();
      await second.close();
    });

  await owner.close();
  await guest.close();
  writeAuditReport();

  const json = `${JSON.stringify(actual, null, 2)}\n`;
  await test.info().attach("ui-inventory.actual.json", { body: json, contentType: "application/json" });
  if (UPDATE) {
    writeFileSync(BASELINE, json);
    return;
  }

  const baseline: Inventory = existsSync(BASELINE) ? (JSON.parse(readFileSync(BASELINE, "utf8")) as Inventory) : {};
  // экран есть в спеке, но не в эталоне — он не защищён: красный, фактический набор печатаем (в нём нет токенов и имён)
  const unknown = Object.keys(actual).filter((screen) => !baseline[screen]);
  if (unknown.length > 0) console.log(`UI_INVENTORY_ACTUAL=${JSON.stringify(actual)}`);
  const present = (screen: string, a: string) => {
    const renamed = design ? RENAMED_V3[screen]?.[a] : undefined;
    const moved = MOVED[screen]?.[a];
    return Boolean(actual[screen]?.includes(a) || (renamed && actual[screen]?.includes(renamed)) || (moved && actual[screen]?.includes(moved)));
  };
  const missing = Object.entries(baseline).flatMap(([screen, actions]) =>
    actions.filter((a) => !present(screen, a)).map((a) => `пропало: ${screen} — ${a}`),
  );
  expect(missing, `\n${missing.join("\n")}\n(так задумано — решение Данила и npm run ui:inventory:update с причиной в PR)`).toEqual([]);
  expect(unknown, "нет в эталоне — снимите: npm run ui:inventory:update").toEqual([]);
});
