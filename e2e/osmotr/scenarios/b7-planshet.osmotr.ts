// Б7: слабый планшет. Процессор медленнее в 4 и 6 раз (Chromium), кадры и долгие задачи. У раннера нет видеокарты: числа — для сравнения.
import { bookFromTablet, center, LATER, ready, tablet, whole } from "../b33";
import { mic, newBook, readyStories } from "../b31";
import { eye, frames, look, slow } from "../b7";
import { expect, osmotr, type Osm } from "../stand";
import type { Page } from "@playwright/test";

const RATES = [1, 4, 6];
async function zamer(osm: Osm, page: Page, name: string, open: () => Promise<unknown>, move?: () => Promise<unknown>) {
  for (const mode of ["no-preference", "reduce"] as const)
    for (const r of mode === "reduce" ? [6] : RATES)
      for (const raz of [1, 2])
        await osm.check(`${name} · ×${r}${mode === "reduce" ? " · меньше движения" : ""} · раз ${raz}`, async () => {
          await page.emulateMedia({ reducedMotion: mode });
          const stop = await slow(page, r);
          const t = Date.now();
          await open();
          const ready = Date.now() - t;
          await page.waitForTimeout(800);
          const long0 = (await look(page)).dolgie;
          const [f] = await Promise.all([frames(page, 4000), move?.()]);
          osm.note(`КАДРЫ ${JSON.stringify({ n: name, medlennee: r, rezhim: mode === "reduce" ? "меньше" : "обычно", raz, otkrylsya_ms: ready, dolgie_pri_zagruzke: long0, kadry: f, dolgie_vsego: (await look(page)).dolgie, idet: (await look(page)).idet })}`);
          const c = await page.context().newCDPSession(page);
          await c.send("Emulation.setCPUThrottlingRate", { rate: 1 });
          await c.detach().catch(() => undefined);
          await stop();
        }, { page, shot: false });
}

osmotr("Слабый планшет: киоск", { role: "волонтёр", timeoutMin: 16 }, async ({ page, osm }) => {
  const c = await center(osm, page, "Слабый планшет");
  const { page: k } = await tablet(osm, c.org);
  await eye(k);
  for (const n of ["Вера", "Анна", "Николай"]) {
    const fam = await bookFromTablet(k.request, `Б7 Вымышленный ${n}`, LATER);
    await ready(fam);
    await whole(fam);
  }
  await zamer(osm, k, "Главный", async () => { await k.goto("/kiosk"); await expect(k.getByTestId("kiosk-home")).toBeVisible(); });
  await zamer(osm, k, "Заставка", async () => { await k.goto("/kiosk?idle=2"); await expect(k.getByTestId("kiosk-idle")).toBeVisible({ timeout: 30_000 }); });
  await zamer(osm, k, "Показ", async () => { await k.goto("/kiosk/show"); await expect(k.locator("main, [data-kiosk-v3]").first()).toBeVisible(); await k.waitForTimeout(2500); });
  await osm.step("Показ: как выглядит", async () => undefined, { page: k });
});

osmotr("Слабый планшет: семья", { role: "семья", timeoutMin: 16 }, async ({ page, osm }) => {
  await eye(page);
  await mic(page);
  await page.addInitScript(() => localStorage.setItem("ks:mic-hint-hidden", "1"));
  const f = await newBook(osm, page, { what: "слабый планшет" });
  await readyStories(f, 14);
  const scroll = async () => { for (let i = 0; i < 25; i++) { await page.mouse.wheel(0, 160); await page.waitForTimeout(120); } };
  await zamer(osm, page, "Главная сайта, прокрутка", async () => { await page.goto("/"); await expect(page.locator("h1").first()).toBeVisible(); }, scroll);
  await zamer(osm, page, "Книга, прокрутка", async () => { await page.goto(`/f/${f.token}`); await expect(page.locator("h1").first()).toBeVisible(); }, scroll);
  await zamer(osm, page, "Идёт запись", async () => {
    await page.goto(`/record/${f.token}`);
    await page.getByRole("button", { name: "Начать запись" }).click({ timeout: 60_000 });
    await expect(page.getByRole("button", { name: "Готово" })).toBeVisible({ timeout: 20_000 });
  });
});
