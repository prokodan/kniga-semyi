// К1 «Показ 2.0»: глава → развороты, время на главу, порядок книг.
import { describe, expect, it } from "vitest";
import { chapterMs, FIRST_PAGE_CHARS, MAX_SPREADS, nextIndex, PAGE_CHARS, paginate, shuffled, splitLike, spreads } from "./pages";
import type { ShowBookChapter } from "./types";

const para = (n: number, word = "слово") => Array.from({ length: n }, () => word).join(" ") + ".";
const ch = (ru: string, second: string | null): ShowBookChapter => ({ id: "c", section: "Корни", section2: "뿌리", title: "Дом", title2: "집", quote: null, quote2: null, ru, second });

describe("paginate", () => {
  it("короткий текст — одна страница", () => {
    expect(paginate("Короткий текст.")).toEqual(["Короткий текст."]);
  });
  it("страницы не длиннее бюджета, первая короче, текст не теряется", () => {
    const text = Array.from({ length: 12 }, () => para(30)).join("\n\n");
    const pages = paginate(text);
    expect(pages.length).toBeGreaterThan(2);
    expect(pages[0]!.length).toBeLessThanOrEqual(FIRST_PAGE_CHARS + 2);
    for (const p of pages.slice(1)) expect(p.length).toBeLessThanOrEqual(PAGE_CHARS + 2);
    expect(pages.join(" ").replace(/\s+/g, " ")).toBe(text.replace(/\s+/g, " "));
  });
  it("длинное предложение без точек режется по словам", () => {
    const pages = paginate(para(400));
    expect(pages.length).toBeGreaterThan(3);
    expect(pages.every((p) => p.length <= PAGE_CHARS + 2)).toBe(true);
  });
});

describe("splitLike", () => {
  it("второй язык — столько же частей, в той же доле", () => {
    const parts = splitLike(Array.from({ length: 9 }, (_, i) => `문장 ${i}. ` + "가".repeat(60)).join("\n\n"), 3);
    expect(parts).toHaveLength(3);
    expect(parts.every((p) => p.length > 0)).toBe(true);
    expect(parts[0]).toContain("문장 0");
    expect(parts[2]).toContain("문장 8");
  });
});

describe("spreads", () => {
  it("RU | KR: слева русский, справа второй язык, первый разворот с заголовком", () => {
    const list = spreads(ch(Array.from({ length: 6 }, () => para(40)).join("\n\n"), Array.from({ length: 6 }, () => "가나다 ".repeat(40)).join("\n\n")));
    expect(list.length).toBeGreaterThan(1);
    expect(list[0]!.left).toMatchObject({ lang: "ru", head: true });
    expect(list[0]!.right).toMatchObject({ lang: "second", head: true });
    expect(list[1]!.left.head).toBe(false);
  });
  it("не больше трёх разворотов; обрыв помечен «дальше в книге»", () => {
    const list = spreads(ch(Array.from({ length: 40 }, () => para(40)).join("\n\n"), "글. ".repeat(500)));
    expect(list).toHaveLength(MAX_SPREADS);
    expect(list[MAX_SPREADS - 1]!.left.more).toBe(true);
    expect(list[0]!.left.more).toBe(false);
  });
  it("без второго языка — обе страницы по-русски", () => {
    const list = spreads(ch(Array.from({ length: 6 }, () => para(40)).join("\n\n"), null));
    expect(list[0]!.right.lang).toBe("ru");
    expect(list[0]!.right.text).not.toBe("");
  });
});

describe("chapterMs", () => {
  it("30–45 с на главу", () => {
    expect(chapterMs(1)).toBe(30_000);
    expect(chapterMs(2)).toBe(37_500);
    expect(chapterMs(3)).toBe(45_000);
    expect(chapterMs(10)).toBe(45_000);
    expect(chapterMs(0)).toBe(30_000);
  });
});

describe("порядок книг", () => {
  it("shuffled — перестановка", () => {
    expect([...shuffled(7)].sort()).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });
  it("nextIndex идёт по кругу и не повторяет только что показанную", () => {
    const order = [2, 0, 1];
    let pos = 0;
    let last: number | null = null;
    const seen: number[] = [];
    for (let i = 0; i < 9; i++) {
      const n = nextIndex(order, pos, last);
      expect(n.index).not.toBe(last);
      seen.push(n.index);
      last = n.index;
      pos = n.pos;
    }
    expect(new Set(seen)).toEqual(new Set([0, 1, 2]));
    expect(nextIndex([5], 0, 5).index).toBe(5); // одна книга — показываем её снова
    expect(nextIndex([], 0, null).index).toBe(-1);
  });
});
