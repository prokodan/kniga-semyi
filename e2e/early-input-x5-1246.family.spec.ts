// ВРЕМЕННО (Д6a, #1246) — пять прогонов подряд сценария start-early-input без повторных попыток (в CI retries маскируют сбой).
// Удалить перед слиянием PR: постоянный спек — e2e/start-early-input.family.spec.ts.
import { test } from "@playwright/test";
import { typedBeforeHydration } from "./start-early-input";

test.describe.configure({ retries: 0, mode: "serial" });

for (let i = 1; i <= 5; i++) {
  test(`/start до гидрации, прогон ${i} из 5`, async ({ page }) => {
    await typedBeforeHydration(page, {
      book: `Книга E2E x5 ${test.info().project.name} ${i} ${Date.now().toString(36)}`,
      storyteller: "Бабушка Вера",
      consent: true,
    });
  });
}
