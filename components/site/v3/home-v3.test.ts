// Д2a (#1196, #1197, флаг design_v3): главная v3 — языки только из реестра, цена из каталога, прежние кнопки на месте,
// в разметке и CSS-модуле только токены, движение — только transform / opacity / filter и только без prefers-reduced-motion.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { canBook, canTell, LANG_CODES, LANGUAGES, languagesFor, layerStatus, uiLocales, type LangCode } from "@/lib/i18n/languages";
import { DEFAULT_PRICES, defaultPriceBook, SKUS } from "@/lib/payments/catalog";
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

const STATUS = { on: "ready", beta: "soon", off: "preparing" } as const;

describe("«Языки и культуры» — только реестр языков (#1197)", () => {
  const rows = langRows();

  it("статус чипа = статус слоя реестра: on → есть, beta → скоро, off → готовим", () => {
    for (const r of rows)
      for (const c of r.chips) expect(c.status, `${r.code} ${c.part}`).toBe(STATUS[layerStatus(r.code, PART_LAYER[c.part])]);
    for (const code of LANG_CODES) expect(chipStatus(code, "book")).toBe(STATUS[layerStatus(code, "book")]);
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
    expect(spokenNames().map((l) => l.code)).toEqual(languagesFor("spoken"));
  });

  it("на экране статусы руками не пишутся — только данные langRows()", () => {
    expect(TSX).not.toMatch(/status=["{]\s*["']?(ready|soon|preparing)/);
    expect(TSX).toMatch(/langRows\(\)/);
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
    expect(HOW_SAMPLE.question.length).toBeGreaterThan(5);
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
