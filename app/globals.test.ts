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

describe("списки <select> (#1915)", () => {
  // Без этого правила Safari рисует список системной плашкой — рядом с полями киоска и кабинета он выглядит чужим
  const rule = blockOf(css, "select:not([multiple], [size], .appearance-none)");

  it("системный вид снят и для старого WebKit, стрелка — цветом текста поля", () => {
    expect(rule).toMatch(/-webkit-appearance:\s*none/);
    expect(rule).toMatch(/[^-]appearance:\s*none/);
    expect(rule).toMatch(/background-image:[^;]*currentColor/);
    expect(rule).toMatch(/background-repeat:\s*no-repeat/);
  });

  it("правило вне слоёв (сильнее px-* поля) и оставляет место под стрелку", () => {
    expect(blockOf(css, "@layer base")).not.toContain("select:not(");
    expect(rule).toMatch(/padding-inline-end:\s*2\.75rem/);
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

// Д6a (#1246, #1249): кегли v3 на телефоне — точечно по каркасам, а не сдвигом общих токенов.
describe("globals.css: текст v3 на телефоне (#1246)", () => {
  const phone = blockOf(css, "@media (max-width: 30rem)");

  it("общего сдвига --text-sm / --text-base нет: он ронял e2e /start на iPhone (WebKit)", () => {
    expect(css).not.toMatch(/--text-(sm|base|xs)\s*:/);
  });
  it("вход и подвал сайта — 17 px, включая text-xs", () => {
    const rule = phone.match(/\[data-testid="entry-v3"\][^{]*\{[^}]*\}/)?.[0] ?? "";
    expect(rule).toContain('[data-testid="site-footer-v3"]');
    expect(rule).toMatch(/\.text-xs,\s*\.text-sm,\s*\.text-base/);
    expect(rule).toContain("font-size: 1.0625rem");
  });
  it("кабинет центра и админка — 15 px (плотные служебные экраны), не 17", () => {
    const rule = phone.match(/\[data-center-v3\][^{]*\{[^}]*\}/)?.[0] ?? "";
    expect(rule).toContain('[data-area="admin"]');
    expect(rule).toContain("font-size: 0.9375rem");
  });
  it("правила v3 стоят вне слоёв, иначе классы Tailwind на элементе их перебьют", () => {
    expect(blockOf(css, "@layer base")).not.toContain("entry-v3");
  });
});

describe("абзац согласия v3 (#1249)", () => {
  it("ряды, а не строчные ссылки с накрытием зон: flex-wrap и ссылки min-height 3rem (48 px)", () => {
    const para = css.match(/\[data-design="v3"\] \.consent-note\s*\{[^}]*\}/)?.[0] ?? "";
    expect(para).toContain("display: flex");
    expect(para).toContain("flex-wrap: wrap");
    const link = css.match(/\[data-design="v3"\] \.consent-note a\s*\{[^}]*\}/)?.[0] ?? "";
    expect(link).toContain("min-height: 3rem");
    expect(link).not.toMatch(/padding-block/); // зона через padding накрывала бы соседние строки (тест киоска, аудит)
  });
  it("абзац ConsentCheck несёт класс consent-note, галочка и логика на месте", () => {
    const src = readFileSync(join(ROOT, "components/legal/ConsentCheck.tsx"), "utf8");
    expect(src).toMatch(/<p className="consent-note /);
    expect(src).toContain('type="checkbox"');
    expect(src).toContain("onChange(e.target.checked)");
  });
});
