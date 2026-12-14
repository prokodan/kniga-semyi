// tmp (#1250): диагностика редкого падения «флаги #223» — не для слияния. Повторы теста с печатью того, что видит страница.
import { createClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";
import { FIXTURE_FAMILY } from "@/fixtures/sample/family";
import { adminLogin, holdScripts } from "../support";

const ID8 = FIXTURE_FAMILY.id.slice(0, 8);

async function labsInDb(): Promise<string> {
  const d = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
  const { data } = await d.from("families").select("labs").eq("id", FIXTURE_FAMILY.id).single();
  return JSON.stringify((data as { labs: string[] } | null)?.labs ?? null);
}

// то же, но кнопки нажаты ДО гидрации (скрипты задержаны): серверная форма должна отработать сама, нативным POST
test("diag pre-hydration: нажато до гидрации — действие выполнено", async ({ page }) => {
  await adminLogin(page, "/admin");
  const release = await holdScripts(page);
  try {
    await page.goto("/admin/families", { waitUntil: "commit" });
    const kim = page.locator(`[data-family="${FIXTURE_FAMILY.id}"]`);
    await kim.locator("[data-labs] > summary").click({ force: true });
    await kim.getByRole("button", { name: "third_lang — включить семье" }).click({ force: true });
    release();
    await expect(page.getByText(`third_lang: включён семье ${ID8}`)).toBeVisible({ timeout: 15_000 });
  } catch (e) {
    const txt = (await page.locator("body").innerText().catch(() => "")).split("\n").filter((l) => /third_lang|ошибк|недоступ|Не удалось|ok=|err/i.test(l)).slice(0, 8).join(" | ");
    console.log(`DIAG PRE-HYDRATION FAIL labs_in_db=${await labsInDb()} url=${page.url()} txt=${txt.slice(0, 500)} open=${await page.locator(`[data-family="${FIXTURE_FAMILY.id}"] [data-labs]`).getAttribute("open").catch(() => "?")}`);
    throw e;
  } finally {
    release();
    // вернуть как было
    const kim = page.locator(`[data-family="${FIXTURE_FAMILY.id}"]`);
    const off = kim.getByRole("button", { name: "✓ third_lang — выключить семье" });
    if (await off.isVisible().catch(() => false)) await off.click();
  }
});
