// Ф1 (#2166): флаг book_photos_v1 выключен (как в Production) — страницы «Фото книги» и ручек фото для семьи нет, на главе ничего не появилось.
import { createClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";

const F = { id: "00000000-0000-4000-8000-000000f1c001", teller: "00000000-0000-4000-8000-000000f1c011", token: "f1c1".repeat(16) };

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
  await must("семья", d.from("families").insert({ id: F.id, name: "Без фото E2E", access_token: F.token, book_langs: ["ru", "ko"], labs: ["design_v3"] }));
  await must("рассказчик", d.from("storytellers").insert({ id: F.teller, family_id: F.id, name: "Мария Ивановна", gender: "f", consent_at: "2026-12-01T10:00:00+05:00" }));
  await must("рассказ", d.from("stories").insert({ family_id: F.id, storyteller_id: F.teller, block: "roots", question_id: "roots-01", transcript: "Дом у реки.", text_ru: "Дом у реки.", title: "Дом", status: "ready", duration_sec: 60 }));
});

test("флаг выключен: фото нет ни на главе, ни по адресу, ни в ручках", async ({ page }) => {
  await page.goto(`/f/${F.token}/chapter/roots`);
  await expect(page.getByTestId("section-page")).toBeVisible();
  await expect(page.getByTestId("photo-block")).toHaveCount(0);
  expect((await page.goto(`/f/${F.token}/chapter/photos`))?.status()).toBe(404);
  const auth = { "x-family-token": F.token };
  expect((await page.request.get("/api/photos", { headers: auth })).status()).toBe(404);
  expect((await page.request.post("/api/photos", { headers: auth, multipart: { slot: "roots", photo: { name: "p.jpg", mimeType: "image/jpeg", buffer: Buffer.from("x") } } })).status()).toBe(404);
});
