// Ф2: шесть языков на узком телефоне (360 px) — от старта до оплаты: нет прокрутки вбок, кнопок за краем и обрезанных
// подписей, нет строк на чужом письме (кириллица в en / ko / tr, хангыль — везде, кроме ko). Семья рассказывает и читает книгу
// на том же языке. Имя *.center.spec.ts — один проход на iPhone (без повтора на Pixel): ширину задаём сами.
// Всё найденное — одной ошибкой со списком «экран · что · где», текстов семьи там нет.
import { expect, test, type Page } from "@playwright/test";

const LANGS = ["ru", "kk", "ko", "en", "uk", "tr"] as const;
type Lang = (typeof LANGS)[number];
const NAME: Record<Lang, string> = { ru: "Анна", kk: "Айша", ko: "영희", en: "Anna", uk: "Ганна", tr: "Ayşe" };
const BOOK: Record<Lang, string> = { ru: "Книга", kk: "Кітап", ko: "가족", en: "Book", uk: "Книга", tr: "Kitap" };
/** Самоназвания языков — в переключателях и карточке книги они на своём языке. */
const OWN = ["Русский", "Қазақша", "한국어", "Українська", "Корё мар", "고려말"];

async function audit(page: Page, lang: Lang): Promise<string[]> {
  return page.evaluate(
    ({ lang, own }) => {
      const out: string[] = [];
      const W = document.documentElement.clientWidth;
      const over = document.documentElement.scrollWidth - W;
      if (over > 1) out.push(`прокрутка вбок ${over}px`);
      const shown = (el: Element) => {
        const r = el.getBoundingClientRect();
        return el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && r.width > 1 && r.height > 1;
      };
      const at = (el: Element) => el.closest("[data-testid]")?.getAttribute("data-testid") ?? el.tagName.toLowerCase();
      const scrolls = (el: Element) => {
        for (let e = el.parentElement; e && e !== document.body; e = e.parentElement) if (getComputedStyle(e).overflowX !== "visible") return true;
        return false;
      };
      const short = (el: Element) => (el.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 50);
      for (const el of document.querySelectorAll<HTMLElement>("button, a[href], summary, [role=button], [role=tab], select")) {
        if (!shown(el) || el.closest("nextjs-portal, .sr-only")) continue;
        const r = el.getBoundingClientRect();
        const s = getComputedStyle(el);
        if ((r.right > W + 1 || r.left < -1) && !scrolls(el)) out.push(`за краем: ${at(el)} «${short(el)}»`);
        // значок в углу кнопки (📷 у портрета) нарочно выступает за край — это не обрезанная подпись
        const block = s.display !== "inline" && el.tagName !== "SELECT" && !el.querySelector(":scope > [aria-hidden].absolute");
        if (block && (el.scrollWidth > el.clientWidth + 2 || (s.overflowY !== "visible" && el.scrollHeight > el.clientHeight + 2))) out.push(`обрезано: ${at(el)} «${short(el)}»`);
      }
      const cyr = lang === "en" || lang === "ko" || lang === "tr" ? /\p{Script=Cyrillic}{2,}/u : null;
      const han = lang === "ko" ? null : /\p{Script=Hangul}{2,}/u;
      const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        const el = n.parentElement;
        if (!el || el.closest("script, style, noscript, nextjs-portal, option") || !shown(el)) continue;
        // цитата или слово на своём языке помечены lang — это не чужая строка
        const mark = el.closest("[lang]:not(html)")?.getAttribute("lang");
        if (mark && mark !== lang) continue;
        let t = n.textContent ?? "";
        for (const w of own) t = t.split(w).join("");
        if (cyr?.test(t) || han?.test(t)) out.push(`чужие буквы: ${at(el)} «${t.replace(/\s+/g, " ").trim().slice(0, 60)}»`);
      }
      return [...new Set(out)];
    },
    { lang, own: OWN },
  );
}

for (const lang of LANGS) {
  test(`${lang}: путь от старта до оплаты без чужих строк и обрезанных кнопок`, async ({ page, baseURL }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 360, height: 740 });
    await page.context().addCookies([{ name: "ui_locale", value: lang, url: baseURL ?? "http://localhost:3000" }]);
    const res = await page.request.post("/api/families", {
      multipart: { region: "KZ", name: `${BOOK[lang]} ${Date.now().toString(36)}`, storytellerName: NAME[lang], spoken: lang, book: lang, consent: "1" },
    });
    expect(res.status(), `POST /api/families: ${await res.text()}`).toBe(201);
    const token = new URL(((await res.json()) as { url: string }).url, "http://x").pathname.split("/").pop()!;

    const screens: [string, string][] = [
      ["главная", "/"],
      ["цены", "/pricing"],
      ["старт", "/start"],
      ["вход", "/login"],
      ["согласие", `/consent/${token}`],
      ["приветствие", `/record/${token}`],
      ["вопрос", `/record/${token}?welcome=done`],
      ["книга", `/f/${token}`],
      ["имена", `/f/${token}/names`],
      ["древо", `/f/${token}/tree`],
      ["аудиокнига", `/f/${token}/audiobook`],
      ["сказка", `/extras/${token}`],
      ["оплата", `/checkout/${token}`],
      ["тариф и покупки", `/checkout/${token}/plan`],
      ["оплата аудиокниги", `/checkout/${token}/audiobook?add=base&lang=${lang}`],
    ];
    const found: string[] = [];
    for (const [name, path] of screens) {
      const r = await page.goto(path);
      if ((r?.status() ?? 0) >= 500) found.push(`${name}: ответ ${r?.status()}`);
      await page.locator("main, h1").first().waitFor({ timeout: 20_000 });
      await page.waitForLoadState("networkidle", { timeout: 5_000 }).catch(() => undefined);
      found.push(...(await audit(page, lang)).map((x) => `${name}: ${x}`));
      await page.screenshot({ path: `e2e-screens/lang-path/${lang}-${name.replace(/\s+/g, "-")}.jpg`, type: "jpeg", quality: 50 });
    }
    expect(found, `\n${found.join("\n")}\n`).toEqual([]);
  });
}
