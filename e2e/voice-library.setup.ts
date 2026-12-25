// Р0 (#1760): библиотека озвучки (> 1300 фраз по 3 дубля) — один раз, до голосовых спеков: проект voice-library, от него зависит
// iphone-voice. Раньше её генерировал каждый спек внутри своего лимита 240 с, а два воркера — ещё и навстречу друг другу:
// время уходило на генерацию, проверки голоса не успевали. Здесь же оба пути /admin/voice на настоящем объёме работы:
// сервер (#578) собирает всё, вкладка (запасной способ, #572) — досинтезирует фразы, у которых убраны дубли.
import { expect, test as setup } from "@playwright/test";
import { pgQuery } from "./plain-db";
import { adminLogin } from "./support";

const DONE = /На сервере: готово · готово (\d+) из \1 фраз · упало 0 · осталось 0 · /;
const TAB_PHRASES = 5;

setup("библиотека озвучки: сервер собирает всю, вкладка — недостающие фразы (заглушка tts)", async ({ page }) => {
  setup.setTimeout(420_000);
  await adminLogin(page, "/admin");
  await page.goto("/admin/voice");

  await setup.step("«Запустить на сервере» — готовы все фразы, ни одна не упала", async () => {
    await page.getByRole("button", { name: /Запустить на сервере|Продолжить на сервере/ }).click();
    await expect(page.locator("[data-server-progress]")).toContainText(DONE, { timeout: 300_000 });
  });

  await setup.step(`запасной способ: у ${TAB_PHRASES} фраз дублей нет — «Сгенерировать библиотеку» из вкладки их синтезирует`, async () => {
    const rows = await pgQuery<{ takes: string[] }>("select takes from public.voice_library where kind = 'question' order by text_key limit $1", [TAB_PHRASES]);
    const takes = rows.flatMap((r) => r.takes);
    expect(takes).toHaveLength(TAB_PHRASES * 3);
    await pgQuery("delete from public.voice_clips where hash = any($1)", [takes]);
    await page.reload();
    await page.getByText("Запасной способ: генерировать из этой вкладки").click();
    await expect(page.getByText(`Не готово: ${TAB_PHRASES} фраз.`)).toBeVisible({ timeout: 30_000 });
    await page.getByRole("button", { name: /Сгенерировать библиотеку/ }).click();
    await expect(page.getByText(/Библиотека готова: (\d+) из \1 фраз/)).toBeVisible({ timeout: 60_000 });
    const [ready] = await pgQuery<{ n: number }>("select count(*)::int as n from public.voice_clips where hash = any($1) and status = 'ready'", [takes]);
    expect(ready?.n, "дубли синтезированы заново").toBe(takes.length);
  });
});
