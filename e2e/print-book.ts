// П4 (#2164, флаг print_partners_v1): печать покупают на экране «Печатная книга» — макет, «Всё верно», доставка и оплата. Общий кусок пути
// для сценариев, которым нужна оплаченная печать. Цены — стартовые «Фиксированной» (docs/v3/PRINT.md §3.3).
import { expect, type Page } from "@playwright/test";
import { FIXTURE_STORY_SEEDS } from "@/fixtures/sample/family";
import { db, must } from "./centers-support";

export const PRINT_STANDARD = { first: 33_900, next: 17_900 } as const;
export const PRINT_FULL = { first: 42_900, next: 24_900 } as const;

/** Три готовых рассказа: книгу можно сверстать. */
export async function tellStories(familyId: string) {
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

/** Электронная книга оплачена (демо): без неё макет не собираем. */
export async function buyDigital(page: Page, token: string, baseURL: string, plan = "digital-2") {
  const res = await page.request.post("/api/checkout", { headers: { "x-family-token": token, origin: new URL(baseURL).origin }, data: { plan } });
  expect(res.status(), await res.text()).toBe(201);
}

/** Экран открыт: просим макет и ждём его — точная цена и «Всё верно». */
export async function makeLayout(page: Page) {
  await expect(async () => {
    await page.getByTestId("print-request").click({ timeout: 2_000 });
    await expect(page.getByTestId("print-request")).toHaveCount(0, { timeout: 5_000 });
  }).toPass({ timeout: 30_000 }); // до гидрации кнопка ещё не отвечает
  await expect(page.getByTestId("print-confirm")).toBeVisible({ timeout: 120_000 });
}

/** До раздела «Доставка и оплата»: он открывается после «Всё верно»; макет уже подтверждён — сразу. */
export async function openPrintPay(page: Page, token: string) {
  await page.goto(`/print-book/${token}`);
  await expect(page.getByTestId("print-book")).toBeVisible();
  if ((await page.getByTestId("print-confirmed").count()) === 0) {
    if ((await page.getByTestId("print-confirm").count()) === 0) await makeLayout(page);
    await page.getByTestId("print-confirm").click();
  }
  await expect(page.getByTestId("print-total")).toBeVisible();
}
