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
  let n = 0;
  await zamer(osm, page, "Идёт запись", async () => {
    const g = await newBook(osm, page, { what: `планшет запись ${++n}` });
    await page.goto(`/record/${g.token}`);
    await page.getByRole("button", { name: "Начать запись" }).click({ timeout: 40_000 });
    await expect(page.getByRole("button", { name: "Готово" })).toBeVisible({ timeout: 20_000 });
  });
});

/** Сколько мс в секунду уходит на отрисовку (растр, сборка кадра) вне главного потока. Программная отрисовка: сравнивать только между собой. */
async function risuet(page: Page): Promise<Record<string, number>> {
  const b = page.context().browser()!;
  await b.startTracing(page, { categories: ["cc", "viz", "gpu", "blink", "devtools.timeline", "disabled-by-default-devtools.timeline"] });
  await page.waitForTimeout(4000);
  const { traceEvents } = JSON.parse((await b.stopTracing()).toString()) as { traceEvents: { name: string; ph: string; dur?: number }[] };
  const sum: Record<string, number> = {};
  for (const e of traceEvents) if (e.ph === "X" && e.dur && /^(RasterTask|Paint|PrePaint|UpdateLayoutTree|Layout|RunTask|Display::DrawAndSwap|SkiaRenderer::.*|DirectRenderer::DrawFrame|SoftwareRenderer::.*|ImageDecodeTask)$/.test(e.name)) sum[e.name] = (sum[e.name] ?? 0) + e.dur / 4000;
  return Object.fromEntries(Object.entries(sum).map(([k, v]) => [k, Math.round(v * 10) / 10]).filter(([, v]) => (v as number) >= 0.5));
}

osmotr("Слабый планшет: цена бесконечных анимаций", { role: "волонтёр", timeoutMin: 12 }, async ({ page, osm }) => {
  const c = await center(osm, page, "Цена анимаций");
  const { page: k } = await tablet(osm, c.org);
  await mic(page);
  await page.addInitScript(() => localStorage.setItem("ks:mic-hint-hidden", "1"));
  const steps: [string, Page, () => Promise<unknown>][] = [
    ["Киоск: главный", k, () => k.goto("/kiosk")],
    ["Киоск: заставка", k, async () => { await k.goto("/kiosk?idle=2"); await expect(k.getByTestId("kiosk-idle")).toBeVisible({ timeout: 30_000 }); }],
    ["Главная сайта", page, () => page.goto("/")],
    ["Для центров", page, () => page.goto("/centers")],
    ["Идёт запись", page, async () => {
      const g = await newBook(osm, page, { what: `цена ${Date.now() % 100000}` });
      await page.goto(`/record/${g.token}`);
      await page.getByRole("button", { name: "Начать запись" }).click({ timeout: 40_000 });
      await expect(page.getByRole("button", { name: "Готово" })).toBeVisible({ timeout: 20_000 });
    }],
  ];
  for (const [name, p, open] of steps)
    for (const mode of ["no-preference", "reduce"] as const)
      for (const raz of [1, 2])
        await osm.check(`${name} · ${mode === "reduce" ? "меньше движения" : "обычно"} · раз ${raz}`, async () => {
          await p.emulateMedia({ reducedMotion: mode });
          await open();
          await p.waitForTimeout(2000);
          osm.note(`ЦЕНА ${JSON.stringify({ n: name, rezhim: mode === "reduce" ? "меньше" : "обычно", raz, ms_v_sekundu: await risuet(p) })}`);
        }, { page: p, shot: false });
});
