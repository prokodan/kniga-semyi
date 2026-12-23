// Д1a (#1196, флаг design_v3): базовые компоненты v3 и токены. Кнопки ≥ 48 px, основная — медь; в компонентах только токены
// app/globals.css (ни hex, ни style, ни произвольных значений, ни цветов палитры Tailwind); значения v3 — только под
// data-design="v3", старые токены не тронуты; свои шрифты — woff2 с font-display: swap.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { envFlags, isOn } from "@/lib/flags/core";
import { FLAGS } from "@/lib/flags/registry";
import { buttonCls } from "./Button";
import { cardCls } from "./Card";
import { eyebrowCls } from "./Eyebrow";
import { chipCls, statusTextCls } from "./LangStatusChip";
import { headingCls } from "./SectionHeading";
import { NAV_CLS } from "./SiteHeaderV3";

const ROOT = join(__dirname, "../../..");
const RAW_CSS = readFileSync(join(ROOT, "app/globals.css"), "utf8");
const CSS = RAW_CSS.replace(/\/\*[\s\S]*?\*\//g, "");
const has = (cls: string, c: string) => cls.split(/\s+/).includes(c);

/** Содержимое блока, который начинается с header (по скобкам). */
function blockOf(src: string, header: string): string {
  const start = src.indexOf(header);
  if (start === -1) return "";
  let i = src.indexOf("{", start);
  const from = i + 1;
  for (let depth = 0; i < src.length; i++) {
    if (src[i] === "{") depth++;
    else if (src[i] === "}" && --depth === 0) return src.slice(from, i);
  }
  return "";
}

const V3_BLOCK = blockOf(CSS, '[data-design="v3"]');

describe("флаг design_v3", () => {
  it("в реестре; в Production без FLAGS_ON выключен, на превью включён; всем — окружением, семье — labs", () => {
    expect(FLAGS.design_v3.issue).toBe(1196);
    expect(FLAGS.design_v3.scope).toBeUndefined(); // Д5c: в /admin/families есть кнопка «включить семье»
    expect(isOn("design_v3", envFlags("production", undefined), { labs: ["design_v3"] })).toBe(true);
    expect(FLAGS.design_v3.everyone).toBeUndefined();
    expect(isOn("design_v3", envFlags("production", undefined))).toBe(false);
    expect(isOn("design_v3", envFlags("production", "none"))).toBe(false);
    expect(isOn("design_v3", envFlags("preview", "*"))).toBe(true);
  });
});

describe("кнопка v3", () => {
  it("≥ 48 px, крупная 56, киоск 64 — на светлом и тёмном", () => {
    for (const v of ["primary", "secondary"] as const)
      for (const t of ["light", "dark"] as const) {
        expect(has(buttonCls(v, "md", t), "min-h-12")).toBe(true);
        expect(has(buttonCls(v, "lg", t), "min-h-14")).toBe(true);
        expect(has(buttonCls(v, "kiosk", t), "min-h-16")).toBe(true);
      }
  });
  it("основная — медь с белым текстом, радиус 999, 600; вторичная — обводка 1,5 px", () => {
    for (const t of ["light", "dark"] as const) {
      const p = buttonCls("primary", "md", t);
      expect(["bg-copper", "text-on-copper", "rounded-button", "font-semibold"].every((c) => has(p, c))).toBe(true);
      const s = buttonCls("secondary", "md", t);
      expect(has(s, "border-v3") && !has(s, "bg-copper")).toBe(true);
    }
  });
});

describe("карточка, надзаголовок, заголовок, чип, шапка", () => {
  it("карточка — радиус 20, на тёмном walnut-soft или обводка line-dark, без тени", () => {
    expect(has(cardCls("light"), "rounded-card-v3") && has(cardCls("light"), "border-line")).toBe(true);
    expect(has(cardCls("dark"), "bg-walnut-soft")).toBe(true);
    expect(has(cardCls("dark-outline"), "border-line-dark") && has(cardCls("dark-outline"), "bg-transparent")).toBe(true);
    expect(cardCls("dark")).not.toContain("shadow");
  });
  it("надзаголовок: на тёмном copper-light, на светлом seal-dark; заголовок — Cormorant", () => {
    expect(has(eyebrowCls("dark"), "text-copper-light")).toBe(true);
    expect(has(eyebrowCls("light"), "text-seal-dark")).toBe(true);
    expect(has(headingCls("h1"), "font-display") && has(headingCls("h1"), "text-display-1")).toBe(true);
    expect(has(headingCls("h2", "dark"), "text-paper")).toBe(true);
  });
  it("чип: «есть» на светлом — не jade текстом (4,06:1 на льне), цвет — точкой", () => {
    expect(statusTextCls("ready", "light")).not.toContain("jade");
    expect(has(chipCls("light"), "bg-linen") && has(chipCls("dark"), "bg-walnut-soft")).toBe(true);
  });
  it("разделы шапки скрыты до 821 px (breakpoint nav)", () => {
    expect(NAV_CLS).toBe("hidden nav:flex");
    expect(CSS).toMatch(/--breakpoint-nav:\s*51\.3125rem/);
  });
});

describe("в компонентах v3 — только токены", () => {
  const dir = __dirname;
  const files = readdirSync(dir).filter((f) => f.endsWith(".tsx"));
  const code = (f: string) => readFileSync(join(dir, f), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  const NON_COLOR: Record<string, readonly string[]> = {
    text: ["base", "sm", "lg", "xl", "2xl", "3xl", "4xl", "center", "elder", "display-1", "display-2", "eyebrow", "lead", "body-v3"],
    bg: ["transparent"],
    border: ["v3", "t"],
  };

  it("нет hex, rgb, style= и произвольных значений [..]", () => {
    for (const f of files) {
      const src = code(f);
      expect(src, f).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|style=|\b[a-z-]+-\[[^\]]*\]/i);
    }
  });

  it("каждый цвет bg-/text-/border- — токен из globals.css", () => {
    const bad: string[] = [];
    for (const f of files) {
      for (const m of code(f).matchAll(/(?<![\w-])(bg|text|border)-([a-z][a-z0-9-]*)(?:\/\d+)?(?![\w-])/g)) {
        const [, kind, name] = m as unknown as [string, string, string];
        if (NON_COLOR[kind]?.includes(name)) continue;
        if (!new RegExp(`--color-${name}:`).test(CSS)) bad.push(`${f}: ${kind}-${name}`);
      }
    }
    expect(bad).toEqual([]);
  });
});

