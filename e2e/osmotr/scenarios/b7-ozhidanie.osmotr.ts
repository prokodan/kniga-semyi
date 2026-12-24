// Б7: экраны ожидания — что движется обычно и при «уменьшить движение».
import { audioFile } from "../../support";
import { db, must, newBook, readyStories } from "../b31";
import { eye, look } from "../b7";
import { osmotr } from "../stand";

osmotr("Экраны ожидания", { role: "семья", timeoutMin: 8 }, async ({ page, osm }) => {
  await eye(page);
  const f = await newBook(osm, page, { what: "ожидание" });
  const st = await readyStories(f, 3);
  for (const mode of ["no-preference", "reduce"] as const)
    for (const raz of [1, 2]) {
      const m = mode === "reduce" ? "меньше движения" : "обычно";
      await osm.check(`Рассказ готовится · ${m} · раз ${raz}`, async () => {
        await page.emulateMedia({ reducedMotion: mode });
        await must("рассказ в работе", db().from("stories").update({ status: "transcribing", updated_at: new Date().toISOString() }).eq("id", st[0]!.id).select("id"));
        await page.goto(`/chapter/${st[0]!.id}?token=${f.token}`);
        await page.waitForTimeout(2000);
        osm.note(`ЖДЁМ ${JSON.stringify({ n: "Рассказ готовится", rezhim: m, raz, idet: (await look(page)).idet })}`);
      }, { page, shot: raz === 1 });
      await osm.check(`Рассказ отправлен, ждём вопрос · ${m} · раз ${raz}`, async () => {
        const g = await newBook(osm, page, { what: `ожидание ${mode === "reduce" ? "м" : "о"}${raz}` });
        await page.goto(`/record/${g.token}`);
        const i = page.locator('input[type="file"]');
        await i.waitFor({ state: "attached", timeout: 40_000 });
        await i.setInputFiles(audioFile("rasskaz.wav", 8));
        await page.getByRole("button", { name: "Отправить рассказ" }).click();
        await page.locator("[data-wait-indicator]").waitFor({ timeout: 20_000 });
        await page.waitForTimeout(500);
        osm.note(`ЖДЁМ ${JSON.stringify({ n: "Рассказ отправлен", rezhim: m, raz, idet: (await look(page)).idet })}`);
      }, { page, shot: raz === 1 });
    }
});
