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

for (const kak of ["как было", "без анимации", "кадры и без анимации"])
  osmotr(`#2119 ${kak}`, { role: "семья", places: ["mock"] }, async ({ page, osm }) => {
    const bad: string[] = [];
    const N = kak === "как было" ? 6 : 20;
    await osm.step("открытия", async () => {
      for (let i = 0; i < N; i++) {
        const p = await page.context().newPage();
        const release = await holdScripts(p);
        if (kak !== "как было") await p.emulateMedia({ reducedMotion: "reduce" });
        if (kak === "кадры и без анимации") await keepFrames(p);
        const code = p.locator("#community-code");
        let where = "видно";
        try {
          await p.goto(`/checkout/${FIXTURE_FAMILY.access_token}`, { waitUntil: "commit" });
          await expect(async () => {
            await openFold(p, "codes", { early: true });
            await expect(code).toBeVisible({ timeout: 1_000 });
          }).toPass({ timeout: 6_000 });
          where = "ввод";
          await code.fill("РАННИЙ-КОД");
          const apply = p.locator("#community-code + button");
          await expect(apply).toBeDisabled();
          release();
          where = "кнопка";
          await expect(apply).toBeEnabled({ timeout: 10_000 });
          await expect(code).toHaveValue("РАННИЙ-КОД");
        } catch {
          bad.push(`${i}:${where}`);
        }
        release();
        await p.close();
      }
      expect(bad.join(" "), `не вышло ${bad.length} из ${N}`).toBe("");
    });
  });
