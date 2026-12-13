// Д3b (флаг design_v3): классы книги v3 — только токены (новых цветов нет), кнопки ≥ 48 px, текст главы ≥ 20 px,
// подписи языков главы — из реестра языков.
import { describe, expect, it } from "vitest";
import { LANGUAGES } from "@/lib/i18n/languages";
import { BOOK_V3, bookLangLabel } from "./classes";

const all = Object.values(BOOK_V3).join(" ");

describe("классы книги v3", () => {
  it("без своих цветов: ни hex, ни rgb, ни произвольных [#…] — только токены", () => {
    expect(all).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(all).not.toMatch(/\b(bg|text|border|decoration|from|to|ring)-\[(#|rgb)/);
    expect(all).not.toMatch(/\b(bg|text|border)-(white|black|gray|slate|zinc|neutral|stone|red|amber|orange)-/);
  });

  it("кнопки и вкладки — не ниже 48 px, основная — медь", () => {
    for (const k of ["primary", "secondary", "secondaryAuto", "tab", "back", "link"] as const) expect(BOOK_V3[k], k).toMatch(/min-h-(1[2-9]|[2-9]\d)\b/);
    expect(BOOK_V3.primary).toContain("bg-copper");
    expect(BOOK_V3.player).toContain("sticky");
    expect(BOOK_V3.player).toMatch(/min-h-16/);
  });

  it("текст главы — Cormorant (font-display) 22 px (text-elder), корейский — тот же размер", () => {
    expect(BOOK_V3.body).toContain("font-display");
    expect(BOOK_V3.body).toContain("text-elder");
    expect(BOOK_V3.bodyKo).toContain("text-elder");
  });

  it("подписи языков главы — название на самом языке из реестра", () => {
    expect(bookLangLabel("ru")).toBe(LANGUAGES.ru.native);
    expect(bookLangLabel("kk")).toBe("Қазақша");
    expect(bookLangLabel("ko")).toBe("한국어");
    expect(bookLangLabel("xx")).toBe("xx");
  });
});
