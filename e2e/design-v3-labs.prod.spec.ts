// Д5c (флаг design_v3): выкатка по families.labs «как в проде» (FLAGS_ON=none). Семья с design_v3 в labs видит экраны по
// ссылке в виде v3 (data-design стоит на каркасе, на <html> его нет, шрифт — Inter v3); семья без labs — как раньше.
// Семьи вымышленные, только в локальной базе e2e.
import { createClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";

const LABS = { id: "00000000-0000-4000-8000-000000d5c001", teller: "00000000-0000-4000-8000-000000d5c011", token: "d5c1".repeat(16), labs: ["design_v3"] };
const PLAIN = { id: "00000000-0000-4000-8000-000000d5c002", teller: "00000000-0000-4000-8000-000000d5c012", token: "d5c2".repeat(16), labs: [] as string[] };

test.beforeAll(async () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  test.skip(!url || !key, "нужна локальная база e2e (supabase start)");
  const d = createClient(url!, key!, { auth: { persistSession: false } });
  for (const f of [LABS, PLAIN]) {
    const must = async (what: string, p: PromiseLike<{ error: { message: string } | null }>) => {
      const { error } = await p;
      if (error) throw new Error(`${what}: ${error.message}`);
    };
    await must("удалить", d.from("families").delete().eq("id", f.id));
    await must("семья", d.from("families").insert({ id: f.id, name: "Выкатка v3 E2E", access_token: f.token, book_langs: ["ru", "ko"], labs: f.labs }));
    await must("рассказчик", d.from("storytellers").insert({ id: f.teller, family_id: f.id, name: "Ким Чер Су", gender: "m", birth_year: 1940, consent_at: "2026-12-01T10:00:00+05:00" }));
  }
});

const SCREENS = [
  { path: (t: string) => `/f/${t}`, testId: "book-v3" },
  { path: (t: string) => `/book/${t}`, testId: "book-v3" },
  { path: (t: string) => `/checkout/${t}`, testId: "family-v3" },
];

test("design_v3 в labs: экраны семьи по ссылке — v3, у соседней семьи — прежние", async ({ page }) => {
  for (const s of SCREENS) {
    await page.goto(s.path(LABS.token));
    const shell = page.getByTestId(s.testId);
    await expect(shell).toHaveAttribute("data-design", "v3");
    expect(await shell.evaluate((el) => getComputedStyle(el).fontFamily)).toContain("Inter v3");
    expect(await page.locator("html").getAttribute("data-design")).toBeNull();

    await page.goto(s.path(PLAIN.token));
    await expect(page.locator("h1").first()).toBeVisible();
    await expect(page.locator("[data-design]")).toHaveCount(0);
  }
});
