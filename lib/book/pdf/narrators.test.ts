// Ф2 (#1614, флаг book_editions): книга двух рассказчиков — сборка глав и PDF. Решение Данила по #1537: версия покупается на
// книгу, все рассказчики пользуются ею — у каждого свои главы по версии (названия глав версии — общие), подписи «Рассказывает …».
// Книга одного рассказчика — байт в байт как раньше (эталоны — rukr-golden.test.ts).
import { createHash } from "node:crypto";
import * as mupdf from "mupdf";
import { afterEach, describe, expect, it, vi } from "vitest";
import { chapterPieces, type ChapterText } from "../chapters";
import { DEMO_BOOK } from "./demo";
import { composeBook, sectionKey, type BookInput, type BookStory, type NarratorInput, type SectionInput } from "./model";
import { composeAnyBook } from "./any";
import { renderBook } from "./render";
import { bookNarrators, narratedBy, narratorNames, partKey } from "../narrators";

const voiceUrl = (id: string) => `https://kniga.example/listen/${id}?s=AAAAAAAAAAAAAAAAAAAAAA`;
const builtAt = new Date("2026-11-27T00:00:00Z");
const A = "11111111-0000-4000-8000-000000000001";
const B = "22222222-0000-4000-8000-000000000002";

// рассказы демо-книги: «Корни», «Юность», «Любовь», «Слова внукам» — первой рассказчице; «Детство», «Работа», «Традиции» — второму
const SECOND = new Set(["childhood", "work", "traditions"]);
const STORIES: BookStory[] = DEMO_BOOK.stories.map((s) => ({ ...s, storyteller_id: SECOND.has(s.block ?? "") ? B : A }));
const of = (block: string) => STORIES.find((s) => s.block === block)!;

const text = (lang: ChapterText["lang"], title: string, body: string): ChapterText => ({ lang, title, epigraph: null, pieces: chapterPieces({ text: body, captions: [] }) });
const section = (owner: string, block: SectionInput["block"], texts: SectionInput["texts"], storyOrder: string[]): SectionInput => ({
  block,
  texts,
  storyOrder,
  voiceUrl: `https://kniga.example/listen/chapter/${owner}/${block}?s=AAAAAAAAAAAAAAAAAAAAAA`,
});

const ROOTS_A = section(A, "roots", { ru: text("ru", "Корень у нас там", "Мои родители родились на Дальнем Востоке.\n\nПривезли их в Уштобе, осенью, в голую степь.") }, [of("roots").id]);
const WORK_B = section(B, "work", { ru: text("ru", "Всю жизнь на земле", "Я пошёл работать в колхоз, когда мне было пятнадцать.\n\nРис у нас рос лучше, чем у соседей.") }, [of("work").id]);

const narrator = (id: string, name: string, sections: SectionInput[], extra: Partial<NarratorInput> = {}): NarratorInput => ({
  id,
  name,
  name_ko: null,
  birth_year: null,
  death_year: null,
  birth_place: null,
  sections,
  ...extra,
});

const NARRATORS: NarratorInput[] = [
  narrator(A, "Анна Ким", [ROOTS_A], { birth_year: 1944, birth_place: "Кзыл-Орда", gender: "f" }),
  narrator(B, "Иван Ким", [WORK_B], { name_ko: "김이반", birth_year: 1940, gender: "m" }),
];

const twoInput = (extra: Partial<BookInput> = {}): BookInput => ({
  ...DEMO_BOOK,
  storyteller: { name: "Анна Ким", name_ko: null, birth_year: 1944, death_year: null, birth_place: "Кзыл-Орда" },
  stories: STORIES,
  voiceUrl,
  builtAt,
  sections: [ROOTS_A],
  narrators: NARRATORS,
  ...extra,
});

function pdfText(pdf: Buffer): string[] {
  const doc = mupdf.Document.openDocument(pdf, "application/pdf");
  const out: string[] = [];
  for (let i = 0; i < doc.countPages(); i++) out.push(doc.loadPage(i).toStructuredText("preserve-whitespace").asText().replace(/\s+/g, " "));
  return out;
}

afterEach(() => {
  vi.useRealTimers();
});

