// D2 «Переплёт»: снимки «до / после» трёх экранов для PR — хаб книги демо-семьи, запись (идёт запись) и киоск АКНЦ на
// планшете в альбомной ориентации (идёт запись). Без проверок поведения: только снимки (e2e-screens/d2/, артефакт CI
// kiosk-screens) и base64 в лог (строки «D2-JPG <имя> <base64>» — для агентов без доступа к артефактам).
// Только проект iphone: одного набора хватает. Запись не отправляем — черновик остаётся на телефоне.
import { createClient } from "@supabase/supabase-js";
import { expect, test, type Page } from "@playwright/test";
import { DEMO_FAMILY } from "@/fixtures/demo/family";
import { E2E_ENV, fakeMicrophone } from "./support";

const DIR = "e2e-screens/d2";

async function snap(page: Page, name: string, size: { width: number; height: number }, fullPage = true) {
  await page.setViewportSize(size);
  await page.waitForTimeout(400); // появление страницы (180 мс) и раскрытия (240 мс) — до конца
  const jpg = await page.screenshot({ path: `${DIR}/${name}.jpg`, type: "jpeg", quality: 60, fullPage });
  console.log(`D2-JPG ${name} ${jpg.toString("base64")}`);
}

test.describe("D2 снимки", () => {
  test.beforeEach(() => {
    test.skip(test.info().project.name !== "iphone", "один набор снимков");
  });

  test("хаб книги", async ({ page }) => {
    // Хаб — за флагом book_nav (в e2e окружением выключен): своя маленькая семья с флагом в labs, как выкатка;
    // демо-семью не трогаем — на ней параллельно идут другие спеки.
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    test.skip(!url || !key, "нужна локальная база e2e (supabase start)");
    const d = createClient(url!, key!, { auth: { persistSession: false } });
    const id = (n: number) => `00000000-0000-4000-8000-${(0xd20000 + n).toString(16).padStart(12, "0")}`;
    const FAMILY = id(1);
    const TELLER = id(2);
    const TOKEN = "d2d2".repeat(16);
    const must = async (what: string, p: PromiseLike<{ error: { message: string } | null }>) => {
      const { error } = await p;
      if (error) throw new Error(`${what}: ${error.message}`);
    };
    await must("удалить семью", d.from("families").delete().eq("id", FAMILY));
    await must("семья", d.from("families").insert({ id: FAMILY, name: "Семья Пак · D2", access_token: TOKEN, book_langs: ["ru", "ko"], culture_packs: ["general", "koryo"], labs: ["book_nav"] }));
    await must("рассказчик", d.from("storytellers").insert({ id: TELLER, family_id: FAMILY, name: "Пак Инна", gender: "f", birth_year: 1941, birth_place: "Уштобе", consent_at: "2026-11-20T10:00:00+05:00" }));
    const stories = [
      ["roots", "roots-01", "Дом у арыка", "Я родилась в Уштобе, в саманном доме у арыка."],
      ["childhood", "childhood-01", "Кукси по воскресеньям", "По воскресеньям мама варила кукси на всю улицу."],
      ["youth", "youth-01", "Техникум", "Училась в Талдыкоргане, в техникуме."],
    ] as const;
    await must(
      "истории",
      d.from("stories").insert(
        stories.map(([block, q, title, text], i) => ({
          id: id(11 + i),
          family_id: FAMILY,
          storyteller_id: TELLER,
          block,
          question_id: q,
          transcript: text,
          text_ru: text,
          title,
          quote: null,
          facts: [],
          status: "ready",
          duration_sec: 60,
          created_at: new Date(Date.now() - (60 - i) * 60_000).toISOString(),
        })),
      ),
    );
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/f/${TOKEN}`);
    await expect(page.getByTestId("book-hub")).toBeVisible();
    await snap(page, "1-hub", { width: 390, height: 844 });
  });

  test("запись", async ({ page }) => {
    await fakeMicrophone(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/record/${DEMO_FAMILY.access_token}`);
    const start = page.getByRole("button", { name: "Начать запись" });
    await expect(start).toBeVisible({ timeout: 30_000 });
    await snap(page, "2-record-question", { width: 390, height: 844 });
    await start.click();
    await expect(page.getByRole("button", { name: "Готово" })).toBeVisible();
    await page.waitForTimeout(1500);
    await snap(page, "3-record-recording", { width: 390, height: 844 });
  });

  test("киоск", async ({ page }) => {
    const size = { width: 1180, height: 820 };
    await fakeMicrophone(page);
    await page.setViewportSize(size);
    await page.goto("/kiosk");
    await page.getByLabel("PIN волонтёра").fill(E2E_ENV.KIOSK_PIN);
    await page.getByRole("button", { name: "Войти" }).click();
    await expect(page.getByRole("heading", { name: "Очередь дня" })).toBeVisible();
    await snap(page, "4-kiosk-queue", size);

    await page.getByRole("link", { name: "+ Новый старейшина" }).click();
    await page.getByLabel("Как зовут старейшину").fill(`Пак Инна D2 ${Date.now().toString(36)}`);
    await page.getByLabel("Год рождения").fill("1941");
    await page.getByLabel("Где родились").fill("Уштобе");
    const newVolunteer = page.getByRole("button", { name: "+ Я новый волонтёр" });
    if (await newVolunteer.isVisible()) await newVolunteer.click();
    await page.getByPlaceholder("Ваше имя").fill("Волонтёр D2");
    await page.getByRole("button", { name: "Дальше — согласие и запись" }).click();
    await page.waitForURL(/\/kiosk\/session\//);
    await page.getByRole("checkbox", { name: /передать записи в архив АКНЦ/ }).check();
    await page.getByRole("checkbox", { name: /знает, что (его|её|его \(её\)) рассказ записывается/ }).check();
    await page.getByRole("button", { name: "Дальше — к вопросам" }).click();

    const start = page.getByRole("button", { name: "Начать запись" });
    await expect(start).toBeVisible({ timeout: 30_000 });
    await snap(page, "5-kiosk-question", size, false);
    await start.click();
    await expect(page.getByRole("button", { name: "Готово" })).toBeVisible();
    await page.waitForTimeout(1500);
    await snap(page, "6-kiosk-recording", size, false);
  });
});
