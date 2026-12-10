// D2 «Переплёт»: базовые классы — размеры зон нажатия, одна линия у карточки, тень только по MAIN.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { buttonCls, MAIN } from "./Button";
import { cardCls } from "./Card";
import { groupRowCls } from "./GroupList";

const has = (cls: string, c: string) => cls.split(/\s+/).includes(c);

describe("Button", () => {
  it("≥ 48 px на телефоне, ≥ 64 px в киоске", () => {
    for (const v of ["primary", "secondary", "quiet"] as const) {
      expect(has(buttonCls(v), "min-h-12")).toBe(true);
      expect(has(buttonCls(v, "kiosk"), "min-h-16")).toBe(true); // без «!»: правило button { min-height: 48px } в @layer base (#886)
      expect(buttonCls(v, "kiosk")).not.toContain("!");
    }
  });
  it("тень — только у главного действия (MAIN)", () => {
    expect(has(buttonCls("primary"), "shadow-card")).toBe(false);
    expect(has(buttonCls("primary", "lg", MAIN), "shadow-card")).toBe(true);
  });
  it("у secondary один цвет контура", () => {
    const c = buttonCls("secondary", "md", "", "border-ink");
    expect(has(c, "border-ink")).toBe(true);
    expect(has(c, "border-line")).toBe(false);
  });
});

describe("Card и GroupList", () => {
  it("карточка — линия, радиус 16, без тени", () => {
    const c = cardCls();
    expect(has(c, "rounded-card") && has(c, "border-line")).toBe(true);
    expect(c).not.toContain("shadow");
    expect(has(cardCls("paper", "md", "", "border-jade/40"), "border-line")).toBe(false);
  });
  it("строка списка ≥ 56 px", () => {
    expect(has(groupRowCls(), "min-h-14")).toBe(true);
  });
});

describe("токены", () => {
  const css = readFileSync(new URL("../../app/globals.css", import.meta.url), "utf8");
  it("muted ~5:1, радиус карточки 16 px", () => {
    expect(css).toContain("--color-muted: #6e645c");
    expect(css).toContain("--radius-card: 1rem");
  });
  it("анимации только при prefers-reduced-motion: no-preference", () => {
    expect(css).toMatch(/@media \(prefers-reduced-motion: no-preference\)\s*{[\s\S]*animation: page-in 180ms/);
  });
});
