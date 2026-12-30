// П4 (#2164): проба экранов печати на ветках П1 и П5. В main не идёт: путь держит e2e/print-family.family.spec.ts.
import { readFileSync } from "node:fs";
import path from "node:path";
import type { Page } from "@playwright/test";
import { FIXTURE_STORY_SEEDS } from "@/fixtures/sample/family";
import { db, must } from "../../centers-support";
import { DELIVERY, fillDelivery } from "../../delivery";
import { familyIdByToken } from "../../support";
import { expect, osmotr } from "../stand";

const kzt = (n: number) => new RegExp(`${n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, "\\s")}\\s₸`);
const AXE = readFileSync(path.join(process.cwd(), "node_modules/axe-core/axe.min.js"), "utf8");
async function axe(page: Page, only: string | null = null) {
  await page.evaluate(AXE);
  const bad = await page.evaluate(async (sel) => {
    const run = (window as unknown as { axe: { run(where: unknown, o: unknown): Promise<{ violations: { id: string; nodes: { target: unknown[]; failureSummary?: string }[] }[] }> } }).axe.run;
    return (await run(sel ?? document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] })).violations.map((v) => `${v.id}: ${v.nodes.map((n) => `${n.target.join(" ")} (${(n.failureSummary ?? "").slice(0, 160)})`).join(" | ")}`);
  }, only);
  if (bad.length) throw new Error(`axe: ${bad.join(" ;; ").replace(/\s+/g, " ").slice(0, 900)}`);
}
async function tell(familyId: string) {
  const teller = await must<{ id: string }>("рассказчица", db().from("storytellers").select("id").eq("family_id", familyId).limit(1).single());
  await must("рассказы", db().from("stories").insert(FIXTURE_STORY_SEEDS.slice(0, 3).map((s, i) => ({
    family_id: familyId, storyteller_id: teller.id, block: s.block, question_id: s.question_id, transcript: s.transcript, text_ru: s.edit.text_ru, title: s.edit.title,
    quote: s.edit.quote, status: "ready", duration_sec: 120, created_at: new Date(Date.now() - (30 - i) * 60_000).toISOString(),
  }))));
}

osmotr("Печать: примерная цена, макет, подтверждение, доставка", { role: "семья", places: ["mock"] }, async ({ page, osm }) => {
  const { token } = await osm.step("Создать книгу", () => osm.start({ what: "печать" }));
  const id = await familyIdByToken(token);
  const price = page.getByTestId("print-price");
  await osm.step("Примерная цена, тираж две книги", async () => {
    await page.goto(`/print-book/${token}`);
    await expect(price).toHaveText(kzt(33_900));
    await expect(async () => {
      await page.getByTestId("print-copies").selectOption("2");
      await expect(price).toHaveText(kzt(51_800), { timeout: 3_000 });
    }).toPass({ timeout: 20_000 });
  });
  await osm.check("axe: примерная цена", () => axe(page));
  await osm.step("Вход с выбора тарифа", async () => {
    await page.goto(`/checkout/${token}`);
    await expect(page.getByTestId("print-entry").first()).toContainText("₸");
  });
  await osm.check("axe: выбор тарифа", () => axe(page, '[data-testid="print-entry"]'));
  await osm.step("Электронная книга оплачена, рассказы готовы", async () => {
    const paid = await page.request.post("/api/checkout", { headers: { "x-family-token": token, origin: new URL(page.url()).origin }, data: { plan: "digital-2" } });
    expect(paid.status()).toBe(201);
    await tell(id);
    await page.goto(`/print-book/${token}`);
    await expect(page.getByTestId("print-request")).toBeVisible();
  });
  await osm.step("Вход со страницы книги", async () => {
    await page.goto(`/f/${token}`);
    await expect(page.getByTestId("print-entry").first()).toContainText("₸");
  });
  await osm.check("axe: страница книги", () => axe(page, '[data-testid="print-entry"]'));
  await osm.step("Назад к печатной книге", async () => {
    await page.goto(`/print-book/${token}`);
    await expect(page.getByTestId("print-request")).toBeVisible();
  });
  await osm.step("Попросили макет", async () => {
    await expect(async () => {
      await page.getByTestId("print-request").click({ timeout: 2_000 });
      await expect(page.getByTestId("print-request")).toHaveCount(0, { timeout: 5_000 });
    }).toPass({ timeout: 30_000 });
  });
  await osm.step("Макет готов, точная цена", async () => {
    await expect(page.getByTestId("print-confirm")).toBeVisible({ timeout: 180_000 });
    await expect(price).toHaveAttribute("data-exact", "yes");
    await expect(page.getByTestId("print-until")).toBeVisible();
  });
  await osm.check("axe: макет", () => axe(page));
  await osm.check("Страницы макета", async () => void (await osm.pdf((await page.getByTestId("print-open-block").getAttribute("href"))!)));
  await osm.check("Обложка макета", async () => void (await osm.pdf((await page.getByTestId("print-open-cover").getAttribute("href"))!)));
  await osm.step("Подтвердили макет, доставка и оплата", async () => {
    await page.getByTestId("print-confirm").click();
    await expect(page.getByTestId("print-confirmed")).toBeVisible();
    await expect(page.getByTestId("print-total")).toHaveText(kzt(19_000));
    await fillDelivery(page);
  });
  await osm.check("axe: оплата", () => axe(page));
  await osm.step("Оплатили: шаги заказа на странице книги", async () => {
    await page.getByTestId("print-pay-button").click();
    await page.waitForURL(/paid=1/);
    await expect(page.getByTestId("hub-print").getByTestId("print-steps")).toHaveAttribute("data-state", "paid");
  });
  await osm.step("Ещё два экземпляра: без зачёта", async () => {
    await page.goto(`/print-book/${token}`);
    await expect(page.getByTestId("print-ordered")).toBeVisible();
    await expect(page.getByTestId("print-total")).toHaveText(kzt(33_900)); // зачёт уже потрачен
    await expect(async () => {
      await page.getByTestId("print-copies").selectOption("2");
      await expect(page.getByTestId("print-total")).toHaveText(kzt(51_800), { timeout: 5_000 });
    }).toPass({ timeout: 20_000 });
  });
  await osm.step("Правка после макета: просим собрать заново", async () => {
    await must("правка", db().from("stories").update({ text_ru: "Мы поправили этот рассказ уже после макета.", updated_at: new Date().toISOString() }).eq("family_id", id).eq("question_id", FIXTURE_STORY_SEEDS[0]!.question_id));
    await page.reload();
    await expect(page.getByTestId("print-request")).toBeVisible();
    await expect(page.getByTestId("print-pay")).toHaveCount(0);
  });
});

