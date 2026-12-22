// #1243: админка — поля, заполненные до гидрации, включают кнопки после загрузки. «Отклонить» во вкладке «Изменения»
// (причина → «Скрыть находки» / «Вернуть в новые») и «Сохранить» у слова семьи в /admin/voice (форма произношения).
// Данные кладём прямо в локальную базу e2e и убираем за собой. Имя *.family.spec.ts — проекты iphone и pixel.
import { randomUUID } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";
import { adminLogin, holdScripts, typedEarly } from "./support";

function db(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  test.skip(!url || !key, "нужна локальная база e2e (supabase start)");
  return createClient(url!, key!, { auth: { persistSession: false } });
}

test.beforeAll(async ({ browser }) => {
  test.setTimeout(400_000);
  const page = await browser.newPage();
  await adminLogin(page, "/admin");
  await page.goto("/admin/voice", { timeout: 120_000 });
  const start = page.getByRole("button", { name: /Запустить на сервере|Продолжить на сервере/ });
  if (await start.isVisible().catch(() => false)) await start.click({ timeout: 60_000 }).catch(() => undefined);
  await expect(page.locator("[data-server-progress]")).toContainText("осталось 0", { timeout: 300_000 });
  await page.close();
});

test("«Изменения»: причина отклонения, набранная до гидрации, включает «Скрыть» и «Вернуть»", async ({ page }) => {
  const d = db();
  const id = randomUUID();
  const { error } = await d.from("quality_proposals").insert({
    id,
    pair: "ru-kk",
    branch: `quality/ru-kk-20990102-${Date.now()}`,
    summary: "e2e: ранний ввод",
    components: ["prompt"],
    files: ["prompts/translate.kk.md"],
    status: "ready",
    trigger: "selftest",
  });
  expect(error?.message ?? null).toBeNull();
  try {
    await adminLogin(page, "/admin/quality/changes"); // вход — до того, как задержим скрипты
    const card = page.locator(`#p-${id.slice(0, 8)}`);
    const reason = card.getByTestId("reject-reason");
    const dismiss = card.getByTestId("reject-dismiss");
    await typedEarly(page, `/admin/quality/changes?pair=ru-kk&id=${id}`, dismiss, async () => {
      await reason.fill("e2e: причина до гидрации");
    });
    await expect(card.getByTestId("reject-reopen")).toBeEnabled();
    await expect(reason).toHaveValue("e2e: причина до гидрации");
  } finally {
    await d.from("quality_proposals").delete().eq("id", id);
  }
});

test("/admin/voice: форма слова, исправленная до гидрации, включает «Сохранить»", async ({ page }) => {
  const d = db();
  const family = randomUUID();
  const word = `Ёранний${Date.now().toString(36)}`;
  const must = async (what: string, p: PromiseLike<{ error: { message: string } | null }>) => {
    const { error } = await p;
    if (error) throw new Error(`${what}: ${error.message}`);
  };
  // слова словаря видны только демо-семьям (А1е): демо-семья с одним именем — своя у каждого проекта
  await must("семья", d.from("families").insert({ id: family, name: `Произношение E2E · ${test.info().project.name}`, access_token: family.replace(/-/g, "").repeat(2), is_demo: true }));
  try {
    await must("словарь", d.from("family_entities").insert({ family_id: family, kind: "person", name_ru: word, source: "auto" }));
    await adminLogin(page, "/admin");
    const say = page.getByLabel(`Как произносить: ${word}`);
    const save = say.locator("xpath=following::button[normalize-space()='Сохранить'][1]");
    // ДИАГНОСТИКА И5: сколько ждём после загрузки скриптов и сколько карточек библиотеки к этому времени уже ожило
    const release = await holdScripts(page);
    const c0 = Date.now();
    await page.goto(`/admin/voice?family=${family}`, { waitUntil: "commit" });
    await expect(say).toBeVisible({ timeout: 60_000 });
    const seen = Date.now() - c0;
    await say.fill(`${word.toLowerCase()}+`);
    await expect(save).toBeDisabled();
    const t0 = Date.now();
    release();
    await expect(save).toBeEnabled({ timeout: 80_000 });
    const alive = Date.now() - t0;
    const n = await page.evaluate(() => {
      const f = [...document.querySelectorAll("[data-bad-form]")];
      return { cards: f.length, alive: f.filter((e) => Object.keys(e).some((k) => k.startsWith("__reactFiber"))).length, audio: document.querySelectorAll("[data-take-picker] audio").length };
    });
    console.log(`DIAG ${test.info().project.name} поле видно ${seen} мс · «Сохранить» через ${alive} мс · карточек ${n.cards}, ожило ${n.alive}, audio ${n.audio}`);
    await expect(say).toHaveValue(`${word.toLowerCase()}+`);
  } finally {
    await d.from("families").delete().eq("id", family);
  }
});
