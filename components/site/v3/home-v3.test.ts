// Д2a (#1196, #1197, флаг design_v3): главная v3 — языки только из реестра, цена из каталога, прежние кнопки на месте,
// в разметке и CSS-модуле только токены, движение — только transform / opacity / filter и только без prefers-reduced-motion.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { FlagName } from "@/lib/flags/registry";
import { canBook, canTell, LANG_CODES, LANGUAGES, languagesFor, layerStatus, uiLocales, type LangCode } from "@/lib/i18n/languages";
import { bookLangAllowed } from "@/lib/pipeline/langs";
import { DEFAULT_PRICES, defaultPriceBook, SKUS } from "@/lib/payments/catalog";
import { LOCALES } from "@/lib/i18n/locales";
import { chipStatus, HERO_QUOTES, HOW_SAMPLE, langRows, minBookKzt, PART_LAYER, spokenNames } from "./home-v3";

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
const chip = (code: LangCode, part: "story" | "book" | "ui", on: (f: FlagName) => boolean) => langRows(on).find((r) => r.code === code)?.chips.find((c) => c.part === part)?.status;

describe("«Языки и культуры» — только реестр языков (#1197)", () => {
  const rows = langRows(all);

  it("#1969: слой открыт и продаётся (on или beta с включённым флагом) → есть; флаг выключен → скоро; off → готовим", () => {
    for (const code of LANG_CODES)
      for (const layer of Object.values(PART_LAYER)) {
        const status = layerStatus(code, layer);
        expect(chipStatus(code, layer, all), `${code} ${layer}, флаги есть`).toBe(status === "off" ? "preparing" : "ready");
        expect(chipStatus(code, layer, none), `${code} ${layer}, флагов нет`).toBe({ on: "ready", beta: "soon", off: "preparing" }[status]);
      }
  });

  it("#1969: «есть» у книги — ровно тогда, когда этот язык можно купить", () => {
    const sets: FlagName[][] = [[], ["lang_kk"], ["book_any_lang"], ["lang_tr"], ["book_any_lang", "lang_tr"], ["lang_kk", "book_any_lang", "lang_tr"]];
    for (const names of sets) {
      const on = only(...names);
      const flags = { kk: on("lang_kk"), any: on("book_any_lang"), tr: on("lang_tr") };
      for (const code of LANG_CODES) if (canBook(code)) expect(chip(code, "book", on) === "ready", `${code}: ${names.join(" ")}`).toBe(bookLangAllowed(code, flags));
    }
  });

  it("#1969: язык самой страницы не «скоро»; турецкому интерфейсу нужны оба флага", () => {
    expect(chip("en", "ui", only("i18n_v1"))).toBe("ready");
    expect(chip("tr", "ui", only("i18n_v1"))).toBe("soon");
    expect(chip("tr", "ui", only("i18n_v1", "lang_tr"))).toBe("ready");
  });

  it("чип есть, если слой открыт (canTell / canBook / переключатель) или по нему заведена работа; иначе чипа нет", () => {
    const ui = uiLocales() as readonly string[];
    for (const code of LANG_CODES) {
      const row = rows.find((r) => r.code === code);
      const parts = new Set(row?.chips.map((c) => c.part) ?? []);
      const layers = LANGUAGES[code].layers as unknown as Record<string, { status: string; issues?: readonly number[] }>;
      const planned = (l: string) => (layers[l]?.issues?.length ?? 0) > 0;
      expect(parts.has("story"), `${code} story`).toBe(canTell(code) || planned("spoken"));
      expect(parts.has("book"), `${code} book`).toBe(canBook(code) || planned("book"));
      expect(parts.has("ui"), `${code} ui`).toBe(ui.includes(code) || layers.ui?.status !== "off" || planned("ui"));
    }
  });

  it("порядок и названия — как в реестре; корё мар без книги и интерфейса (не язык книги, работы нет)", () => {
    expect(rows.map((r) => r.code)).toEqual(LANG_CODES.filter((c) => rows.some((r) => r.code === c)));
    for (const r of rows) expect(r.name).toBe(LANGUAGES[r.code as LangCode].native);
    expect(rows.find((r) => r.code === "ru")?.chips).toEqual([
      { part: "story", status: "ready" },
      { part: "book", status: "ready" },
      { part: "ui", status: "ready" },
    ]);
    expect(rows.find((r) => r.code === "koryo")?.chips.map((c) => c.part)).toEqual(["story"]);
  });

  it("строка «Рассказ: …» первого экрана — языки рассказа из реестра", () => {
    expect(spokenNames(all).map((l) => l.code)).toEqual(languagesFor("spoken"));
  });

  it("#1969: первый экран и таблица не спорят: названы те языки, у которых «Рассказ» — есть", () => {
    for (const on of [all, none, only("spoken_kk"), only("spoken_en", "spoken_tr")])
      expect(spokenNames(on).map((l) => l.code)).toEqual(
        langRows(on)
          .filter((r) => r.chips.some((c) => c.part === "story" && c.status === "ready"))
          .map((r) => r.code),
      );
  });

  it("на экране статусы руками не пишутся — только данные langRows()", () => {
    expect(TSX).not.toMatch(/status=["{]\s*["']?(ready|soon|preparing)/);
    expect(TSX).toMatch(/langRows\(\w+\)/);
    expect(TSX).toMatch(/<LangStatusChip[^>]*status=\{c\.status\}/);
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
