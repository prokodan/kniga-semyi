// К1 «Показ 2.0»: глава → развороты, время на главу, порядок книг.
import { describe, expect, it } from "vitest";
import { bookUnits, chapterMs, chapterUnits, headLines, linesOf, MAX_SPREADS, nextIndex, PAGE_LINES, paginate, shuffled, splitLike, spreads, wrap } from "./pages";
import type { ShowBookChapter } from "./types";

const para = (n: number, word = "слово") => Array.from({ length: n }, () => word).join(" ") + ".";
const ch = (ru: string, second: string | null): ShowBookChapter => ({ id: "c", section: "Корни", section2: "뿌리", title: "Дом", title2: "집", quote: null, quote2: null, ru, second });

describe("paginate — по строкам (К2)", () => {
  const sentence = "Весной вся семья выходила сажать рис, отец уходил затемно, а мама пекла хлеб.";
  const long = (n: number) => Array.from({ length: n }, () => sentence).join(" ");
  const norm = (t: string) => t.replace(/\s+/g, " ").trim();

  it("короткий текст — одна страница", () => {
    expect(paginate("Короткий текст.")).toEqual(["Короткий текст."]);
  });

  it("страницы не длиннее страницы, первая — без строк шапки, текст не теряется", () => {
    const text = [1, 6, 2, 9, 1, 4, 7, 3].map(long).join("\n\n");
    const pages = paginate(text, PAGE_LINES - 6, PAGE_LINES);
    expect(pages.length).toBeGreaterThan(2);
    expect(linesOf(pages[0]!)).toBeLessThanOrEqual(PAGE_LINES - 6);
    for (const p of pages) expect(linesOf(p)).toBeLessThanOrEqual(PAGE_LINES);
    expect(norm(pages.join(" "))).toBe(norm(text));
  });

  it("страница, после которой глава продолжается, заполнена (абзац делится, а не уезжает целиком)", () => {
    // как на скриншоте: короткий абзац, за ним длинный — раньше первая страница кончалась на 4 строках
    const text = [long(1), long(9), long(2), long(8)].join("\n\n");
    const pages = paginate(text, PAGE_LINES - 6, PAGE_LINES);
    pages.slice(0, -1).forEach((p, i) => expect(linesOf(p), `страница ${i + 1}`).toBeGreaterThanOrEqual((i ? PAGE_LINES : PAGE_LINES - 6) - 2));
  });

  it("одна строка абзаца не остаётся одна внизу и не переносится одна наверх", () => {
    const text = [long(1), long(9), long(2), long(8), long(3)].join("\n\n");
    const pages = paginate(text, PAGE_LINES - 6, PAGE_LINES);
    // хвост абзаца на новой странице — не меньше двух строк
    for (const p of pages.slice(1)) expect(wrap(p.split("\n\n")[0]!).length).toBeGreaterThanOrEqual(2);
  });

  it("длинное предложение без точек режется по словам", () => {
    const pages = paginate(Array.from({ length: 400 }, () => "слово").join(" ") + ".");
    expect(pages.length).toBeGreaterThan(3);
    for (const p of pages) expect(linesOf(p)).toBeLessThanOrEqual(PAGE_LINES);
  });

  it("шапка: однострочные название и эпиграф ≈ 5 строк, длинные — больше", () => {
    expect(headLines("Дом у арыка", "Дом был тёплый")).toBeGreaterThanOrEqual(4);
    expect(headLines("Дом у арыка", "Дом был тёплый")).toBeLessThanOrEqual(6);
    expect(headLines("Очень длинное название главы про всё на свете", "Я думаю: раз смеётся, значит, можно, и так мы и жили потом много лет")).toBeGreaterThan(headLines("Дом", null));
  });

  it("второй язык помещается на свою страницу (казахский длиннее русского)", () => {
    const ru = [long(2), long(7), long(3), long(6)].join("\n\n");
    const kz = [long(3), long(9), long(4), long(8)].join("\n\n");
    const sp = spreads({ id: "c", section: "Корни", section2: null, title: "Дом", title2: null, quote: null, quote2: null, ru, second: kz }, 99);
    sp.forEach((x, i) => expect(linesOf(x.right.text), `разворот ${i + 1}`).toBeLessThanOrEqual(PAGE_LINES - (i ? 0 : headLines("Дом", null))));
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

describe("К2: страницы с номерами", () => {
  const long = Array.from({ length: 10 }, (_, i) => `Абзац ${i + 1}. ${"Весной вся семья сажала рис, отец был бригадиром. ".repeat(3)}`).join("\n\n");
  const ch = (second: string | null) => ({ id: "c", section: "Корни", section2: null, title: "Дом", title2: null, quote: null, quote2: null, ru: long, second });

  it("показ: развороты главы с номерами 1–2, 3–4…", () => {
    const u = chapterUnits(ch("둘째 언어 ".repeat(200)));
    expect(u.length).toBeGreaterThan(1);
    expect(u.length).toBeLessThanOrEqual(MAX_SPREADS);
    u.forEach((x, i) => {
      expect(x.l.num).toBe(2 * i + 1);
      expect(x.r?.num).toBe(2 * i + 2);
      expect(x.l.page.lang).toBe("ru");
      expect(x.r?.page.lang).toBe("second");
    });
  });

  it("читалка: вся книга подряд, сквозные номера; по одной странице — RU, затем второй язык", () => {
    const chapters = [ch("둘째 언어 ".repeat(200)), ch(null)];
    const spreadsAll = bookUnits(chapters, false);
    const single = bookUnits(chapters, true);
    expect(spreadsAll.length).toBeGreaterThan(chapterUnits(chapters[0]!).length);
    expect(spreadsAll.map((u) => u.chapter)).toContain(1);
    // одна страница за раз: у первой главы страницы чередуются RU / второй язык
    const first = single.filter((u) => u.chapter === 0);
    expect(first[0]!.l.page.lang).toBe("ru");
    expect(first[1]!.l.page.lang).toBe("second");
    expect(single.every((u) => !u.r)).toBe(true);
    // номера сквозные: по одной странице — 1, 2, 3…, разворотами — 1–2, 3–4…
    expect(single.map((u) => u.l.num)).toEqual(single.map((_, i) => i + 1));
    expect(spreadsAll.map((u) => [u.l.num, u.r?.num])).toEqual(spreadsAll.map((_, i) => [2 * i + 1, 2 * i + 2]));
  });

  it("читалка по одной странице: пустая правая страница книги только на русском пропускается", () => {
    const short = { id: "s", section: "Корни", section2: null, title: "Коротко", title2: null, quote: null, quote2: null, ru: "Одна короткая страница.", second: null };
    expect(bookUnits([short], true)).toHaveLength(1);
    expect(bookUnits([short], false)).toHaveLength(1);
  });
});
