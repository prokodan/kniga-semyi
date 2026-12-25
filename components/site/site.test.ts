// S2е (флаг landing_v3): сайт — адреса и метаданные, robots и sitemap, витрина цен, ссылка на голос демо-книги, тексты главной.
import { readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { TOKEN_ROUTES } from "@/lib/security-headers";
import { demoListenPath } from "./demo-voice";
import { makeT } from "@/lib/i18n/translate";
import { faqItems } from "./Landing";
import { faqJsonLd } from "./Faq";
import { fromPrice, siteOffers } from "./offers";
import { absoluteUrl, pageMeta, SITEMAP_PATHS } from "./seo";

vi.mock("server-only", () => ({}));
const FAQ = faqItems(makeT("ru"));
afterEach(() => vi.unstubAllEnvs());

describe("адрес и метаданные", () => {
  it("адрес сайта — из порта Hosting (APP_ORIGIN), canonical относительный, OG с картинкой 1200×630", () => {
    vi.stubEnv("APP_ORIGIN", "https://example.test/");
    expect(absoluteUrl("/")).toBe("https://example.test");
    expect(absoluteUrl("/pricing")).toBe("https://example.test/pricing");
    const m = pageMeta({ title: "Цены", description: "d", path: "/pricing" });
    expect(m.alternates?.canonical).toBe("/pricing");
    expect(String(m.metadataBase)).toBe("https://example.test/");
    expect(m.title).toBe("Цены · Книга семьи");
    expect(m.openGraph).toMatchObject({ siteName: "Книга семьи", images: [{ width: 1200, height: 630 }] });
    expect(m.robots).toBeUndefined();
  });
  it("черновик закрыт от индексации", () => {
    expect(pageMeta({ title: "Оферта", description: "d", path: "/legal/offer", noindex: true }).robots).toEqual({ index: false, follow: false });
  });
});

describe("robots и sitemap", () => {
  it("закрыты все маршруты с токеном и служебные /account, /login; страницы сайта не закрыты", () => {
    vi.stubEnv("FLAGS_ON", "landing_v3");
    const r = robots();
    const rule = Array.isArray(r.rules) ? r.rules[0]! : r.rules;
    const dis = rule.disallow as string[];
    for (const t of TOKEN_ROUTES) expect(dis).toContain(t.replace(/:path\*$/, ""));
    expect(dis).toEqual(expect.arrayContaining(["/account", "/login"]));
    for (const open of ["/", "/pricing", "/centers", "/contacts"]) expect(dis.some((d) => open.startsWith(d) && d !== "/")).toBe(false);
  });
  it("с флагом — карта сайта и четыре страницы; юридические черновики в карте не значатся", () => {
    vi.stubEnv("FLAGS_ON", "landing_v3");
    vi.stubEnv("APP_ORIGIN", "https://example.test");
    expect(robots().sitemap).toBe("https://example.test/sitemap.xml");
    const urls = sitemap().map((s) => s.url);
    expect(urls).toEqual(SITEMAP_PATHS.map((p) => absoluteUrl(p)));
    expect(urls.some((u) => u.includes("/legal/"))).toBe(false);
  });
  it("без флага карта пуста и на неё нет ссылки", () => {
    vi.stubEnv("FLAGS_ON", "none");
    expect(sitemap()).toEqual([]);
    expect(robots().sitemap).toBeUndefined();
  });
});

describe("витрина цен", () => {
  it("payments_v2 выключен — цены, которые берёт экран оплаты сейчас (6 900 / 14 900 / 24 900, печать 39 900 / 59 900)", async () => {
    vi.stubEnv("FLAGS_ON", "landing_v3");
    const o = await siteOffers();
    expect(o.digital.map((x) => x.priceKzt)).toEqual([6_900, 14_900, 24_900]);
    expect(o.print.map((x) => x.priceKzt)).toEqual([39_900, 59_900]);
    expect(o.secondBookPct).toBeNull();
    expect(o.soon.every((x) => x.soon)).toBe(true);
    expect(fromPrice(o)).toBe(6_900);
  });
  it("payments_v2 включён — каталог и прайс S1а (12 900 / 14 900 / 16 900), «скоро» помечено, цены центров не светятся", async () => {
    vi.stubEnv("FLAGS_ON", "landing_v3,payments_v2");
    const o = await siteOffers();
    expect(o.digital.map((x) => x.priceKzt)).toEqual([12_900, 14_900, 16_900]);
    expect(o.print.map((x) => x.priceKzt)).toEqual([39_900, 59_900]);
    expect(o.secondBookPct).toBe(20);
    expect(o.soon.length).toBeGreaterThan(0);
    expect(o.soon.every((x) => x.soon)).toBe(true);
    expect(o.extras.every((x) => !x.soon)).toBe(true);
    expect(JSON.stringify(o)).not.toContain("27900"); // АКНЦ: org_prices, не публичный прайс
    expect(fromPrice(o)).toBe(12_900);
  });
  it("Ф4: в «Скоро» нет того, что уже есть, — древа; перевода — когда казахский включён", async () => {
    for (const base of ["landing_v3", "landing_v3,payments_v2"]) {
      vi.stubEnv("FLAGS_ON", base);
      const off = (await siteOffers()).soon.map((x) => x.title);
      expect(off, base).not.toContain("Семейное древо");
      expect(off, base).toContain("Перевод KZ / EN");
      vi.stubEnv("FLAGS_ON", `${base},lang_kk`);
      const on = (await siteOffers()).soon.map((x) => x.title);
      expect(on, base).toEqual(off.filter((t) => t !== "Перевод KZ / EN"));
    }
  });
});

describe("голос демо-книги", () => {
  const id = "0b1c2d3e-4f50-4a6b-8c7d-9e0f1a2b3c4d";
  it("публичная ссылка /listen/<id>?s=<подпись> без токена семьи", () => {
    const p = demoListenPath(id)!;
    expect(p).toMatch(new RegExp(`^/listen/${id}\\?s=[A-Za-z0-9_-]{16,}$`));
    expect(p).not.toMatch(/token/i);
  });
  it("нет значения или не uuid — ссылки нет", () => {
    expect(demoListenPath(undefined)).toBeNull();
    expect(demoListenPath("  ")).toBeNull();
    expect(demoListenPath("../admin")).toBeNull();
  });
});

describe("тексты главной", () => {
  // I1: тексты главной — в словаре lib/i18n/dict/ru/site.ts (и en/site.ts), компоненты берут их по ключу
  const src = [
    readFileSync(path.join(__dirname, "Landing.tsx"), "utf8"),
    readFileSync(path.join(__dirname, "SiteShell.tsx"), "utf8"),
    readFileSync(path.join(__dirname, "../../lib/i18n/dict/ru/site.ts"), "utf8"),
    readFileSync(path.join(__dirname, "../../lib/i18n/dict/en/site.ts"), "utf8"),
  ].join("\n")
    .replace(/^\s*\/\/.*$/gm, ""); // комментарии разработчика — не тексты для людей
  it("нейтральный бренд: без корейской привязки, без АКНЦ и без конкурсов", () => {
    expect(src).not.toMatch(/корейск|한국|우리|Startup|Nunchi|АКНЦ|Нунчи/i);
    expect(src).toContain("корё-сарам"); // один из примеров
  });
  it("обращение на «вы»", () => {
    expect(src).not.toMatch(/\b(тебе|тебя|твой|твоя|твоё|ты)\b/i);
  });
  it("JSON-LD FAQPage: все вопросы, «<» экранирован", () => {
    const j = faqJsonLd([...FAQ, { q: "x", a: "</script>" }]);
    expect(j).not.toContain("</script>");
    const parsed = JSON.parse(j) as { "@type": string; mainEntity: unknown[] };
    expect(parsed["@type"]).toBe("FAQPage");
    expect(parsed.mainEntity).toHaveLength(FAQ.length + 1);
  });
});