describe("Ф2 (#1614): модель книги двух рассказчиков", () => {
  it("главы делятся по рассказчикам: у каждого свои разделы, главы сборщика и «Слова внукам»; ключи глав второго — со своим префиксом", () => {
    const book = composeBook(twoInput());
    expect(book.parts).toHaveLength(1);
    const part = book.parts![0]!;
    // первая рассказчица: «Корни» главой сборщика, «Юность», «Любовь» рассказами, «Слова внукам»
    expect(book.sections.map((s) => s.key)).toEqual([sectionKey("roots")]);
    expect(book.units.map((u) => (u.kind === "section" ? u.section.block : u.chapter.block))).toEqual(["roots", "youth", "love"]);
    expect(book.legacy.chapters.map((c) => c.block)).toEqual(["legacy"]);
    // второй: «Работа» главой сборщика, «Детство» и «Традиции» рассказами; своих «Слов внукам» нет
    expect(part.sections.map((s) => s.key)).toEqual([`${B}:${sectionKey("work")}`]);
    expect(part.units.map((u) => (u.kind === "section" ? u.section.block : u.chapter.block))).toEqual(["childhood", "work", "traditions"]);
    expect(part.legacy.chapters).toEqual([]);
    // ни одна глава не потерялась и не повторилась
    const ids = [...book.chapters, ...part.chapters].map((c) => c.id).concat(book.sections.flatMap((s) => s.storyIds), part.sections.flatMap((s) => s.storyIds));
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(ids)).toEqual(new Set(STORIES.map((s) => s.id)));
    // нумерация глав — внутри части: у второго «Детство» — глава 1, «Работа» — 2
    expect(part.groups.map((g) => g.number ?? g.section?.number)).toEqual([1, 2, 3]);
  });

  it("подписи «Рассказывает …», годы частей, имена на обложке, пол подписей — у каждого свой", () => {
    const book = composeBook(twoInput());
    expect(book.narrator).toEqual({ key: partKey(A), ru: "Рассказывает Анна Ким", ko: "Анна Ким 님이 들려준 이야기", years: "род. 1944" });
    expect(book.parts![0]!.caption).toEqual({ key: partKey(B), ru: "Рассказывает Иван Ким", ko: "김이반 님이 들려준 이야기", years: "род. 1940" });
    expect(book.coverName).toBe("Анна Ким и Иван Ким");
    expect(book.parts![0]!.gender).toBe("m");
    // книга без корейского — подписи только по-русски
    expect(composeBook(twoInput({ langs: ["ru"] })).narrator?.ko).toBeNull();
  });

  it("версия книги (#1537): названия глав версии и рассказы вошедших разделов — у обоих рассказчиков", () => {
    // Короткая: «Юность» входит в главу «Детство и юность» — у второго рассказчика его «Детство» тоже под этим названием
    const titles = { childhood: { ru: "Детство и юность", ko: "어린 시절과 젊은 날", kk: "Балалық пен жастық", en: "Childhood and youth", uk: "Дитинство і юність", tr: "Çocukluk ve gençlik" } } as BookInput["chapterTitles"];
    const folded = STORIES.map((s) => (s.block === "youth" ? { ...s, block: "childhood" as const } : s));
    const book = composeBook(twoInput({ stories: folded, chapterTitles: titles }));
    expect(book.groups.find((g) => g.chapters.some((c) => c.id === of("youth").id))?.ru).toBe("Детство и юность");
    expect(book.parts![0]!.groups[0]!.ru).toBe("Детство и юность");
  });

  it("у второго рассказчика нет готовых глав — частей нет, книга как у одного рассказчика", () => {
    const only = STORIES.filter((s) => s.storyteller_id === A);
    const two = composeBook(twoInput({ stories: only }));
    expect(two.parts).toBeUndefined();
    expect(two.coverName).toBeUndefined();
    expect(two.narrator).toBeUndefined();
  });

  it("книга на любом языке: части на языках книги, ключи глав второго — со своим префиксом", () => {
    const input = twoInput({ langs: ["ru", "en"] });
    const book = composeAnyBook({
      ...input,
      any: {
        langs: ["ru", "en"],
        sections: [{ ...ROOTS_A, texts: { ru: ROOTS_A.texts.ru } }],
        narrators: NARRATORS.map((n) => ({ ...n, sections: n.sections.map((x) => ({ block: x.block, texts: { ru: x.texts.ru }, storyOrder: x.storyOrder, voiceUrl: x.voiceUrl })) })),
      },
    });
    const parts = book.chapters.filter((c) => c.part);
    expect(parts.map((c) => c.part!.lines)).toEqual([
      [
        { lang: "ru", text: "Рассказывает Анна Ким" },
        { lang: "en", text: "Told by Анна Ким" },
      ],
      [
        { lang: "ru", text: "Рассказывает Иван Ким" },
        { lang: "en", text: "Told by Иван Ким" },
      ],
    ]);
    expect(book.chapters.map((c) => c.key)).toContain(`${B}:section:work`);
    expect(book.coverName).toBe("Анна Ким и Иван Ким");
  });
});

