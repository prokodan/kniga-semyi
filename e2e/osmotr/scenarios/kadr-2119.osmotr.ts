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

type Kak = "как было" | "с кадрами" | "снимок" | "без задержки";
for (const kak of ["как было", "с кадрами", "снимок", "без задержки"] as Kak[])
  osmotr(`#2119 ${kak}`, { role: "семья", places: ["mock"] }, async ({ page, osm }) => {
    const out: string[] = [];
    await osm.step("открытия", async () => {
      for (let i = 0; i < 4; i++) {
        const p = i % 2 ? page : await page.context().newPage(); // чётные — новая вкладка, нечётные — вкладка сценария
        const release = kak === "без задержки" ? () => {} : await holdScripts(p);
        if (kak === "с кадрами" && i < 2) await keepFrames(p);
        const code = p.locator("#community-code");
        let ok = true;
        let why = "";
        try {
          await p.goto(`/checkout/${FIXTURE_FAMILY.access_token}`, { waitUntil: "commit" });
          await expect(async () => {
            await openFold(p, "codes", { early: true });
            if (kak === "снимок") await p.screenshot({ timeout: 2_000 }).catch((e: Error) => (why = `снимок: ${e.message.slice(0, 40)}`));
            await expect(code).toBeVisible({ timeout: 1_000 });
          }).toPass({ timeout: 6_000 });
        } catch {
          ok = false;
        }
        const st = await p.evaluate(() => {
          const w = window as unknown as Record<string, unknown>;
          const el = document.querySelector("#community-code");
          const chain: string[] = [];
          for (let e: Element | null = el; e; e = e.parentElement) {
            const r = e.getBoundingClientRect();
            const c = getComputedStyle(e);
            if (e === el || !r.width || !r.height || c.display === "none" || c.visibility !== "visible" || e.tagName === "DETAILS" || (e as HTMLElement).hidden)
              chain.push(`${e.tagName}${(e as HTMLElement).hidden ? "[hidden]" : ""}${e.hasAttribute("open") ? "[open]" : ""}#${e.id.slice(0, 6)}:${c.display}/${c.visibility}/${Math.round(r.width)}x${Math.round(r.height)}`);
          }
          return `${document.readyState} скрыта=${document.hidden} $RB=${Array.isArray(w.$RB) ? (w.$RB as unknown[]).length : typeof w.$RB} $RT=${typeof w.$RT} vt=${typeof (document as unknown as Record<string, unknown>).startViewTransition} n=${document.querySelectorAll("#community-code").length} ${chain.join(" < ")}`;
        });
        const raf = await p.evaluate(() => Promise.race([new Promise((r) => requestAnimationFrame(() => r("да"))), new Promise((r) => setTimeout(() => r("нет"), 1_000))]));
        out.push(`${i}${ok ? "✓" : "✗"} кадр=${String(raf)} ${why} ${st}`);
        release();
        await p.unrouteAll({ behavior: "ignoreErrors" });
        if (p !== page) await p.close();
      }
      expect(out.join(" ;; "), "замер").toBe("");
    });
  });
