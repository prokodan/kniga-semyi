// Х3 (#1500, флаг book_editions — в обычном e2e включены все): сквозной путь «Внуки спрашивают».
// Полная версия (демо-оплата) → ссылка родных → вопрос через форму /kin/<токен> и второй — через API → список /f/<токен>/kin,
// «Убрать» одним касанием → интервью: оставленный вопрос звучит с подписью «спрашивает», убранный — никогда;
// экран записи показывает подпись (data-testid="record-kin"). Тексты вопросов — нейтральные (трудные темы сами не звучат).
import { expect, test, type APIRequestContext } from "@playwright/test";
import { skipWelcome } from "./support";

type View = { id: string; ru: string; kin?: { by: string; age: number | null } };
type Step = { type: string; sessionId?: string; question?: View; nextQuestion?: View; followup?: unknown };

const ASK_KEEP = "Какую песню вы пели в детстве?";
const ASK_DROP = "Какой у вас был любимый праздник?";

async function kinRows(request: APIRequestContext, token: string) {
  const r = await request.get(`/api/families/${token}/kin`);
  expect(r.status(), await r.text()).toBe(200);
  return (await r.json()) as { link: string; questions: { id: string; text: string; status: string }[] };
}

test("внуки спрашивают: форма родных, «Убрать», вопрос в интервью с подписью", async ({ page }) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 390, height: 844 });
  const res = await page.request.post("/api/families", {
    multipart: { region: "KZ", name: `Книга семьи E2E kin ${Date.now().toString(36)}`, storytellerName: "Бабушка Мария", packs: "kz", spoken: "ru", book: "ru", consent: "1" },
  });
  expect(res.status(), `POST /api/families: ${await res.text()}`).toBe(201);
  const { token, familyId, storytellerId } = (await res.json()) as { token: string; familyId: string; storytellerId: string };
  const fam = { "x-family-token": token };

  // «Внуки спрашивают» — у версии «Полная»: без неё ручка закрыта, после демо-оплаты Полной — открыта
  expect((await page.request.get(`/api/families/${token}/kin`)).ok()).toBe(false);
  const paid = await page.request.post("/api/checkout", { headers: fam, data: { plan: "digital-3", extras: [], idempotencyKey: `e2e-kin-${Date.now()}` } });
  expect(paid.ok(), await paid.text()).toBe(true);
  const { link } = await kinRows(page.request, token);
  expect(link).toMatch(/^[0-9a-f]{64}$/);

  await test.step("форма родных /kin/<токен>: вопрос отправлен", async () => {
    await page.goto(`/kin/${link}`);
    const form = page.locator("[data-kin-form]");
    await expect(form).toBeVisible({ timeout: 20_000 });
    await form.locator('textarea[name="question"]').fill(ASK_KEEP);
    await form.locator('input[name="name"]').fill("Аня");
    await form.locator('input[name="age"]').fill("9");
    await form.locator('button[type="submit"]').click();
    await expect(page.locator("[data-kin-sent]")).toBeVisible({ timeout: 20_000 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, "прокрутка вбок").toBeLessThanOrEqual(0);
  });

  // второй вопрос — через ручку родных; ссылка родных не открывает книгу
  const second = await page.request.post("/api/kin", { headers: { "x-kin-token": link }, data: { token: link, text: ASK_DROP, name: "Тимур", age: "12" } });
  expect(second.status(), await second.text()).toBe(200);
  expect((await page.request.get(`/api/families/${link}/kin`)).ok()).toBe(false);

  await test.step("список /f/<токен>/kin: «Убрать» одним касанием", async () => {
    await page.goto(`/f/${token}/kin`);
    await expect(page.locator("[data-kin-row]")).toHaveCount(2, { timeout: 20_000 });
    const row = page.locator("[data-kin-row]").filter({ hasText: ASK_DROP });
    await row.getByRole("button").click();
    await expect(page.locator('[data-kin-row="removed"]')).toHaveCount(1, { timeout: 20_000 });
    await expect(page.locator('[data-kin-row="removed"]')).toContainText(ASK_DROP);
    const { questions } = await kinRows(page.request, token);
    expect(questions.find((q) => q.text === ASK_DROP)?.status).toBe("removed");
  });

  let sessionId = "";
  let kinView: View | undefined;
  await test.step("интервью: оставленный вопрос звучит с подписью, убранный — нет", async () => {
    const start = await page.request.post("/api/sessions", { headers: fam, data: { familyId, storytellerId, token } });
    expect(start.status(), await start.text()).toBe(201);
    let step = (await start.json()) as Step;
    sessionId = step.sessionId!;
    const seen: View[] = [];
    let current: View | undefined = step.question;
    for (let i = 0; i < 160 && current && !current.kin; i++) {
      seen.push(current);
      const r = await page.request.post(`/api/sessions/${sessionId}/skip`, { headers: fam, data: { action: "skip", token } });
      expect(r.status(), await r.text()).toBe(200);
      step = (await r.json()) as Step;
      if (step.type === "finished") break;
      current = step.question ?? step.nextQuestion ?? current;
      if (step.type === "followup") current = seen[seen.length - 1];
    }
    expect(seen.some((q) => q.ru.includes(ASK_DROP)), "убранный вопрос не звучит").toBe(false);
    expect(current?.kin, "вопрос родных прозвучал до конца интервью").toBeTruthy();
    kinView = current;
    expect(kinView!.ru).toContain(ASK_KEEP);
    expect(kinView!.kin).toEqual({ by: "Аня", age: 9 });
  });

  await test.step("экран записи: подпись «спрашивает» у вопроса родных", async () => {
    await skipWelcome(page, token); // приветствие рассказчика проверяют свои спеки
    await page.goto(`/record/${token}`);
    await expect(page.getByTestId("record-kin")).toBeVisible({ timeout: 30_000 });
    await expect(page.getByTestId("record-kin")).toContainText("Аня");
  });

  await test.step("пропуск вопроса родных — дальше он не звучит, убранный — тоже", async () => {
    for (let i = 0; i < 160; i++) {
      const r = await page.request.post(`/api/sessions/${sessionId}/skip`, { headers: fam, data: { action: "skip", token } });
      expect(r.status(), await r.text()).toBe(200);
      const step = (await r.json()) as Step;
      if (step.type === "finished") return;
      const q = step.question ?? step.nextQuestion;
      if (q) expect(q.ru.includes(ASK_DROP) || q.ru.includes(ASK_KEEP), q.ru).toBe(false);
    }
  });
});