osmotr("Печать: страна без печати, фотоальбом, цены на сайте", { role: "семья", places: ["mock"] }, async ({ page, osm }) => {
  const { token } = await osm.step("Создать книгу", () => osm.start({ what: "страна" }));
  await osm.step("Страна без печати", async () => {
    await page.goto(`/print-book/${token}`);
    await expect(async () => {
      await page.getByTestId("print-country").selectOption("KG");
      await expect(page.getByTestId("print-soon")).toBeVisible({ timeout: 3_000 });
    }).toPass({ timeout: 20_000 });
  });
  await osm.check("axe: страна", () => axe(page));
  await osm.step("Сообщить мне", async () => {
    await page.getByTestId("print-notify").click();
    await expect(page.getByTestId("print-notified")).toBeVisible();
  });
  await osm.step("Тариф и покупки", async () => {
    await page.goto(`/checkout/${token}/plan`);
    await expect(page.getByTestId("print-entry").first()).toBeVisible();
  });
  await osm.check("axe: покупки", () => axe(page, '[data-testid="print-entry"]'));
  await osm.step("Цены на сайте", async () => {
    await page.emulateMedia({ reducedMotion: "reduce" }); // карточки въезжают при прокрутке: контраст меряем у готового вида
    await page.goto("/pricing");
    await expect(page.getByTestId("photobook-later")).toBeVisible();
    await expect(page.locator('[data-offer="print-1"]')).toContainText("от");
  });
  await osm.check("axe: цены", () => axe(page));
  await osm.step("Заказ отправлен: шаги и трек-номер", async () => {
    const id = await familyIdByToken(token);
    const order = await must<{ id: string }[]>("заказы", db().from("orders").select("id").eq("family_id", id));
    osm.note(`заказов: ${order.length}; ${DELIVERY.name.length > 0 ? "адрес вымышленный" : ""}`);
    const paid = await page.request.post("/api/checkout", { headers: { "x-family-token": token, origin: new URL(page.url()).origin }, data: { plan: "print-1", delivery: DELIVERY } });
    expect(paid.status(), (await paid.text()).slice(0, 200)).toBe(201);
    const { orderId } = (await paid.json()) as { orderId: string };
    await must("тираж", db().from("print_orders").update({ status: "sent", tracking: "TEST-0001", carrier: "Тестовая доставка", sent_at: new Date().toISOString() }).eq("order_id", orderId));
    await page.goto(`/f/${token}`);
    await expect(page.getByTestId("print-steps").first()).toHaveAttribute("data-state", "sent");
  });
  await osm.check("axe: шаги заказа", () => axe(page, '[data-testid="hub-print"]'));
  for (const lang of ["kk", "en", "ko", "uk", "tr"]) {
    await osm.check(`Экран печати, язык ${lang}`, async () => {
      await page.context().addCookies([{ name: "ui_locale", value: lang, url: new URL(page.url()).origin }]);
      await page.goto(`/print-book/${token}`);
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
    });
  }
});
