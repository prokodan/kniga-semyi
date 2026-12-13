// Д3c (флаг design_v3): /listen открывают с любых телефонов — стиль страницы не должен зависеть от того, что старые iPhone
// пропускают (@layer Tailwind, свежие свойства), а запасные значения цветов должны совпадать с токенами app/globals.css.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { LISTEN_THEME_COLOR } from "@/app/listen/_v3/ListenPageStyle";

const ROOT = join(__dirname, "../../..");
const strip = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "");
const GLOBALS = strip(readFileSync(join(ROOT, "app/globals.css"), "utf8"));
const CSS = strip(readFileSync(join(__dirname, "Listen.module.css"), "utf8"));
const token = (name: string) => new RegExp(`${name}:\\s*(#[0-9a-f]{6})\\b`, "i").exec(GLOBALS)?.[1]?.toLowerCase();

describe("/listen v3: обычный CSS для старых iPhone", () => {
  it("без @layer, @property, gap, inset, aspect-ratio и :has()", () => {
    expect(CSS).not.toMatch(/@layer|@property|@container|:has\(|(?<![\w-])(gap|row-gap|column-gap|inset|aspect-ratio)\s*:/);
  });

  it("цвета — только переменные, запасное значение равно токену из globals.css", () => {
    const used = [...CSS.matchAll(/var\((--(?:v3|color)-[a-z-]+),\s*(#[0-9a-f]{6})\)/gi)];
    expect(used.length).toBeGreaterThan(10);
    for (const [, name, fallback] of used) expect(fallback!.toLowerCase(), name).toBe(token(name!));
    // вне var(…) цветов нет
    expect(CSS.replace(/var\(--[a-z0-9-]+,\s*#[0-9a-f]{6}\)/gi, "")).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i);
  });

  it("цвет строки браузера — walnut-deep", () => {
    expect(LISTEN_THEME_COLOR).toBe(token("--v3-walnut-deep"));
  });

  it("кнопка голоса — 96 px (не меньше 72)", () => {
    expect(CSS).toMatch(/\.screen \.play\s*\{[^}]*width:\s*6rem;[^}]*height:\s*6rem;/);
  });
});
