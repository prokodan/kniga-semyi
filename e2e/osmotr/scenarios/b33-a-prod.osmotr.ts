// Б3-3: флаги «как в проде» — 7-02, 7-03, 7-107, 7-108, 10-05, 10-12, 10-29, 10-51, 10-54, 10-59, 10-85, 10-95.
import { test, type Page } from "@playwright/test";
import { byPin, db, expect, must, seen, where } from "../b33";
import { osmotr } from "../stand";

test.describe.configure({ mode: "default" });

const flat = (s: string) => s.replace(/\s+/g, " ").trim();
const menu = async (p: Page) => {
  await p.goto("/admin");
  // 3А: меню — над страницей; все пункты лежат в «Меню» и тогда, когда видны только разделы
  return flat((await p.locator("[data-testid=admin-menu] li a, main a").evaluateAll((l) => l.map((a) => a.textContent ?? ""))).join(" | "));
};

osmotr("7-02 / 7-03 / 7-107 / 7-108 Центры с выключенным флагом", { role: "гость" }, async ({ page, osm }) => {
  await osm.check("/centers", async () => {
    osm.note(`${await where(page, "/centers")}: ${await seen(page, "main", 600)}`);
  });
  await osm.check("Адреса центров закрыты, /center — как раньше", async () => {
    for (const path of ["/centers/start", "/center/example", "/center/setup", "/center/books", "/center/elders", "/center/links", "/center/balance", "/center/settings/people", "/center/settings/tablets", "/center/log", "/center/leave", "/center/help", "/gift/b33-net", "/community/b33-net", "/take/b33-net", "/center/join/b33-net"]) osm.note(`${path}: ${await where(page, path)}`);
  });
  await osm.check("/center: вход", async () => {
    osm.note(`${await where(page, "/center")}: ${await seen(page, "main", 300)}`);
  });
  await osm.check("/kiosk: вход", async () => {
    osm.note(`${await where(page, "/kiosk")}: ${await seen(page, "body", 300)}`);
  });
});

osmotr("10-05 / 10-12 Админка без личных аккаунтов", { role: "гость" }, async ({ page, osm }) => {
  await osm.check("Разделы по адресу без входа → пульт с PIN", async () => {
    for (const path of ["/admin/families", "/admin/ai", "/admin/quality", "/admin/voice", "/admin/reviews", "/admin/centers", "/admin/staff", "/admin/providers", "/admin/log", "/admin/promo", "/admin/feedback", "/admin/mail-preview"]) osm.note(`${path}: ${await where(page, path)}`);
    await page.goto("/admin");
    osm.note(`вход: ${await seen(page, "main", 300)}; «Войти кодом на почту»: ${await page.getByText("Войти кодом на почту").count()}`);
    expect(await page.getByText("Войти кодом на почту").count()).toBe(0);
  });
  await osm.check("10-12: поддельная cookie предпросмотра", async () => {
    const look = async () => {
      await page.goto("/");
      return page.evaluate(() => `${document.documentElement.className}|${JSON.stringify(document.documentElement.dataset)}|${document.body.className}|${getComputedStyle(document.body).backgroundColor}`);
    };
    const was = await look();
    // верный вид, чужая подпись
    const forged = `v1.${Buffer.from(JSON.stringify({ f: ["design_v3", "landing_v3"], s: "b33", e: Date.now() + 86_400_000 })).toString("base64url")}.${"A".repeat(43)}`;
    const u = new URL(page.url());
    for (const name of ["ks_preview", "ks_design", "preview", "design_v3", "design_preview"]) for (const value of ["1", "design_v3", forged]) await page.context().addCookies([{ name, value, domain: u.hostname, path: "/" }]);
    expect(await look()).toBe(was);
    osm.note("вид не изменился");
  });
});

osmotr("10-29 / 10-51 / 10-54 / 10-59 / 10-85 / 10-95 Админка: выключенные разделы", { role: "оператор" }, async ({ page, osm }) => {
  const p = await byPin(osm, "/admin");
  await osm.check("Меню", async () => {
    const m = await menu(p);
    osm.note(m);
    expect(m).toContain("Все семьи");
    for (const off of ["Все центры", "Заявки", "Просьбы «уберите меня»", "Примеры для проверки", "Готовность"]) expect(m, off).not.toContain(off);
  }, { page: p });
  await osm.check("10-29: фильтры семей", async () => {
    await p.goto("/admin/families");
    osm.note(flat((await p.locator("main form select option, main nav a, main form label").allInnerTexts()).join(" | ")).slice(0, 500));
    await expect(p.locator("main")).toContainText("Киоск АКНЦ");
  }, { page: p });
  for (const path of ["/admin/rod-requests", "/admin/centers", "/admin/centers/invoices", "/admin/centers/help", "/admin/quality", "/admin/quality/bank", "/admin/quality/checks", "/admin/languages", "/admin/languages/sandbox", "/admin/promo", "/admin/reviews"]) {
    await osm.check(path, async () => {
      osm.note(`${await where(p, path)}: ${await seen(p, "body", 260)}; кнопок: ${await p.locator("main button").count()}`);
    }, { page: p });
  }
  await osm.check("10-51: оплата без поля промокода", async () => {
    const s = await osm.start({ what: "Промо выкл", page });
    await must("промо", db().from("families").select("id").eq("id", s.id).single());
    await page.goto(`/checkout/${s.token}`);
    osm.note(`${await seen(page, "main", 500)}`);
    osm.note(`слов «промокод»: ${await page.getByText(/промокод/i).count()}`);
    expect(await page.getByText(/промокод/i).count()).toBe(0);
  });
  await osm.check("10-51: ссылка /checkout/promo/код", async () => {
    osm.note(`${await where(page, "/checkout/promo/B33NET")}: ${await seen(page, "body", 200)}`);
  });
});
