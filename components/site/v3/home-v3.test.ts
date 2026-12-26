// Д2a (#1196, флаг design_v3): главная v3 — языки только из флагов и реестра (Ф4), цена из каталога, прежние кнопки на месте,
// в разметке и CSS-модуле только токены, движение — только transform / opacity / filter и только без prefers-reduced-motion.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { FlagName } from "@/lib/flags/registry";
import { LANGUAGES } from "@/lib/i18n/languages";
import { storyAndBookLangs } from "@/lib/i18n/story-and-book";
import { translate } from "@/lib/i18n/translate";
import { DEFAULT_PRICES, defaultPriceBook, SKUS } from "@/lib/payments/catalog";
import { LOCALES } from "@/lib/i18n/locales";
import { HERO_QUOTES, heroQuotes, homeLangCards, homeLangs, HOW_SAMPLE, minBookKzt } from "./home-v3";

const ROOT = join(__dirname, "../../..");
const read = (f: string) => readFileSync(join(__dirname, f), "utf8");
const strip = (src: string) => src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const TSX = strip(read("HomeV3.tsx"));
const CSS = strip(read("HomeV3.module.css"));
// шапка и подвал общие для всего сайта (#1219) — прежние ссылки главной живут там
const HEADER = strip(read("../../ui/v3/SiteHeaderV3.tsx"));
const FOOTER = strip(read("../../ui/v3/SiteFooterV3.tsx"));
const GLOBALS = readFileSync(join(ROOT, "app/globals.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

const all = () => true;
const none = () => false;
const only =
  (...names: FlagName[]) =>
  (f: FlagName) =>
    names.includes(f);

describe("блок «Языки» (Ф4): где включены и рассказ, и книга", () => {
  const codes = (on: (f: FlagName) => boolean) => homeLangs(on).map((l) => l.code);
  const block4 = (on: (f: FlagName) => boolean) => homeLangCards(homeLangs(on)).map((c) => c.text);
  const but = (off: FlagName) => (f: FlagName) => f !== off;

  it("все флаги — шесть языков своими названиями, в порядке реестра; корё мар отдельно не пишем", () => {
    const all6 = homeLangs(all);
    expect(all6.map((l) => l.code).sort()).toEqual(["en", "kk", "ko", "ru", "tr", "uk"]);
    expect(all6.map((l) => l.code)).toEqual(storyAndBookLangs(all));
    expect(Object.fromEntries(all6.map((l) => [l.code, l.name]))).toEqual({ ru: "Русский", kk: "Қазақша", ko: "한국어", en: "English", uk: "Українська", tr: "Türkçe" });
    expect(all6.map((l) => l.name)).not.toContain(LANGUAGES.koryo.native);
  });

  it("нет одной половины — языка в списке нет: рассказ без книги, книга без рассказа", () => {
    expect(codes(none)).toEqual(["ru"]);
    expect(codes(only("spoken_kk", "interview_lang_full"))).toEqual(["ru"]);
    expect(codes(only("lang_kk", "book_any_lang", "lang_tr"))).toEqual(["ru"]);
    expect(codes(but("lang_tr"))).not.toContain("tr");
    expect(codes(but("spoken_uk"))).not.toContain("uk");
    expect(codes(only("lang_kk", "spoken_kk", "interview_lang_full"))).toEqual(["ru", "kk"]);
  });

  it("в разметке — заголовок, названия, «включён» и карточки: без вводных слов, таблиц, вкладок, чипов и «скоро»", () => {
    const block = TSX.slice(TSX.indexOf('id="langs"'), TSX.indexOf('aria-labelledby="inside-title"'));
    expect([...block.matchAll(/\bt\("([^"]+)"\)/g)].map((m) => m[1])).toEqual(["v3home.langs.title", "v3home.langs.on"]);
    expect(block).not.toMatch(/eyebrow=|lead=|<table|role="tab|overflow-|LangStatusChip/);
    expect(TSX).toMatch(/homeLangs\(/);
    expect(LOCALES.map((l) => translate(l, "v3home.langs.title"))).toEqual(expect.arrayContaining(["Языки", "Тілдер", "언어", "Languages", "Мови", "Diller"]));
  });

  it("четыре карточки под списком — на каждом языке; украинские и турецкие традиции — только когда оба языка включены", () => {
    expect(block4(all)).toEqual(["v3home.langs.1.text", "v3home.langs.2.all", "v3home.langs.3.text", "v3home.langs.4.text"]);
    for (const on of [none, but("spoken_uk"), but("lang_tr")]) expect(block4(on)[1]).toBe("v3home.langs.2.text");
    expect(translate("ru", "v3home.langs.2.text")).not.toMatch(/Святвечер|байрам/);
    // общая главная нейтральна (e2e/start-v2, e2e/site): «корейск…» на ней нет — языки зовём их именами из списка
    for (const c of homeLangCards(homeLangs(all))) expect(translate("ru", c.text)).not.toMatch(/корейск|우리/i);
    for (const l of LOCALES)
      for (const c of homeLangCards(homeLangs(all))) {
        if (l !== "ru") expect(translate(l, `v3home.langs.${c.n}.title`), l).not.toBe(translate("ru", `v3home.langs.${c.n}.title`));
        // коротко: текст карточки — не длиннее 160 знаков
        expect(translate(l, c.text).length, `${l} ${c.text}`).toBeLessThanOrEqual(160);
      }
  });

  it("обратный перевод обещаем ровно там, где он есть: с русского на казахский и корейский", () => {
    // правило конвейера: поменяется — менять и карточку
    const job = readFileSync(join(ROOT, "lib/book/assemble/job.ts"), "utf8");
    expect(job).toContain('return from === "ru" && (to === "ko" || to === "kk");');
    expect(translate("ru", "v3home.langs.4.text")).toMatch(/на Қазақша и 한국어 .*обратно на русский/);
  });

  it("цитаты первого экрана: три языка — только когда включены все три, иначе одна русская", () => {
    expect(heroQuotes(homeLangs(all)).map((q) => q.lang)).toEqual(["ru", "kk", "ko"]);
    expect(heroQuotes(homeLangs(none)).map((q) => q.lang)).toEqual(["ru"]);
    expect(heroQuotes(homeLangs(but("spoken_kk"))).map((q) => q.lang)).toEqual(["ru"]);
  });

  it("«скоро» на главной нет: без демо-книги место примера голоса пустое", () => {
    const LANDING = strip(read("../Landing.tsx"));
    for (const src of [TSX, LANDING]) expect(src).not.toMatch(/\.soon\b|скоро/);
  });
});

describe("цена на главной — из каталога", () => {
  it("«книга от» — самая низкая цена книги, которая продаётся", () => {
    const books = SKUS.filter((s) => s.kind === "book" && s.status === "sellable").map((s) => DEFAULT_PRICES[s.id]!);
    expect(minBookKzt(defaultPriceBook())).toBe(Math.min(...books));
  });
  it("ничего не продаётся — цифры нет", () => {
    const book = defaultPriceBook();
    expect(minBookKzt({ ...book, active: Object.fromEntries(Object.keys(book.active).map((k) => [k, false])) })).toBeNull();
  });
  it("цифр в тексте нет — только подстановка {price}", () => {
    expect(TSX).toMatch(/v3home\.price\.line", \{ price: formatKzt\(bookFromKzt\) \}/);
  });
});

describe("образцы и прежние действия главной", () => {
  it("вопрос — настоящий из банка, номер и название главы — из блоков карты жизни", () => {
    for (const l of LOCALES) expect(HOW_SAMPLE.question[l]?.length, l).toBeGreaterThan(5); // Ф2: на языке страницы
    expect(HOW_SAMPLE.chapterNo).toBe(2);
    expect(HOW_SAMPLE.blockRu).toBe("Детство");
    expect(HERO_QUOTES.map((q) => q.lang)).toEqual(["ru", "kk", "ko"]);
  });
  it("кнопки и ссылки прежней главной — те же подписи и адреса (опись e2e/ui-inventory)", () => {
    for (const k of ['t("home.cta")', 't("home.final.cta")', 't("home.price.link")', 't("home.voice.listen")', 'data-testid="demo-listen"']) expect(TSX).toContain(k);
    expect(TSX).toMatch(/<SiteHeaderV3 loginHref=\{loginHref\} \/>/);
    expect(TSX).toContain("<SiteFooterV3 />");
    for (const k of ['"brand"', 't("site.create")', 't("site.login")']) expect(HEADER).toContain(k);
    for (const k of ["site.nav.pricing", "site.nav.centers", "site.nav.contacts", "site.footer.offer", "site.footer.refund", "site.footer.privacy"])
      expect(FOOTER).toContain(`label: "${k}"`);
  });
});

describe("только токены и правильное движение", () => {
  it("нет hex и rgb в разметке и CSS-модуле", () => {
    for (const src of [TSX, CSS]) expect(src).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
  });

  it("каждый цвет bg- / text- / border- / fill- / divide- в разметке — токен globals.css", () => {
    const NON_COLOR: Record<string, readonly string[]> = {
      text: ["base", "sm", "lg", "xl", "2xl", "3xl", "4xl", "center", "display-1", "display-2", "eyebrow", "lead", "body-v3"],
      bg: [],
      border: ["t"],
      fill: [],
      divide: ["y"],
    };
    const bad: string[] = [];
    for (const m of TSX.matchAll(/(?<![\w-])(bg|text|border|fill|divide)-([a-z][a-z0-9-]*)(?:\/\d+)?(?![\w-])/g)) {
      const [, kind, name] = m as unknown as [string, string, string];
      if (NON_COLOR[kind]?.includes(name)) continue;
      if (!new RegExp(`--color-${name}:`).test(GLOBALS)) bad.push(`${kind}-${name}`);
    }
    expect(bad).toEqual([]);
  });

  it("в CSS-модуле цвета — только переменные v3", () => {
    const vars = [...CSS.matchAll(/var\((--[a-z0-9-]+)\)/g)].map((m) => m[1]);
    expect(vars.length).toBeGreaterThan(0);
    for (const v of vars) expect(v).toMatch(/^--v3-/);
  });

  it("keyframes двигают только transform / opacity / filter", () => {
    const frames = [...CSS.matchAll(/@keyframes\s+[\w-]+\s*\{((?:[^{}]*\{[^{}]*\})*)\s*\}/g)].map((m) => m[1] ?? "");
    expect(frames.length).toBeGreaterThan(8);
    const props = new Set(frames.flatMap((f) => [...f.matchAll(/([a-z-]+)\s*:/g)].map((m) => m[1])));
    expect([...props].sort()).toEqual(["filter", "opacity", "transform"]);
  });

  it("анимации — только внутри prefers-reduced-motion: no-preference; появление — под @supports view()", () => {
    const start = CSS.indexOf("@media (prefers-reduced-motion: no-preference)");
    expect(start).toBeGreaterThan(0);
    const outside = CSS.slice(0, start).replace(/@keyframes\s+[\w-]+\s*\{(?:[^{}]*\{[^{}]*\})*\s*\}/g, "");
    expect(outside).not.toMatch(/animation(-name|-timeline)?\s*:/);
    expect(CSS.slice(start)).toMatch(/@supports \(animation-timeline: view\(\)\)/);
    // переходы в разметке — только с motion-safe
    expect(TSX.match(/(?<!motion-safe:)transition-/g)).toBeNull();
  });

  it("изображения — next/image из public/brand", () => {
    expect(TSX).toMatch(/import Image from "next\/image"/);
    expect(TSX).not.toMatch(/<img\b/);
    for (const m of TSX.matchAll(/src="([^"]+)"/g)) expect(m[1]).toMatch(/^\/brand\//);
  });
});
