// #2119, ветка на выброс: 20 открытий оплаты при задержанных скриптах — как было и с подстраховкой кадров.
import { type Page } from "@playwright/test";
import { FIXTURE_FAMILY } from "@/fixtures/sample/family";
import { openFold } from "../../plan-shop";
import { holdScripts } from "../../support";
import { expect, osmotr } from "../stand";

async function keepFrames(page: Page) {
  await page.addInitScript(() => {
    const frame = window.requestAnimationFrame.bind(window);
    const cancel = window.cancelAnimationFrame.bind(window);
    const late = new Map<number, number>();
    window.requestAnimationFrame = (cb) => {
      const id = frame((t) => {
        window.clearTimeout(late.get(id));
        if (late.delete(id)) cb(t);
      });
      late.set(id, window.setTimeout(() => late.delete(id) && cb(performance.now()), 100));
      return id;
    };
    window.cancelAnimationFrame = (id) => {
      window.clearTimeout(late.get(id));
      late.delete(id);
      cancel(id);
    };
  });
}

for (const novoe of [false, true])
  osmotr(`#2119 ${novoe ? "с кадрами" : "как было"}`, { role: "семья", places: ["mock"] }, async ({ page, osm }) => {
    const bad: number[] = [];
    await osm.step("20 открытий", async () => {
      for (let i = 0; i < 20; i++) {
        const p = await page.context().newPage();
        const release = await holdScripts(p);
        if (novoe) await keepFrames(p);
        const code = p.locator("#community-code");
        try {
          await p.goto(`/checkout/${FIXTURE_FAMILY.access_token}`, { waitUntil: "commit" });
          await expect(async () => {
            await openFold(p, "codes", { early: true });
            await expect(code).toBeVisible({ timeout: 1_000 });
          }).toPass({ timeout: 8_000 });
          await code.fill("РАННИЙ-КОД");
          release();
          await expect(p.locator("#community-code + button")).toBeEnabled({ timeout: 10_000 });
          await expect(code).toHaveValue("РАННИЙ-КОД");
        } catch {
          bad.push(i);
        }
        release();
        await p.close();
      }
      expect(bad.length, `не открылось раз из 20: ${bad.length} (${bad.join(",")})`).toBe(0);
    });
  });
