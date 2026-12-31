// Ф3 (#2170, флаг book_photos_v1): фото в начале глав PDF — целиком, с описанием на той же странице, на шести языках и в разделах «Полной»;
// без фото и без вида v3 книга прежняя. Печатный файл считает эти страницы и мелкие снимки.
import { createHash } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_FILE_SPEC as SPEC } from "@/lib/print/types";
import type { BookLang } from "@/lib/types";
import { DEMO_BOOK } from "./demo";
import { captionType, linesOf, photoBox, PHOTO_COLUMN, placePhotos, loadPhotos, type BookPhotoInput } from "./photos";
import { anyBook, fullBook, long, LONG, pageTexts, photoAt, PLACES, printedPhotos, SHAPES, squash } from "./photos.fixture";
import { renderPrintBook } from "./print";
import { renderBook } from "./render";
import { PAGE } from "./theme";
import { V3_BUILT, V3_VOICE } from "./v3.fixture";

afterEach(() => void vi.useRealTimers());

const sha = async (input: Parameters<typeof renderBook>[0]) => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-30T00:00:00Z"));
  const { pdf } = await renderBook(input);
  vi.useRealTimers();
  return createHash("sha256").update(pdf).digest("hex");
};

describe("размер фото на странице", () => {
  const captions = { none: [], one: [LONG.ru], two: [LONG.ru, LONG.ko], kk: [LONG.kk, LONG.en] };
  it.each(Object.entries(SHAPES))("%s: пропорции прежние, в колонку входит, вместе с описанием — на странице", (_name, s) => {
    for (const [kind, c] of Object.entries(captions)) {
      for (const head of [0, 80, 160]) {
        const box = photoBox({ width: s.w, height: s.h, captions: c }, head);
        expect(box.width / box.height, kind).toBeCloseTo(s.w / s.h, 5);
        expect(box.width).toBeLessThanOrEqual(PHOTO_COLUMN + 0.01);
        const words = c.reduce((h, t, i) => h + linesOf(t, captionType(t, i > 0).size, box.caption) * captionType(t, i > 0).size * captionType(t, i > 0).leading + 3, 0);
        const total = box.side ? Math.max(box.height, words) : box.height + 6 + words;
        expect(total + head, `${kind} ${head}`).toBeLessThanOrEqual(595.28 - PAGE.top - PAGE.bottom);
        if (box.side) expect(box.width + 14 + box.caption).toBeLessThanOrEqual(PHOTO_COLUMN + 0.01);
      }
    }
  });

  it("описание сбоку — только у вертикального; крупнее 200 точек на дюйм не печатаем, меньше 5 см — не уменьшаем", () => {
    expect(photoBox({ width: 1200, height: 1600, captions: ["Дом у реки"] }).side).toBe(true);
    expect(photoBox({ width: 1200, height: 1600, captions: [] }).side).toBe(false);
    expect(photoBox({ width: 1600, height: 1200, captions: ["Дом у реки"] }).side).toBe(false);
    // место под цитату уменьшает снимок, а не выталкивает её на другую страницу
    const tall = { width: 1200, height: 1600, captions: [] };
    expect(photoBox(tall, 190, [90, 30]).height).toBeLessThan(photoBox(tall, 190).height);
    expect(photoBox(tall, 190, [300])).toEqual(photoBox(tall, 190));
    const old = photoBox({ width: 600, height: 450, captions: [] });
    expect(old.width).toBeCloseTo((600 / 200) * 72, 1);
    expect(Math.max(...Object.values(photoBox({ width: 200, height: 200, captions: [] })).filter((v) => typeof v === "number").slice(0, 2))).toBeCloseTo(144, 1);
  });
});

