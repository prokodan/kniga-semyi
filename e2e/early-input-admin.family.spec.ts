// #1243: админка — поля, заполненные до гидрации, включают кнопки после загрузки. «Отклонить» во вкладке «Изменения»
// (причина → «Скрыть находки» / «Вернуть в новые») и «Сохранить» у слова семьи в /admin/voice (форма произношения).
// Данные кладём прямо в локальную базу e2e и убираем за собой. Имя *.family.spec.ts — проекты iphone и pixel.
import { randomUUID } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";
import { adminLogin, typedEarly } from "./support";

function db(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  test.skip(!url || !key, "нужна локальная база e2e (supabase start)");
  return createClient(url!, key!, { auth: { persistSession: false } });
}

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
    // на странице вся библиотека фраз (> 1300 карточек, #1728): WebKit оживляет её 10–20 с, обычные 15 с — впритык. Здесь проверяем кнопку, не скорость
    await typedEarly(page, `/admin/voice?family=${family}`, save, async () => {
      await expect(say).toBeVisible();
      await say.fill(`${word.toLowerCase()}+`);
    }, { timeout: 45_000 });
    await expect(say).toHaveValue(`${word.toLowerCase()}+`);
  } finally {
    await d.from("families").delete().eq("id", family);
  }
});
