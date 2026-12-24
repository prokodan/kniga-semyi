// Ц2 (docs/v3/CENTERS.md §3.7): у каждого цвета центра есть все три токена, и текст на них читается (контраст ≥ 4,5:1).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ORG_COLORS } from "@/lib/types";

const css = readFileSync(join(__dirname, "globals.css"), "utf8");
const token = (scope: string, name: string) => new RegExp(`${name}:\\s*(#[0-9a-f]{6})`).exec(scope)?.[1] ?? "";
const PAPER = token(css, "--color-paper");
const LINEN = token(css, "--v3-linen");

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}
function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

describe("цвет центра", () => {
  it.each(ORG_COLORS)("%s: три токена, контраст ≥ 4,5:1", (color) => {
    const scope = new RegExp(`\\[data-org-color="${color}"\\]\\s*\\{([^}]*)\\}`).exec(css)?.[1] ?? "";
    const [accent, text, soft] = ["--org-accent", "--org-accent-text", "--org-accent-soft"].map((n) => token(scope, n));
    for (const [what, a, b] of [
      ["светлый текст на заливке", PAPER, accent],
      ["текст на бумаге", text, PAPER],
      ["текст на льне", text, LINEN],
      ["текст на бледном фоне", text, soft],
    ] as const) {
      expect(contrast(a!, b!), `${color}: ${what}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("лишних цветов в стилях нет", () => {
    const inCss = [...css.matchAll(/\[data-org-color="([a-z]+)"\]/g)].map((m) => m[1]);
    expect(inCss.sort()).toEqual([...ORG_COLORS].sort());
  });
});
