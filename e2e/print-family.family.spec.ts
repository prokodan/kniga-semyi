// П4 (#2164, флаг print_partners_v1, docs/v3/PRINT.md): печатная книга глазами семьи. «Примерно» → электронная книга → макет и подтверждение →
// точная цена и оплата → четыре шага и трек-номер. Страна без печати — «скоро» и «Сообщить мне». Оплата — демо, семья и адрес вымышленные.
// Снимки — e2e-screens/print-family/ (артефакт CI): 375, 390, планшет 820 и компьютер 1440.
import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { FIXTURE_STORY_SEEDS } from "@/fixtures/sample/family";
import { db, must } from "./centers-support";
import { DELIVERY, fillDelivery } from "./delivery";
import { familyIdByToken } from "./support";

const PHONE = { width: 390, height: 844 } as const;
const kzt = (n: number) => new RegExp(`${n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, "\\s")}\\s₸`);
/** Стартовые цены «Фиксированная» (docs/v3/PRINT.md §3.3): первый и ещё один экземпляр */
const STANDARD = { first: 33_900, next: 17_900 };
const DIGITAL = 14_900;

// axe-core приходит вместе с линтером (jsx-a11y): новой зависимости нет
const AXE = readFileSync(path.join(process.cwd(), "node_modules/axe-core/axe.min.js"), "utf8");
interface AxeIssue {
  id: string;
  impact: string | null;
  nodes: { target: unknown[] }[];
}
/** only — на чужих экранах проверяем только своё: остальную страницу ведут другие */
async function axe(page: Page, name: string, only: string | null) {
  await page.evaluate(AXE);
  const bad = await page.evaluate(async (sel) => {
    const run = (window as unknown as { axe: { run(where: unknown, o: unknown): Promise<{ violations: AxeIssue[] }> } }).axe.run;
    return (await run(sel ?? document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] })).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`);
  }, only);
  expect.soft(bad, `axe · ${name}`).toEqual([]);
}

/** Снимок и опрятность на ширинах: ничего не вылезает вбок, кнопки не ниже 48 px. */
async function look(page: Page, name: string, widths: readonly number[] = [390, 1440], only: string | null = null) {
  await axe(page, name, only);
  for (const width of widths) {
    await page.setViewportSize({ width, height: width < 800 ? 844 : 1000 });
    await page.screenshot({ path: `e2e-screens/print-family/${test.info().project.name}-${name}-${width}.jpg`, type: "jpeg", quality: 60, fullPage: true });
    const issues = await page.evaluate(() => {
      const out: string[] = [];
      const over = document.documentElement.scrollWidth - window.innerWidth;
      if (over > 0.5) out.push(`прокрутка вбок: ${over}`);
      for (const el of document.querySelectorAll<HTMLElement>("main button, main select, main a[class*=rounded-button]")) {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0 && r.height < 47.5) out.push(`ниже 48 px: «${el.innerText.trim().slice(0, 30)}» — ${Math.round(r.height)}`);
      }
      return out;
    });
    expect.soft(issues, `${width} · ${name}`).toEqual([]);
  }
  await page.setViewportSize(PHONE);
}

let net = 0;
async function newFamily(page: Page, book = "ru") {
  const pixel = test.info().project.name === "pixel" ? 40 : 0;
  await page.context().setExtraHTTPHeaders({ "x-forwarded-for": `198.51.100.${150 + pixel + (net++ % 30)}` });
  const res = await page.request.post("/api/families", {
    multipart: { region: "KZ", name: `Книга семьи E2E П4 ${Date.now().toString(36)}`, storytellerName: "Бабушка Мария", packs: "kz", spoken: "ru", book, consent: "1" },
  });
  expect(res.status(), await res.text()).toBe(201);
  const { token } = (await res.json()) as { token: string };
  return { token, id: await familyIdByToken(token) };
}

/** Три готовых рассказа: книгу можно сверстать. */
async function tell(familyId: string) {
  const teller = await must<{ id: string }>("рассказчица", db().from("storytellers").select("id").eq("family_id", familyId).limit(1).single());
  const rows = FIXTURE_STORY_SEEDS.slice(0, 3).map((s, i) => ({
    family_id: familyId,
    storyteller_id: teller.id,
    block: s.block,
    question_id: s.question_id,
    transcript: s.transcript,
    text_ru: s.edit.text_ru,
    title: s.edit.title,
    quote: s.edit.quote,
    status: "ready",
    duration_sec: 120,
    created_at: new Date(Date.now() - (30 - i) * 60_000).toISOString(),
  }));
  await must("рассказы", db().from("stories").insert(rows));
}

const orderRow = (id: string) => must<{ id: string; copies: number; country: string; kind: string; status: string }>("заказ печати", db().from("print_orders").select("id, copies, country, kind, status").eq("family_id", id).single());

test("от «примерно» до трек-номера: макет, подтверждение, два экземпляра, зачёт электронной книги", async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize(PHONE);
  const f = await newFamily(page);
  const price = page.getByTestId("print-price");
  const root = page.getByTestId("print-book");

  await test.step("книга не готова: «примерно», тираж меняет цену, дальше — электронная книга", async () => {
    await page.goto(`/print-book/${f.token}`);
    await expect(root).toHaveAttribute("data-state", "estimate");
    await expect(price).toContainText("Примерно");
    await expect(price).toHaveText(kzt(STANDARD.first));
    await expect(page.getByTestId("print-digital-first")).toHaveAttribute("href", `/checkout/${f.token}`);
    await expect(page.getByTestId("print-pay")).toHaveCount(0);
    await look(page, "01-primerno", [375, 390, 820, 1440]);
    await expect(async () => {
      await page.getByTestId("print-copies").selectOption("2");
      await expect(price).toHaveText(kzt(STANDARD.first + STANDARD.next), { timeout: 3_000 });
    }).toPass({ timeout: 20_000 }); // до гидрации список ещё не отвечает
  });

  await test.step("электронная книга оплачена, рассказы есть — просим макет и ждём его", async () => {
    const paid = await page.request.post("/api/checkout", { headers: { "x-family-token": f.token, origin: new URL(page.url()).origin }, data: { plan: "digital-2" } });
    expect(paid.status(), await paid.text()).toBe(201);
    await tell(f.id);
    await page.reload();
    await expect(page.getByTestId("print-digital-first")).toHaveCount(0);
    await expect(async () => {
      await page.getByTestId("print-request").click({ timeout: 2_000 });
      await expect(page.getByTestId("print-request")).toHaveCount(0, { timeout: 5_000 });
    }).toPass({ timeout: 30_000 });
    await expect(page.getByTestId("print-pages")).toBeVisible({ timeout: 120_000 });
  });

  await test.step("точная цена на семь дней; до кнопки сказано, что правки в тираж не войдут; оплаты ещё нет", async () => {
    await expect(root).toHaveAttribute("data-state", "exact");
    await expect(price).toHaveAttribute("data-exact", "yes");
    await expect(price).not.toContainText("Примерно");
    await expect(page.getByTestId("print-until")).toBeVisible();
    const frozen = (await page.getByTestId("print-frozen").boundingBox())!;
    const confirm = (await page.getByTestId("print-confirm").boundingBox())!;
    expect(frozen.y + frozen.height, "предупреждение — выше кнопки").toBeLessThanOrEqual(confirm.y);
    await expect(page.getByTestId("print-pay")).toHaveCount(0);
    for (const part of ["block", "cover"] as const) {
      const pdf = await page.request.get((await page.getByTestId(`print-open-${part}`).getAttribute("href"))!);
      expect(pdf.status(), part).toBe(200);
      expect((await pdf.body()).subarray(0, 5).toString(), part).toBe("%PDF-");
      expect(pdf.headers()["cache-control"], part).toContain("no-store");
    }
    await look(page, "02-maket", [375, 390, 820, 1440]);
  });

  await test.step("два экземпляра, «Всё верно» — доставка и оплата с зачётом электронной книги", async () => {
    await page.getByTestId("print-copies").selectOption("2");
    await expect(price).toHaveText(kzt(STANDARD.first + STANDARD.next));
    await page.getByTestId("print-confirm").click();
    await expect(page.getByTestId("print-confirmed")).toBeVisible();
    const pay = page.getByTestId("print-pay");
    await expect(pay.getByTestId("print-total")).toHaveText(kzt(STANDARD.first + STANDARD.next - DIGITAL));
    await expect(pay.getByTestId("print-line-credit")).toContainText(kzt(DIGITAL));
    await expect(pay.getByTestId("print-frozen-pay")).toBeVisible();
    await pay.getByTestId("print-pay-button").click();
    await expect(page.getByTestId("delivery-name")).toBeFocused();
    await fillDelivery(page);
    await look(page, "03-oplata", [375, 390, 820, 1440]);
  });

  await test.step("оплачено: заказ с двумя экземплярами, на странице книги — четыре шага", async () => {
    const sent = page.waitForResponse((r) => r.request().method() === "POST" && new URL(r.url()).pathname === "/api/checkout");
    await page.getByTestId("print-pay-button").click();
    const res = await sent;
    expect(res.status(), await res.text()).toBe(201);
    expect(res.request().postDataJSON(), "цену считает сервер").not.toHaveProperty("amountKzt");
    await expect(page).toHaveURL(new RegExp(`/f/${f.token}`));
    expect(await orderRow(f.id)).toMatchObject({ copies: 2, country: "KZ", kind: "standard" });
    const steps = page.getByTestId("hub-print").getByTestId("print-steps");
    await expect(steps).toHaveAttribute("data-state", "paid");
    await expect(steps.getByRole("listitem")).toHaveText(["Оплачено", "В печати", "Отправлено", "Доставлено"]);
    await look(page, "04-oplacheno", [390, 1440], '[data-testid="hub-print"]');
  });

  await test.step("отправлено: трек-номер виден семье", async () => {
    const row = await orderRow(f.id);
    await must("отправлен", db().from("print_orders").update({ status: "sent", tracking: "TEST-0001", carrier: "Тестовая доставка", sent_at: new Date().toISOString() }).eq("id", row.id));
    await page.goto(`/f/${f.token}`);
    const steps = page.getByTestId("hub-print").getByTestId("print-steps");
    await expect(steps).toHaveAttribute("data-state", "sent");
    await expect(steps.getByTestId("print-tracking")).toContainText("TEST-0001");
    await expect(page.locator("main")).not.toContainText(DELIVERY.phone);
    await look(page, "05-otpravleno", [375, 390, 820, 1440], '[data-testid="hub-print"]');
  });
});

test("книгу поправили после макета: прежний макет не продаём, просим собрать заново", async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize(PHONE);
  const f = await newFamily(page);
  const paid = await page.request.post("/api/checkout", { headers: { "x-family-token": f.token, origin: new URL(test.info().project.use.baseURL!).origin }, data: { plan: "digital-2" } });
  expect(paid.status(), await paid.text()).toBe(201);
  await tell(f.id);
  await page.goto(`/print-book/${f.token}`);
  await expect(async () => {
    await page.getByTestId("print-request").click({ timeout: 2_000 });
    await expect(page.getByTestId("print-request")).toHaveCount(0, { timeout: 5_000 });
  }).toPass({ timeout: 30_000 });
  await expect(page.getByTestId("print-confirm")).toBeVisible({ timeout: 120_000 });

  await must("правка", db().from("stories").update({ text_ru: "Мы поправили этот рассказ уже после макета: бабушка вспомнила имя соседки.", updated_at: new Date().toISOString() }).eq("family_id", f.id).eq("question_id", FIXTURE_STORY_SEEDS[0]!.question_id));
  await page.getByTestId("print-confirm").click(); // экран ещё старый — сервер уже знает о правке
  await expect(page.getByTestId("print-request")).toBeVisible();
  await expect(page.getByTestId("print-pay")).toHaveCount(0);
  await expect(page.getByTestId("print-book")).toHaveAttribute("data-state", "estimate");
  await look(page, "06-pravka");
});

test("страна без печати: «скоро» и «Сообщить мне» — в базе только страна, второй раз не спрашиваем", async ({ page }) => {
  await page.setViewportSize(PHONE);
  const f = await newFamily(page);
  await page.goto(`/print-book/${f.token}`);
  const country = page.getByTestId("print-country");
  await expect(country).toHaveValue("KZ");
  await expect(async () => {
    await country.selectOption("KG");
    await expect(page.getByTestId("print-soon")).toBeVisible({ timeout: 3_000 });
  }).toPass({ timeout: 20_000 });
  await expect(page.getByTestId("print-soon")).toContainText("Печать в вашей стране скоро");
  await expect(page.getByTestId("print-price")).toHaveCount(0);
  await expect(page.getByTestId("print-layout")).toHaveCount(0);
  await look(page, "07-strana", [375, 390, 820, 1440]);
  await page.getByTestId("print-notify").click();
  await expect(page.getByTestId("print-notified")).toBeVisible();
  const rows = await must<Record<string, unknown>[]>("интерес", db().from("print_interest").select("*").eq("family_id", f.id));
  expect(rows).toHaveLength(1);
  expect(Object.keys(rows[0]!).sort()).toEqual(["country", "created_at", "family_id", "notified_at"]);
  expect(rows[0]!.country).toBe("KG");
  await page.reload();
  await expect(async () => {
    await country.selectOption("KG");
    await expect(page.getByTestId("print-notified")).toBeVisible({ timeout: 3_000 });
  }).toPass({ timeout: 20_000 });
  // назад к своей стране — обычная цена
  await country.selectOption("KZ");
  await expect(page.getByTestId("print-price")).toHaveText(kzt(STANDARD.first));
});

test("все входы к печати говорят одну цену «от», фотоальбом — «позже»", async ({ page }) => {
  await page.setViewportSize(PHONE);
  const f = await newFamily(page);
  await tell(f.id); // вход на странице книги — когда есть что печатать
  const entry = page.getByTestId("print-entry").first();
  const prices: string[] = [];
  for (const [at, shot] of [
    [`/checkout/${f.token}`, "08-vybor"],
    [`/checkout/${f.token}/plan`, "09-pokupki"],
    [`/f/${f.token}`, "10-kniga"],
  ] as const) {
    await page.goto(at);
    await expect(entry, at).toHaveAttribute("href", new RegExp(`^/print-book/${f.token}`));
    prices.push((await entry.textContent())!.match(/от\s([\d\s]+)₸/)?.[1]?.replace(/\s/g, "") ?? `нет цены на ${at}`);
    await look(page, shot, [390, 1440], '[data-testid="print-entry"]');
  }
  expect(new Set(prices).size, prices.join(", ")).toBe(1);

  await page.emulateMedia({ reducedMotion: "reduce" }); // карточки въезжают при прокрутке: контраст меряем у готового вида
  await page.goto("/pricing");
  await expect(page.locator('[data-offer="print-1"]')).toContainText(new RegExp(`от\\s${prices[0]!.replace(/\B(?=(\d{3})+(?!\d))/g, "\\s")}\\s₸`));
  // фото у глав включены — каждая версия называет, сколько их поместится (число — по составу версии)
  await expect(page.getByTestId("offer-photos")).toHaveText(["Фото к главам: до 5", "Фото к главам: до 8", "Фото к главам: до 10"]);
  const later = page.getByTestId("photobook-later");
  await expect(later).toContainText("Доступно позже");
  await expect(later.locator("a, button")).toHaveCount(0);
  await expect(later).not.toContainText("₸");
  await look(page, "11-ceny", [375, 390, 820, 1440]);

  // прежняя ссылка «оплатить печать» ведёт на новый экран
  await page.goto(`/checkout/${f.token}?plan=print-2`);
  await expect(page).toHaveURL(new RegExp(`/print-book/${f.token}\\?kind=full`));
});

test("шесть языков: экран печати переведён и помещается на телефоне", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const f = await newFamily(page);
  for (const lang of ["kk", "en", "ko", "uk", "tr"]) {
    await page.context().addCookies([{ name: "ui_locale", value: lang, url: test.info().project.use.baseURL! }]);
    await page.goto(`/print-book/${f.token}`);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await expect(page.getByTestId("print-price")).toContainText("₸");
    await look(page, `12-${lang}`, [375]);
  }
});