describe("Ф2 (#1614): PDF книги двух рассказчиков", () => {
  it("прежний вид ru | ko: страницы частей, оглавление частями, главы обоих; корейские подписи — в шрифте", async () => {
    const r = await renderBook(twoInput());
    const pages = pdfText(r.pdf);
    const all = pages.join("\n");
    expect(pages[0]).toContain("Анна Ким и Иван Ким");
    // оглавление: обе части с номерами страниц
    expect(pages[1]).toMatch(/Рассказывает Анна Ким.*\d/);
    expect(pages[1]).toMatch(/Рассказывает Иван Ким.*\d/);
    // страницы частей — перед главами своего рассказчика
    const partA = pages.findIndex((p, i) => i > 1 && p.includes("Рассказывает Анна Ким"));
    const partB = pages.findIndex((p, i) => i > 1 && p.includes("Рассказывает Иван Ким"));
    expect(partA).toBeGreaterThan(1);
    expect(partB).toBeGreaterThan(partA);
    expect(pages.slice(partA, partB).join(" ")).toContain("Корень у нас там");
    expect(pages.slice(partB).join(" ")).toContain("Всю жизнь на земле");
    expect(pages.slice(partB).join(" ")).toContain(of("childhood").title!);
    expect(all).toContain("김이반 님이 들려준 이야기");
    expect(r.missingKorean).toEqual([]);
    // счёт: главы-разделы у каждого свои (у второго — «Детство», «Работа», «Традиции»)
    expect(r.sections).toBe(4 + 3);
    expect(r.stories).toBe(STORIES.length);
  }, 60_000);

  it("вид v3 и книга на любом языке — тоже частями", async () => {
    const v3 = pdfText((await renderBook(twoInput({ design: "v3" }))).pdf);
    expect(v3.some((p) => p.includes("Рассказывает Иван Ким"))).toBe(true);
    expect(v3[0]).toContain("Анна Ким и Иван Ким");
    const any = pdfText(
      (
        await renderBook(
          twoInput({
            langs: ["ru", "en"],
            any: {
              langs: ["ru", "en"],
              sections: [{ ...ROOTS_A, texts: { ru: ROOTS_A.texts.ru } }],
              narrators: NARRATORS.map((n) => ({ ...n, sections: n.sections.map((x) => ({ ...x, texts: { ru: x.texts.ru } })) })),
            },
          }),
        )
      ).pdf,
    );
    expect(any.some((p) => p.includes("Рассказывает Иван Ким") && p.includes("Told by Иван Ким"))).toBe(true);
    expect(any.join(" ")).toContain("Всю жизнь на земле");
  }, 60_000);

  it("книга одного рассказчика — байт в байт как без поля narrators (один рассказчик в списке частей не даёт)", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-28T00:00:00Z"));
    const sha = async (input: BookInput) => createHash("sha256").update((await renderBook(input)).pdf).digest("hex");
    const base = { ...DEMO_BOOK, voiceUrl, builtAt };
    expect(await sha({ ...base, narrators: [NARRATORS[0]!] })).toBe(await sha(base));
    expect(await sha({ ...base, design: "v3", narrators: [NARRATORS[0]!] })).toBe(await sha({ ...base, design: "v3" }));
  }, 60_000);
});

describe("Ф2 (#1614): подписи частей", () => {
  it("на шести языках; имена на обложке — союзом языка", () => {
    expect(narratedBy("Анна", "ru")).toBe("Рассказывает Анна");
    expect(narratedBy("Анна", "uk")).toBe("Розповідає Анна");
    expect(narratedBy("Anna", "tr")).toBe("Anlatan: Anna");
    expect(narratedBy("Анна", "xx")).toBe("Рассказывает Анна");
    expect(narratorNames(["A", "B"], "en")).toBe("A and B");
    expect(narratorNames(["A", "B", "C"], "ru")).toBe("A, B и C");
    expect(narratorNames(["A"], "ru")).toBe("A");
  });
});

describe("Ф2 (#1614): рассказчики книги", () => {
  it("первый — всегда; другие — у кого есть готовые рассказы (не уточнения), по порядку добавления", () => {
    const a = { id: "a", created_at: "2026-12-01" };
    const b = { id: "b", created_at: "2026-12-03" };
    const c = { id: "c", created_at: "2026-12-02" };
    const ready = (id: string) => ({ storyteller_id: id, status: "ready", parent_story_id: null });
    expect(bookNarrators(a, [a, b, c], [ready("a"), ready("b"), ready("c")]).map((n) => n.id)).toEqual(["a", "c", "b"]);
    expect(bookNarrators(a, [a, b], [ready("a"), { ...ready("b"), status: "editing" }, { ...ready("b"), parent_story_id: "x" }]).map((n) => n.id)).toEqual(["a"]);
    expect(bookNarrators(null, [a, b], [ready("b")])).toEqual([]);
  });
});
