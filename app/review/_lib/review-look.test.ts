// #1907: проверка переводов — на медной кнопке читаются обе строки (своя и русская), двуязычная подсказка поля не обрезана.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ReviewApp } from "../[token]/ReviewApp";
import { dictionary } from "./strings";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => undefined }) }));

const src = (f: string) => readFileSync(join(__dirname, "../[token]", f), "utf8");
const RU_LIGHT = "[&amp;_[lang=ru]]:text-paper";

describe("проверка переводов носителем (#1907)", () => {
  it("«Дальше»: русская строка того же светлого цвета, что и вся кнопка", () => {
    const item = (id: string) => ({ id, title: "Т", kind: "chapter" as const, paragraphs: [{ source: "а", target: "가" }] });
    const html = renderToStaticMarkup(createElement(ReviewApp, { token: "tok", lang: "ko", items: [item("1"), item("2")], initial: {}, dict: dictionary("ko") }));
    const copper = [...html.matchAll(/<button[^>]*class="([^"]*bg-seal[^"]*)"/g)].map((m) => m[1]!);
    expect(copper.length).toBeGreaterThan(0);
    for (const c of copper) expect(c).toContain(RU_LIGHT);
  });

  it("медная кнопка с двумя строками собирается только из primary — во всех трёх экранах", () => {
    for (const f of ["ReviewApp.tsx", "CheckApp.tsx", "ParagraphCheck.tsx"]) {
      const s = src(f);
      expect(s, f).toMatch(/const primary = `\$\{btn\} bg-seal text-paper[^`]*\[&_\[lang=ru\]\]:text-paper/);
      expect(s, f).not.toMatch(/`\$\{btn\}(?! bg-seal text-paper[^`]*lang=ru)[^`]*bg-seal/);
    }
  });

  it("поле «Комментарий к абзацу»: три строки подсказки помещаются (24 px отступов + 3 × 27 px)", () => {
    const field = /<textarea\s+className="([^"]*)"[^>]*value=\{draftComment\}/.exec(src("ReviewApp.tsx"))?.[1] ?? "";
    expect(Number(/min-h-(\d+)/.exec(field)?.[1] ?? 0) * 4).toBeGreaterThanOrEqual(24 + 3 * 27);
  });
});
