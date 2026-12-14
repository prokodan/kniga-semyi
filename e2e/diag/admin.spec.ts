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

for (let i = 1; i <= 25; i++) {
  test(`diag ${i}: включить семье third_lang`, async ({ page }) => {
    const log: string[] = [];
    const t0 = Date.now();
    const at = () => `${Date.now() - t0}ms`;
    page.on("request", (r) => r.method() === "POST" && log.push(`${at()} POST ${new URL(r.url()).pathname} action=${r.headers()["next-action"] ? "js" : "native"}`));
    page.on("response", (r) => r.request().method() === "POST" && log.push(`${at()} → ${r.status()} ${new URL(r.url()).pathname}`));
    page.on("pageerror", (e) => log.push(`${at()} pageerror ${e.message.slice(0, 200)}`));
    page.on("console", (m) => m.type() === "error" && log.push(`${at()} console.error ${m.text().slice(0, 200)}`));
    page.on("framenavigated", (f) => f === page.mainFrame() && log.push(`${at()} nav ${new URL(f.url()).pathname}${new URL(f.url()).search.slice(0, 40)}`));

    await adminLogin(page, "/admin");
    await page.goto("/admin/families");
    log.push(`${at()} loaded, cards=${await page.locator("[data-family]").count()}`);
    const kim = page.locator(`[data-family="${FIXTURE_FAMILY.id}"]`);
    await kim.locator("[data-labs] > summary").click();
    log.push(`${at()} summary clicked`);
    await kim.getByRole("button", { name: "third_lang — включить семье" }).click();
    log.push(`${at()} button clicked`);
    try {
      await expect(page.getByText(`third_lang: включён семье ${ID8}`)).toBeVisible({ timeout: 15_000 });
      await kim.getByRole("button", { name: "✓ third_lang — выключить семье" }).click();
      await expect(page.getByText(`third_lang: выключен семье ${ID8}`)).toBeVisible();
    } catch (e) {
      const notices = await page.locator('[role="status"], [role="alert"]').allInnerTexts();
      console.log(`DIAG FAIL #${i}\n${log.join("\n")}\nurl=${page.url()}\nnotices=${JSON.stringify(notices).slice(0, 400)}\nlabs_in_db=${await labsInDb()}\ndetailsOpen=${await kim.locator("[data-labs]").getAttribute("open")}`);
      throw e;
    }
    // успешные повторы — только итоговая строка
    console.log(`diag ${i} ok ${at()} ${log.filter((l) => l.includes("POST")).join(" / ")}`);
  });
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
    console.log(`DIAG PRE-HYDRATION FAIL labs_in_db=${await labsInDb()} url=${page.url()}`);
    throw e;
  } finally {
    release();
    // вернуть как было
    const kim = page.locator(`[data-family="${FIXTURE_FAMILY.id}"]`);
    const off = kim.getByRole("button", { name: "✓ third_lang — выключить семье" });
    if (await off.isVisible().catch(() => false)) await off.click();
  }
});
