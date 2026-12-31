// Ф2 (#2169): флаг photo_story_v1 выключен (как в Production) — входа под вопросом, страницы и ручек нет, интервью прежнее.
import { createClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";

const F = { id: "00000000-0000-4000-8000-000000f2c001", teller: "00000000-0000-4000-8000-000000f2c011", token: "f2c1".repeat(16) };

test.beforeAll(async () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  test.skip(!url || !key, "нужна локальная база e2e (supabase start)");
  const d = createClient(url!, key!, { auth: { persistSession: false } });
  const must = async (what: string, p: PromiseLike<{ error: { message: string } | null }>) => {
    const { error } = await p;
    if (error) throw new Error(`${what}: ${error.message}`);
  };
  await must("удалить", d.from("families").delete().eq("id", F.id));
  // фото у глав включены, рассказ по снимку — нет: второй флаг отдельный
  await must("семья", d.from("families").insert({ id: F.id, name: "Без снимков E2E", access_token: F.token, book_langs: ["ru", "ko"], labs: ["design_v3", "book_photos_v1"] }));
  await must("рассказчик", d.from("storytellers").insert({ id: F.teller, family_id: F.id, name: "Мария Ивановна", gender: "f", consent_at: "2026-12-01T10:00:00+05:00" }));
});

test("флаг выключен: под вопросом ничего нового, страницы и ручек нет", async ({ page }) => {
  await page.goto(`/record/${F.token}?welcome=done`);
  await expect(page.getByTestId("record-dock")).toBeVisible({ timeout: 45_000 });
  await expect(page.getByTestId("photo-story-link")).toHaveCount(0);
  expect((await page.goto(`/record/${F.token}/photo`))?.status()).toBe(404);
  const headers = { "x-family-token": F.token };
  expect((await page.request.post("/api/photo-story", { headers, multipart: { photo: { name: "p.jpg", mimeType: "image/jpeg", buffer: Buffer.from("x") } } })).status()).toBe(404);
  expect((await page.request.get(`/api/photo-story/${F.id}?story=${F.id}`, { headers })).status()).toBe(404);
});
