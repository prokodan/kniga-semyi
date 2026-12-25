// Ф0: живой сайт глазами постороннего — без входа и на всех языках. Общее для e2e/public-names.family.spec.ts (все флаги) и
// e2e/public-names.prod.spec.ts («как в проде»). Тексты в исходниках сторожит components/site/public-names.test.ts.
import { expect, test, type APIRequestContext, type Page } from "@playwright/test";
import { centerNameIn } from "../lib/centers/public-names";
import { LOCALES } from "../lib/i18n/locales";
import { centerLogin, E2E_ENV } from "./support";

const PAGES = [
  "/", "/pricing", "/centers", "/centers/start", "/contacts", "/start", "/start?country=KZ", "/login", "/gift", "/take", "/listen/none", "/f/none", "/community/none",
  "/legal/privacy", "/legal/consent", "/legal/offer", "/legal/refund", "/center", "/kiosk", "/kiosk/connect", "/net-takoy-stranitsy",
];
const FILES = ["/robots.txt", "/sitemap.xml", "/site.webmanifest", "/api/health"];

/** Всё, что видит человек, поисковик и предпросмотр ссылки: заголовок вкладки, описания, подписи картинок, текст. Без кода страницы. */
const seen = (html: string) => html.replace(/<script\b[\s\S]*?<\/script>/g, " ").replace(/<style\b[\s\S]*?<\/style>/g, " ");

export async function publicPagesAreClean(request: APIRequestContext): Promise<void> {
  const bad: string[] = [];
  for (const locale of LOCALES) {
    await test.step(locale, async () => {
      for (const p of PAGES) {
        const res = await request.get(p, { headers: { cookie: `ui_locale=${locale}`, "accept-language": locale } });
        expect(res.status(), `${p} ${locale}`).toBeLessThan(500);
        const html = await res.text();
        expect(html.length, `${p} ${locale}: страница пустая`).toBeGreaterThan(1000);
        const hit = centerNameIn(seen(html)) ?? /АКНЦ|알마티 고려인 센터/.exec(html)?.[0]; // второе — и в данных страницы
        if (hit) bad.push(`${p} (${locale}): «${hit}»`);
      }
    });
  }
  for (const p of FILES) {
    const hit = centerNameIn(await (await request.get(p)).text());
    if (hit) bad.push(`${p}: «${hit}»`);
  }
  expect(bad).toEqual([]);
}

/** Внутри центра всё на месте: до PIN вкладка без названия, после — с ним, как раньше; старый PIN и адреса те же. */
export async function insideKeepsTheName(page: Page): Promise<void> {
  await test.step("киоск: до PIN — без названия, после — «Киоск АКНЦ»", async () => {
    await page.goto("/kiosk");
    await expect(page).toHaveTitle("Киоск центра · Книга семьи");
    await page.getByLabel("PIN волонтёра").fill(E2E_ENV.KIOSK_PIN);
    await page.getByRole("button", { name: "Войти" }).click();
    await expect(page.getByRole("heading", { name: "Очередь дня" })).toBeVisible();
    await page.goto("/kiosk/queue");
    await expect(page).toHaveTitle("Киоск АКНЦ · Книга семьи");
    await expect(page.getByText(/АКНЦ/).filter({ visible: true }).first()).toBeVisible();
  });
  await test.step("кабинет: прежний вход по /center/aknc и «Кабинет АКНЦ»", async () => {
    await centerLogin(page);
    await expect(page).toHaveTitle("Кабинет АКНЦ · Книга семьи");
    await expect(page.getByText(/АКНЦ/).filter({ visible: true }).first()).toBeVisible();
  });
}

/** Старые ссылки центра открываются. */
export async function oldLinksWork(request: APIRequestContext): Promise<void> {
  for (const p of ["/start?center=akcc", "/start?center=aknc", "/start?pack=koryo", "/?pack=koryo", "/center/aknc"]) {
    expect((await request.get(p)).status(), p).toBe(200);
  }
}
