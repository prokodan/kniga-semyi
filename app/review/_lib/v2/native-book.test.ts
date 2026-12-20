// Х-финал (дополнение Данила): «Книга» в заданиях v2 — все языки кроме ru: kk и ko с русским оригиналом (как было), en / uk / tr —
// главы вымышленных eval-персонажей на языке рассказа (родной текст, без перевода); «Кому» и срок доходят до ссылки.
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { REVIEW_TASK_LANGS } from "@/lib/types";
import { personasOf } from "@/lib/review/n2/personas";
import { NATIVE_BOOK_LANGS, nativeBookCards } from "./native-book";
import { catalogFor, createTask } from "./store";

const cyr = /[А-Яа-яЁё]/;

describe("Книга: родные главы en / uk / tr", () => {
  it.each(NATIVE_BOOK_LANGS)("%s: по карточке на главу персонажа, текст на языке рассказа, оригинала нет", (lang) => {
    const cards = nativeBookCards(lang);
    const chapters = personasOf(lang).reduce((n, p) => n + p.chapters.filter((c) => c.stories.length).length, 0);
    expect(cards.length).toBeGreaterThan(0);
    expect(cards.length).toBeLessThanOrEqual(chapters);
    expect(new Set(cards.map((c) => c.ref)).size).toBe(cards.length);
    for (const c of cards) {
      expect(c.kind).toBe("chapter");
      expect(c.source).toBe(""); // «По-русски» не показывается: оригинала нет
      expect(c.ref).toMatch(/^book:p:[a-z0-9-]+:[a-z_]+$/);
      expect(c.text.length).toBeGreaterThan(40);
      // тексты персонажей — на их языке (у uk — кириллица, у en и tr — нет русских слов)
      if (lang === "en" || lang === "tr") expect(cyr.test(c.text), c.ref).toBe(false);
    }
  });

  it("для kk, ko — материал пары с русским оригиналом; en, uk, tr — родные главы; ru — нет; во всех пяти есть что проверять", async () => {
    expect(nativeBookCards("kk")).toEqual([]);
    expect(nativeBookCards("ko")).toEqual([]);
    expect(nativeBookCards("ru")).toEqual([]);
    for (const lang of REVIEW_TASK_LANGS.filter((l) => l !== "ru")) {
      const cards = await catalogFor(lang, "book");
      expect(cards.length, lang).toBeGreaterThan(0);
    }
    expect(await catalogFor("ru", "book")).toEqual([]);
    const tr = await catalogFor("tr", "book");
    expect(tr.every((c) => c.ref.startsWith("book:p:"))).toBe(true);
  });

  it("задание tr · книга: «Кому» → инициалы, срок → expires_at, карточки — родные главы без перевода", async () => {
    const r = await createTask({ lang: "tr", type: "book", size: "S", reviewer: "Айгерим Кали", days: 30 });
    expect(r.link.reviewer_label).toBe("А. К.");
    expect(r.link.pair).toBe("ru-tr");
    expect(r.cards).toBeGreaterThan(0);
    const days = (new Date(r.link.expires_at).getTime() - Date.now()) / 86_400_000;
    expect(days).toBeGreaterThan(29.9);
    expect(days).toBeLessThan(30.1);
    const short = await createTask({ lang: "en", type: "book", size: "S", reviewer: "Test Tester", days: 500 });
    expect((new Date(short.link.expires_at).getTime() - Date.now()) / 86_400_000).toBeLessThanOrEqual(90.1); // не больше 90 дней
  });
});