describe("место фото среди глав", () => {
  const p = (at: BookPhotoInput["at"], teller?: string): BookPhotoInput => ({ at, sha256: at, width: 1, height: 1, captions: [], load: async () => null, ...(teller ? { teller } : {}) });
  const spots = [
    { key: "a", block: "roots", teller: "A" },
    { key: "a2", block: "roots", teller: "A" },
    { key: "b", block: "roots", teller: "B" },
    { key: "c", block: "work", teller: "B" },
  ];
  it("одно на главу, у первой её страницы; два рассказчика — в главу своего; главы нет — не печатается", () => {
    expect([...placePhotos([p("roots"), p("love"), p("work"), p("kin")], spots).keys()]).toEqual(["a", "c", "kin"]);
    expect([...placePhotos([p("roots", "B")], spots).keys()]).toEqual(["b"]);
    expect([...placePhotos([p("work", "A")], spots).keys()]).toEqual(["c"]); // у своего такой главы нет — в ту, что есть
  });

  it("файл: сбой чтения — ещё раз, снова сбой — ошибка сборки; фото убрали — экранная книга без него, печатная не собирается", async () => {
    const load = vi.fn<BookPhotoInput["load"]>().mockRejectedValueOnce(new Error("сеть")).mockResolvedValue(new Uint8Array([1]));
    expect((await loadPhotos(new Map([["a", { ...p("roots"), load }]]))).size).toBe(1);
    expect(load).toHaveBeenCalledTimes(2);
    await expect(loadPhotos(new Map([["a", { ...p("roots"), load: async () => Promise.reject(new Error("сеть")) }]]))).rejects.toThrow("сеть");
    expect((await loadPhotos(new Map([["a", p("roots")]]))).size).toBe(0);
    await expect(loadPhotos(new Map([["a", { ...p("roots"), size: "print" as const }]]))).rejects.toThrow("убрали");
  });
});

describe("книга без фото и без вида v3 — прежняя", () => {
  it("пустой список и поле, которого нет, — один и тот же файл байт в байт; прежний вид фото не печатает", async () => {
    expect(await sha(fullBook([]))).toBe(await sha(fullBook()));
    const old = { ...DEMO_BOOK, voiceUrl: V3_VOICE, builtAt: V3_BUILT };
    expect(await sha({ ...old, photos: [await photoAt("roots", SHAPES.square, ["Дом"])] })).toBe(await sha(old));
  }, 180_000);
});

describe("фото в начале глав: русско-корейская книга", () => {
  const shapes = [SHAPES.vertical, SHAPES.horizontal, SHAPES.square, SHAPES.small, SHAPES.panorama, SHAPES.narrow];

  it("десять мест: каждое фото целиком, описание на той же странице; оглавление и счёт страниц сходятся", async () => {
    const photos = await Promise.all(PLACES.map((at, i) => photoAt(at, shapes[i % shapes.length]!, [`Описание ${at}`, `사진 설명 ${i}`])));
    const book = await renderBook(fullBook(photos));
    const [texts, seen] = [pageTexts(book.pdf), printedPhotos(book.pdf)];
    expect(book.pageCount).toBe(texts.length);
    expect(book.missingKorean).toEqual([]);
    expect(seen).toHaveLength(10);
    expect(new Set(seen.map((s) => s.page)).size).toBe(10);
    for (const [i, at] of PLACES.entries()) {
      const page = texts.findIndex((t) => t.includes(squash(`Описание ${at}`)));
      const it = seen.find((s) => s.page === page);
      expect(it, at).toBeDefined();
      expect(it!.whole, `${at}: край`).toBe(true);
      const [x0, y0, x1, y1] = it!.box;
      const shape = shapes[i % shapes.length]!;
      expect((x1 - x0) / (y1 - y0), at).toBeCloseTo(shape.w / shape.h, 1);
      expect(x0).toBeGreaterThanOrEqual(PAGE.side - 1);
      expect(x1).toBeLessThanOrEqual(419.53 - PAGE.side + 1);
      expect(y1).toBeLessThanOrEqual(595.28 - PAGE.bottom + 1);
    }
    // фото — на первой странице главы, под её названием
    expect(texts[seen[0]!.page]).toMatch(/^.{0,400}Описаниеroots/u);
  }, 180_000);

  it("0, 1, 8 и 10 фото: печатается ровно столько", async () => {
    for (const n of [0, 1, 8]) {
      const photos = await Promise.all(PLACES.slice(0, n).map((at) => photoAt(at, SHAPES.horizontal)));
      expect(printedPhotos((await renderBook(fullBook(photos))).pdf), String(n)).toHaveLength(n);
    }
  }, 240_000);

  it("описание в 200 знаков на двух языках не уходит от фото и заголовка", async () => {
    const photos = await Promise.all((["roots", "childhood", "kin", "voices"] as const).map((at, i) => photoAt(at, [SHAPES.vertical, SHAPES.horizontal, SHAPES.square, SHAPES.narrow][i]!, [LONG.ru, LONG.ko])));
    const { pdf } = await renderBook(fullBook(photos));
    const [texts, seen] = [pageTexts(pdf), printedPhotos(pdf)];
    expect(seen).toHaveLength(4);
    for (const s of seen) {
      expect(texts[s.page]).toContain(squash(LONG.ru));
      expect(texts[s.page]).toContain(squash(LONG.ko));
      expect(s.whole).toBe(true);
    }
    expect(texts[seen[2]!.page]).toContain(squash("Внуки спрашивают"));
    expect(texts[seen[3]!.page]).toContain(squash("Голоса семьи"));
    // цитата, с которой начинается страница, осталась под фото
    expect(texts[seen[2]!.page]).toContain(squash("Во что вы играли во дворе?"));
    expect(texts[seen[3]!.page]).toContain(squash("Он всегда первым вставал и ставил чайник."));
  }, 180_000);

  it("глава нескольких рассказов (без сборщика) — одно фото, у первого", async () => {
    const book = fullBook([await photoAt("work", SHAPES.square, ["Наш трактор"])]);
    const work = book.stories.find((s) => s.block === "work")!;
    const { pdf } = await renderBook({ ...book, stories: [...book.stories, { ...work, id: "work-2", title: "Второй рассказ" }] });
    expect(printedPhotos(pdf)).toHaveLength(1);
  }, 120_000);
});

