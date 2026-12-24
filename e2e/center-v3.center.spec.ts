// Д4a (флаг design_v3): кабинет центра v3 — телефон 390 (проект iphone, *.center.spec.ts; планшеты — e2e/kiosk-tablet.spec.ts). Вход по PIN,
// сводка, семьи (все и «Архив АКНЦ»), архив, волонтёры: тёмная полоса с memoroots, заголовок Cormorant, медные кнопки,
// семьи карточками; те же вкладки, «Выйти», фильтр демо и действия. Без прокрутки вбок; кнопки ≥ 48 px (на планшете ≥ 64).
// Снимки — e2e-screens/center-v3/<ширина>/. Флаг выключен (e2e «как в проде») — спек пропускается.
import { mkdirSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { centerLogin, E2E_ENV, openCenterPin } from "./support";

const ON = E2E_ENV.FLAGS_ON.split(",").includes("design_v3");
const WALNUT_DEEP = "rgb(33, 27, 24)";
const COPPER = "rgb(156, 85, 48)";

for (const width of [390] as const) {
  test.describe(`кабинет центра v3 ${width}`, () => {
    test.use({ viewport: { width, height: 900 } });
    test.beforeEach(() => test.skip(!ON, "design_v3 выключен"));
    const minTap = width >= 768 ? 64 : 48;

    let n = 0;
    async function screen(page: Page, name: string) {
      await page.waitForLoadState("networkidle").catch(() => undefined);
      n += 1;
      mkdirSync(`e2e-screens/center-v3/${width}`, { recursive: true });
      await page.screenshot({ path: `e2e-screens/center-v3/${width}/${String(n).padStart(2, "0")}-${name}.jpg`, type: "jpeg", quality: 55, fullPage: true });
      const issues = await page.evaluate((min) => {
        const out: string[] = [];
        const sw = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth);
        if (sw > window.innerWidth + 0.5) out.push(`прокрутка вбок: ${sw} > ${window.innerWidth}`);
        for (const el of document.querySelectorAll<HTMLElement>("main button, main a[class*=rounded-button], main nav a")) {
          const r = el.getBoundingClientRect();
          if (r.width === 0 || r.height === 0 || el.closest("summary, details:not([open])")) continue;
          if (r.height < min - 0.5) out.push(`ниже ${min} px: «${el.innerText.trim().slice(0, 30)}» — ${Math.round(r.height)} px`);
        }
        return out;
      }, minTap);
      expect.soft(issues, `${width} · ${name}`).toEqual([]);
    }

    test("вход, сводка, семьи, архив, волонтёры", async ({ page }) => {
      test.setTimeout(120_000);
      n = 0;
      await page.goto("/center");
      await openCenterPin(page); // Ц2: PIN — под свёрнутой строкой, главный вход — почта и код
      await expect(page.getByLabel("PIN центра")).toBeVisible();
      await expect(page.locator("[data-center-v3] img[alt='memoroots']")).toBeVisible();
      await expect(page.getByRole("heading", { level: 1, name: "Кабинет центра" })).toHaveCSS("font-family", /Cormorant/);
      await expect(page.getByRole("button", { name: "Войти", exact: true })).toHaveCSS("background-color", COPPER);
      await screen(page, "pin");

      await centerLogin(page);
      await expect(page.getByText("Минут голоса сохранено", { exact: true })).toBeVisible();
      await expect(page.locator("[data-center-v3] > div").first()).toHaveCSS("background-color", WALNUT_DEEP);
      for (const name of ["Сводка", "Семьи", "Архив АКНЦ", "Волонтёры"]) await expect(page.getByRole("link", { name, exact: true })).toBeVisible();
      await expect(page.getByRole("link", { name: "Сводка", exact: true })).toHaveAttribute("aria-current", "page");
      await expect(page.getByTestId("center-logout")).toBeVisible();
      await expect(page.getByTestId("center-invite-copy")).toHaveCSS("background-color", COPPER);
      await screen(page, "home");

      await page.goto("/center/families");
      await expect(page.getByRole("heading", { name: "Семьи и истории" })).toBeVisible();
      await expect(page.getByText(/Семей: [1-9]/)).toBeVisible();
      await screen(page, "families");

      await page.goto("/center/families?view=archive");
      await expect(page.getByText("Здесь только семьи, которые дали согласие на хранение записей в архиве АКНЦ.")).toBeVisible();
      await expect(page.getByTestId("center-family-book").first()).toHaveAttribute("href", /^\/book\//);
      await screen(page, "families-archive");

      await page.goto("/center/archive");
      await expect(page.getByRole("link", { name: "Открыть книгу" }).first()).toHaveCSS("background-color", COPPER);
      await screen(page, "archive");

      await page.goto("/center/volunteers");
      await expect(page.getByRole("heading", { name: "Волонтёры киоска" })).toBeVisible();
      await expect(page.getByRole("button", { name: "Добавить" })).toBeVisible();
      await screen(page, "volunteers");
    });
  });
}
