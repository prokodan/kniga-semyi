// ВРЕМЕННО (#1220): идут ли кадры (requestAnimationFrame) в WebKit, пока скрипты страницы задержаны. Удалить до PR.
import { expect, test } from "@playwright/test";
import { holdScripts } from "./support";

test("diag", async ({ page }) => {
  const release = await holdScripts(page);
  await page.goto("/start", { waitUntil: "commit" });
  await expect(page.getByLabel("Как назовём книгу?")).toBeVisible();
  const probe = () =>
    page.evaluate(
      () =>
        new Promise<string>((resolve) => {
          const t = performance.now();
          const state = (raf: number | null) =>
            resolve(
              JSON.stringify({
                raf,
                ready: document.readyState,
                fonts: document.fonts.status,
                paint: performance.getEntriesByType("paint").length,
                sheets: Array.from(document.querySelectorAll<HTMLLinkElement>("link[rel=stylesheet]")).map((l) => (l.sheet ? 1 : 0)).join(""),
              }),
            );
          const timer = setTimeout(() => state(null), 3000);
          requestAnimationFrame(() => {
            clearTimeout(timer);
            state(Math.round(performance.now() - t));
          });
        }),
    );
  const first = await probe();
  const box = page.getByRole("checkbox", { name: "Казахская" });
  let plain = "ok";
  await box.check({ timeout: 5_000 }).catch(() => (plain = "timeout"));
  let forced = "-";
  if (plain !== "ok") {
    forced = "ok";
    await box.check({ force: true, timeout: 5_000 }).catch((e: Error) => (forced = e.message.split("\n")[0]!));
  }
  console.log(`DIAG plain=${plain} forced=${forced} checked=${await box.isChecked()} first=${first} after=${await probe()}`);
  release();
});