describe("фото в книге на любом языке", () => {
  const PAIRS: BookLang[][] = [["ru"], ["kk", "ru"], ["ko", "en"], ["en", "tr"], ["uk", "ko"], ["tr", "kk"]];
  it.each(PAIRS)("%s %s: описание в 200 знаков читается, на одной странице с фото", async (...langs) => {
    const captions = langs.filter(Boolean).map((l) => LONG[l as keyof typeof LONG]);
    const photos = await Promise.all((["traditions", "kin", "voices"] as const).map((at, i) => photoAt(at, [SHAPES.vertical, SHAPES.square, SHAPES.horizontal][i]!, captions)));
    const { pdf, missingKorean } = await renderBook(anyBook(langs.filter(Boolean), photos));
    expect(missingKorean).toEqual([]);
    const [texts, seen] = [pageTexts(pdf), printedPhotos(pdf)];
    expect(seen).toHaveLength(3);
    for (const s of seen) {
      for (const c of captions) expect(texts[s.page]).toContain(squash(c));
      expect(s.whole).toBe(true);
    }
    // вопрос внука и первая цитата родных — под фото, а не полоской внизу страницы
    expect(texts[seen[1]!.page]).toContain(squash("Во что вы играли во дворе?"));
    expect(texts[seen[2]!.page]).toContain(squash("Он всегда первым вставал и ставил чайник."));
  }, 120_000);
});

describe("печатный файл", () => {
  it("страницы с фото — в счёте, мелкий снимок — в предупреждении, в печать идут оригиналы, на обложке фото глав нет", async () => {
    const sizes: string[] = [];
    const spy = (p: BookPhotoInput): BookPhotoInput => ({ ...p, load: (size) => (sizes.push(size), p.load(size)) });
    const photos = [await photoAt("roots", SHAPES.vertical, [long("Дом у реки")]), await photoAt("work", { w: 2400, h: 1800 }), await photoAt("love", { w: 220, h: 200 }, ["Мы вдвоём"])].map(spy);
    const plain = await renderPrintBook(fullBook(), SPEC, "0a1b2c3d");
    const file = await renderPrintBook(fullBook(photos), SPEC, "0a1b2c3d");
    expect(plain).toMatchObject({ photos: 0, photosSmall: 0, pages: { photo: 0 } });
    expect(file.pages.photo).toBe(3);
    expect(file.pages.bw + file.pages.color + file.pages.photo).toBe(file.pages.total);
    expect(file.pages.total % 4).toBe(0);
    expect(file).toMatchObject({ photos: 3, photosSmall: 1 });
    expect(new Set(sizes)).toEqual(new Set(["print"]));
    expect(printedPhotos(file.block).map((p) => p.whole)).toEqual([true, true, true]);
    expect(printedPhotos(file.cover)).toEqual([]);
  }, 240_000);
});
