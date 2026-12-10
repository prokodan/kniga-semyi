// #886: правило «кнопки ≥ 48 px» живёт в @layer base, а не вне слоёв (иначе оно сильнее любого класса Tailwind на <button>),
// и ни одна кнопка не просит min-h-* меньше 48 px — после переноса такой класс сработал бы.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(__dirname, "..");
const css = readFileSync(join(__dirname, "globals.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

/** Содержимое блока at-правила, начинающегося с header (по скобкам). */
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

describe("globals.css: min-height кнопок (#886)", () => {
  const MIN = /(?:^|\})\s*button,\s*\[role="button"\],\s*a\.button\s*\{\s*min-height:\s*48px;?\s*\}/;

  it("правило есть в @layer base", () => {
    expect(blockOf(css, "@layer base")).toMatch(MIN);
  });

  it("вне слоёв его нет — оно не перебивает классы Tailwind", () => {
    const outside = css.replace(blockOf(css, "@layer base"), "");
    expect(outside).not.toMatch(/min-height:\s*48px/);
  });
});

function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name === "node_modules" || e.name.startsWith(".")) return [];
    const p = join(dir, e.name);
    if (e.isDirectory()) return sources(p);
    return /\.(tsx|ts)$/.test(e.name) && !/\.test\.ts$/.test(e.name) ? [p] : [];
  });
}

describe("классы min-h-* на кнопках (#886)", () => {
  // min-h-0 у контейнеров и подписи (p, div) — не кнопки; кнопки ниже 48 px (min-h-1…min-h-11) — запрещены правилом «≥ 48 px»
  const SMALL = /(?<![\w-])(?:[a-z0-9-]+:)*min-h-(?:[1-9]|10|11|px|\[[^\]]*px\])(?![\w-])/g;
  const ALLOWED = new Set(["app/admin/voice/_ui/TakePicker.tsx"]); // min-h-6 у <p role="status"> — не кнопка

  it("в классах нет min-h-1…11 / px-значений (кроме разрешённых подписей)", () => {
    const bad: string[] = [];
    for (const dir of ["app", "components"]) {
      for (const f of sources(join(ROOT, dir))) {
        const rel = f.slice(ROOT.length + 1);
        if (ALLOWED.has(rel)) continue;
        for (const m of readFileSync(f, "utf8").matchAll(SMALL)) bad.push(`${rel}: ${m[0]}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it("кнопки киоска (kiosk-размер ≥ 64 px) не перебиваются своими min-h-* на той же строке", () => {
    // без «!» побеждает класс, стоящий в stylesheet позже / с брейкпоинтом: `${kGhost} min-h-12 sm:min-h-14` давал 56 px вместо 64
    const bad: string[] = [];
    for (const dir of ["app/kiosk", "components/kiosk"]) {
      for (const f of sources(join(ROOT, dir))) {
        readFileSync(f, "utf8")
          .split("\n")
          .forEach((line, i) => {
            if (/\bk(?:Ghost|Primary|Dark|Quiet)\b|"kiosk"/.test(line) && /(?<![\w-])(?:[a-z0-9-]+:)*min-h-(?!0\b)/.test(line)) bad.push(`${f.slice(ROOT.length + 1)}:${i + 1}`);
          });
      }
    }
    expect(bad).toEqual([]);
  });
});
