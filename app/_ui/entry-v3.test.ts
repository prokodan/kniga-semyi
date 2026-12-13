// Д2d (флаг design_v3): экраны входа v3 — /start, /login, /account. Классы v3 — только токены app/globals.css, кнопки и поля
// ≥ 48 px, текст не мельче 17 px (нет text-xs / text-sm), опасное — цветом danger; каждый экран берёт каркас v3 только при флаге.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ENTRY_V3 } from "./entry-v3";

const ROOT = join(__dirname, "../..");
const CSS = readFileSync(join(ROOT, "app/globals.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const has = (cls: string, c: string) => cls.split(/\s+/).includes(c);
const all = Object.entries(ENTRY_V3) as [string, string][];

describe("классы экранов входа v3", () => {
  it("каждый цвет bg- / text- / border- / accent- — токен из globals.css", () => {
    const NON_COLOR: Record<string, readonly string[]> = {
      text: ["base", "lg", "xl", "2xl", "3xl", "center", "elder", "display-1", "display-2", "eyebrow", "lead", "body-v3"],
      bg: ["transparent"],
      border: ["v3", "t"],
    };
    const bad: string[] = [];
    for (const [key, cls] of all) {
      for (const m of cls.matchAll(/(?<![\w-])(bg|text|border|accent)-([a-z][a-z0-9-]*)(?:\/\d+)?(?![\w-])/g)) {
        const [, kind, name] = m as unknown as [string, string, string];
        if (NON_COLOR[kind]?.includes(name)) continue;
        if (!new RegExp(`--color-${name}:`).test(CSS)) bad.push(`${key}: ${kind}-${name}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it("нет hex, rgb и произвольных значений [..] (кроме has-[:checked])", () => {
    for (const [key, cls] of all) {
      expect(cls.replace("has-[:checked]", ""), key).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|-\[[^\]]*\]/i);
    }
  });

  it("кнопки, поля, выбор и ссылки-действия — не ниже 48 px", () => {
    for (const key of ["primary", "secondary", "danger", "field", "option", "link", "heroBack"] as const) {
      const cls = ENTRY_V3[key];
      expect(["min-h-12", "min-h-14", "min-h-16"].some((c) => has(cls, c)), key).toBe(true);
    }
  });

  it("основная кнопка — медь; опасное — danger; текст на телефоне ≥ 17 px", () => {
    expect(has(ENTRY_V3.primary, "bg-copper")).toBe(true);
    expect(has(ENTRY_V3.danger, "text-danger") && has(ENTRY_V3.danger, "border-danger")).toBe(true);
    expect(has(ENTRY_V3.dangerZone, "border-danger/60") && has(ENTRY_V3.dangerTitle, "text-danger")).toBe(true);
    expect(has(ENTRY_V3.page, "text-body-v3")).toBe(true);
    for (const [key, cls] of all) expect(cls, key).not.toMatch(/(?<![\w-])text-(xs|sm)(?![\w-])/);
  });

  it("первый блок тёмный (орех), формы — светлые (бумага, лён)", () => {
    expect(has(ENTRY_V3.hero, "bg-walnut-deep")).toBe(true);
    expect(has(ENTRY_V3.page, "bg-paper")).toBe(true);
    expect(has(ENTRY_V3.block, "bg-linen")).toBe(true);
  });
});

describe("экраны входа берут каркас v3 только при флаге design_v3", () => {
  const SCREENS = [
    "app/(family)/start/page.tsx",
    "app/(auth)/login/page.tsx",
    "app/(auth)/login/continue/page.tsx",
    "app/account/page.tsx",
    "app/account/security/page.tsx",
    "app/account/books/[id]/page.tsx",
    "app/account/invite/page.tsx",
    "app/account/claim/[token]/page.tsx",
  ];
  it.each(SCREENS)("%s", (file) => {
    const src = readFileSync(join(ROOT, file), "utf8");
    expect(src).toContain("<EntryShellV3");
    expect(src).toContain('flag("design_v3")');
  });
});