describe("токены v3 в globals.css", () => {
  const V3_HEX = ["#211b18", "#3a312b", "#3d342e", "#9c5530", "#d9a67e", "#e3b48c", "#d8cbbb", "#a99a8c"];

  it("значения v3 — только под [data-design=\"v3\"]", () => {
    expect(V3_BLOCK).not.toBe("");
    for (const hex of V3_HEX) expect(V3_BLOCK).toContain(hex);
    // цвета центра (Ц2, centers_v1) стоят под своим [data-org-color="…"] и вне центра не действуют: «медь» там та же, их проверяет app/org-colors.test.ts
    const outside = CSS.replace(V3_BLOCK, "").replace(/\[data-org-color="[a-z]+"\]\s*\{[^}]*\}/g, "");
    for (const hex of V3_HEX) expect(outside, hex).not.toContain(hex);
    expect(outside).not.toMatch(/--v3-[a-z-]+\s*:/);
    // шрифты v3 зовут только переменные под атрибутом (иначе файлы скачивались бы и меняли шрифт без флага)
    const noFaces = outside.replace(/@font-face\s*\{[^}]*\}/g, "");
    expect(noFaces).not.toMatch(/Inter v3|Cormorant v3/);
  });

  it("утилиты v3 ссылаются на переменные --v3-* (@theme inline)", () => {
    const inline = blockOf(CSS, "@theme inline");
    for (const name of ["walnut-deep", "walnut", "walnut-soft", "line-dark", "linen", "copper", "copper-light", "on-dark", "on-dark-muted"]) {
      expect(inline).toMatch(new RegExp(`--color-${name}:\\s*var\\(--v3-${name}\\)`));
    }
    expect(inline).toMatch(/--font-display:\s*var\(--v3-font-display\)/);
  });

  it("старые токены не тронуты", () => {
    for (const line of [
      "--color-paper: #fbf7f0",
      "--color-paper-deep: #f2eadc",
      "--color-ink: #2b2420",
      "--color-ink-soft: #4a403a",
      "--color-muted: #6e645c",
      "--color-line: #e3d8c8",
      "--color-seal: #b8402f",
      "--color-seal-dark: #8f2f22",
      "--color-jade: #4f7a6a",
      "--color-gold: #b88a3e",
      '--font-sans: "Inter", "Noto Sans", "Noto Sans KR", system-ui, -apple-system, "Segoe UI", sans-serif',
      '--font-serif: "Noto Serif", "Noto Serif KR", "PT Serif", Georgia, serif',
      "--radius-card: 1rem",
      "--radius-button: 999px",
    ]) {
      expect(blockOf(CSS, "@theme {"), line).toContain(line);
    }
  });

  it("шрифты: свои woff2, font-display: swap, лицензии OFL рядом", () => {
    const faces = [...CSS.matchAll(/@font-face\s*\{([^}]*)\}/g)].map((m) => m[1] ?? "");
    const v3 = faces.filter((f) => /Inter v3|Cormorant v3/.test(f));
    expect(v3).toHaveLength(3);
    for (const f of v3) {
      expect(f).toMatch(/font-display:\s*swap/);
      expect(f).toMatch(/U\+0400-04FF/); // кириллица с казахскими буквами
      const url = /url\("([^"]+)"\)/.exec(f)?.[1] ?? "";
      const file = join(ROOT, "public", url);
      expect(existsSync(file), url).toBe(true);
      expect(readFileSync(file).subarray(0, 4).toString("latin1"), url).toBe("wOF2");
    }
    for (const lic of ["Inter-OFL.txt", "CormorantGaramond-OFL.txt"]) expect(existsSync(join(ROOT, "public/fonts/v3", lic))).toBe(true);
    expect(V3_BLOCK).toMatch(/font-variant-numeric:\s*lining-nums/);
  });
});
