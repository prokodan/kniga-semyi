// ВРЕМЕННО (Д6a, #1246) — замер причины падения start-early-input при кеглях 17 px; удалить перед слиянием PR.
// Условия как в e2e/start-early-input.ts: скрипты задержаны, /start уже в HTML. Для трёх вариантов CSS меряем: идут ли кадры
// requestAnimationFrame (check() ждёт «стабильности» по двум кадрам), сдвигается ли галочка «Казахская», какие шрифты в каком
// состоянии, и чем кончается check() без force. Итог — строки «PROBE-1246 {json}» в логе (без текстов семей — только числа).
import { expect, test } from "@playwright/test";
import { holdScripts } from "./support";

const VARIANTS: Record<string, string> = {
  // как в сборке: точечные правила Д6a (17 px у входа и подвала)
  "scoped-17": "",
  // прежняя попытка Д5b: общий сдвиг токенов на телефоне
  "old-global-shift": "@media (max-width:30rem){:root{--text-base:17px;--text-sm:17px}}",
  // прежние кегли у входа (как до всех правок): 12 / 14 / 16 px
  "no-17":
    '@media (max-width:30rem){[data-design="v3"] [data-testid="entry-v3"] .text-xs{font-size:.75rem!important}[data-design="v3"] [data-testid="entry-v3"] .text-sm{font-size:.875rem!important}[data-design="v3"] [data-testid="entry-v3"] .text-base{font-size:1rem!important}}',
};

for (const [variant, css] of Object.entries(VARIANTS)) {
  for (let i = 1; i <= 4; i++) {
    test(`probe ${variant} #${i}`, async ({ page }) => {
      const release = await holdScripts(page);
      try {
        await page.goto("/start", { waitUntil: "commit" });
        const kazakh = page.getByRole("checkbox", { name: "Казахская" });
        await expect(kazakh).toBeVisible();
        if (css) await page.addStyleTag({ content: css });
        const before = await kazakh.boundingBox();
        const m = await page.evaluate(
          () =>
            new Promise<{ frames: number; paints: string[]; fonts: string[]; fontsStatus: string; visibility: string }>((resolve) => {
              let frames = 0;
              const t0 = performance.now();
              const done = () =>
                resolve({
                  frames,
                  paints: performance.getEntriesByType("paint").map((e) => `${e.name}@${Math.round(e.startTime)}`),
                  fonts: [...document.fonts].map((f) => `${f.family}:${f.status}`),
                  fontsStatus: document.fonts.status,
                  visibility: document.visibilityState,
                });
              const tick = () => {
                frames++;
                if (performance.now() - t0 < 2000) requestAnimationFrame(tick);
                else done();
              };
              requestAnimationFrame(tick);
              setTimeout(done, 2600); // кадров нет — не ждём вечно
            }),
        );
        const after = await kazakh.boundingBox();
        const t0 = Date.now();
        let check = "ok";
        try {
          await kazakh.check({ timeout: 6000 });
        } catch (e) {
          check = /Timeout/.test(String(e)) ? "timeout" : `error:${String(e).slice(0, 80)}`;
        }
        console.log(
          `PROBE-1246 ${JSON.stringify({
            project: test.info().project.name,
            variant,
            i,
            ...m,
            shiftY: before && after ? Math.round((after.y - before.y) * 10) / 10 : null,
            y: after ? Math.round(after.y) : null,
            check,
            checkMs: Date.now() - t0,
          })}`,
        );
      } finally {
        release();
      }
    });
  }
}
