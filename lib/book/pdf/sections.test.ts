// #464 (флаг book_assembler): глава-раздел сборщика в PDF — сплошной текст, один QR главы, подзаголовки, «лесенка».
import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { chapterPieces, type ChapterText } from "../chapters";
import { DEMO_BOOK } from "./demo";
import { composeBook, sectionKey, type SectionInput } from "./model";
import { countPages, renderBook } from "./render";

const voiceUrl = (id: string) => `https://kniga.example/listen/${id}?s=AAAAAAAAAAAAAAAAAAAAAA`;
const chapterUrl = (block: string) => `https://kniga.example/listen/chapter/5f2194db-a5f5-4d2e-b3fa-09d14f903b71/${block}?s=AAAAAAAAAAAAAAAAAAAAAA`;
const builtAt = new Date("2026-11-27T00:00:00Z");
const [roots, childhood] = DEMO_BOOK.stories;
const legacy = DEMO_BOOK.stories.find((s) => s.block === "legacy")!;

const text = (lang: ChapterText["lang"], title: string | null, epigraph: string | null, body: string, captions: { paragraph: number; text: string; item: string }[] = []): ChapterText => ({
  lang,
  title,
  epigraph,
  pieces: chapterPieces({ text: body, captions }),
});

const RU = text(
  "ru",
  "Корень у нас там, а жить нам здесь",
  "Отец говорил: корень у нас там, а жить нам здесь.",
  [
    "Мои родители родились на Дальнем Востоке, под Владивостоком. В тридцать седьмом году их посадили в товарный вагон и повезли в Казахстан.",
    "Дед — Ким Ен Себ\nОтец — Ким Сан Хо\nЯ — Ким Чер Су",
    "Привезли их в Уштобе, осенью, в голую степь. Первую зиму жили в землянках, которые вырыли сами.",
    "Местные казахи приносили им молоко и лепёшки — отец до конца жизни это помнил и нам наказывал помнить.",
  ].join("\n\n"),
  [{ paragraph: 2, text: "Первая зима в Уштобе", item: "R2" }],
);
const KO = text("ko", "뿌리는 거기에, 삶은 여기에", "우리 뿌리는 거기에 있지만, 살 곳은 여기라고.", "나의 부모님은 블라디보스토크 근처 극동에서 태어나셨다.\n\n부모님이 도착하신 곳은 가을의 우슈토베, 텅 빈 초원이었다.", [
  { paragraph: 1, text: "우슈토베의 첫 겨울", item: "R2" },
]);
const KK = text("kk", "Тамырымыз сонда", "Тамырымыз сонда, ал өміріміз осында.", "Менің ата-анам Қиыр Шығыста, Владивосток маңында дүниеге келген.\n\nОларды күзде Үштөбеге, жалаңаш далаға әкелді.");

const section = (block: SectionInput["block"], texts: SectionInput["texts"], storyOrder: string[]): SectionInput => ({ block, texts, storyOrder, voiceUrl: chapterUrl(block) });

describe("модель: глава-раздел (#464)", () => {
  it("без sections / с пустым — модель книги та же: истории, как раньше", () => {
    const base = composeBook({ ...DEMO_BOOK, voiceUrl, builtAt });
    expect(base.sections).toEqual([]);
    expect(base.units.map((u) => (u.kind === "story" ? u.chapter.id : u.section.key))).toEqual(base.chapters.filter((c) => c.block !== "legacy").map((c) => c.id));
    expect(composeBook({ ...DEMO_BOOK, voiceUrl, builtAt, sections: [] })).toEqual(base);
  });

  it("раздел с готовой главой — одна глава с одним QR; её истории отдельно не печатаются, остальные — как раньше", () => {
    const base = composeBook({ ...DEMO_BOOK, voiceUrl, builtAt });
    const book = composeBook({ ...DEMO_BOOK, voiceUrl, builtAt, sections: [section("roots", { ru: RU, ko: KO }, [roots!.id])] });
    expect(book.sections).toHaveLength(1);
    const sec = book.sections[0]!;
    expect(sec).toEqual(expect.objectContaining({ key: sectionKey("roots"), number: 1, blockRu: "Корни", blockKo: "뿌리", voiceUrl: chapterUrl("roots"), storyIds: [roots!.id], secondStories: [] }));
    expect(sec.second!.title).toBe("뿌리는 거기에, 삶은 여기에");
    expect(sec.ru.pieces.map((p) => p.kind)).toEqual(["para", "ladder", "caption", "para", "para"]);
    expect(book.chapters.map((c) => c.id)).toEqual(base.chapters.map((c) => c.id).filter((id) => id !== roots!.id));
    expect(book.units[0]).toEqual({ kind: "section", section: sec });
    expect(book.units.slice(1).every((u) => u.kind === "story")).toBe(true);
    expect(book.groups[0]).toEqual({ ru: "Корни", ko: "뿌리", chapters: [], section: sec });
    // #515: в книге с главами-разделами разделы историями тоже нумеруются — «ГЛАВА 2 · ДЕТСТВО» в оглавлении
    expect(book.groups.slice(1).map((g) => ({ ...g, number: undefined }))).toEqual(base.groups.slice(1).map((g) => ({ ...g, number: undefined })));
    expect(book.groups.slice(1).map((g) => g.number)).toEqual(book.groups.slice(1).map((_, i) => i + 2));
    expect(base.groups.every((g) => g.number === undefined)).toBe(true); // без глав-разделов — как раньше
    expect(book.gender).toBe(base.gender); // пол — по всем историям, и вошедшим в главу
  });

  it("история раздела, записанная после сборки главы, остаётся в книге отдельной главой — сразу за главой-разделом", () => {
    const later = { ...roots!, id: "00000000-0000-4000-8000-0000000000aa", title: "Ещё про деда", created_at: "2026-12-01T10:00:00Z" };
    const book = composeBook({ ...DEMO_BOOK, stories: [...DEMO_BOOK.stories, later], voiceUrl, builtAt, sections: [section("roots", { ru: RU }, [roots!.id])] });
    expect(book.units.slice(0, 2).map((u) => (u.kind === "story" ? u.chapter.title : u.section.key))).toEqual(["section:roots", "Ещё про деда"]);
    expect(book.groups[0]!.chapters.map((c) => c.title)).toEqual(["Ещё про деда"]);
  });

  it("перевода главы целиком нет — второй язык печатаем переводами историй главы; глава без своих историй не печатается", () => {
    const book = composeBook({ ...DEMO_BOOK, voiceUrl, builtAt, sections: [section("roots", { ru: RU }, [roots!.id]), section("youth", { ru: RU }, ["нет-такой-истории"])] });
    expect(book.sections.map((x) => x.block)).toEqual(["roots"]);
    const sec = book.sections[0]!;
    expect(sec.second).toBeNull();
    expect(sec.secondStories).toEqual([{ id: roots!.id, title: roots!.title_ko, quote: roots!.quote_ko, text: roots!.text_ko }]);
    // книга на одном языке — без второго языка вовсе
    const one = composeBook({ ...DEMO_BOOK, voiceUrl, builtAt, langs: ["ru"], sections: [section("roots", { ru: RU, ko: KO }, [roots!.id])] });
    expect([one.sections[0]!.second, one.sections[0]!.secondStories, one.sections[0]!.blockKo]).toEqual([null, [], ""]);
  });

  it("номера глав — по карте жизни среди разделов книги; «Слова внукам» — главой после разделителя", () => {
    const book = composeBook({
      ...DEMO_BOOK,
      voiceUrl,
      builtAt,
      sections: [section("legacy", { ru: RU }, [legacy.id]), section("childhood", { ru: RU, ko: KO }, [childhood!.id]), section("roots", { ru: RU, ko: KO }, [roots!.id])],
    });
    expect(book.sections.map((x) => [x.block, x.number])).toEqual([["roots", 1], ["childhood", 2], ["legacy", 7]]);
    expect(book.units.filter((u) => u.kind === "section")).toHaveLength(2);
    expect(book.legacy.section?.block).toBe("legacy");
    expect(book.legacy.chapters).toEqual([]);
  });

  it("докупленный язык: перевод главы целиком, если готов; иначе — переводы её историй, как раньше", () => {
    const kk = DEMO_BOOK.stories.map((st) => ({ story_id: st.id, lang: "kk" as const, title: `Әңгіме ${st.id.slice(-1)}`, text: "Мен 1940 жылы Үштөбеде дүниеге келдім.", quote: null }));
    const input = { ...DEMO_BOOK, voiceUrl, builtAt, langs: ["ru", "ko", "kk"] as const, texts: kk, extraLangs: ["kk"] as const };
    const whole = composeBook({ ...input, sections: [section("roots", { ru: RU, ko: KO, kk: KK }, [roots!.id])] }).extras[0]!;
    expect(whole.chapters[0]).toEqual(expect.objectContaining({ id: sectionKey("roots"), block: "Корни", title: "Тамырымыз сонда", quote: "Тамырымыз сонда, ал өміріміз осында." }));
    expect(whole.chapters[0]!.pieces).toEqual(KK.pieces);
    expect(whole.chapters).toHaveLength(7);
    const byStories = composeBook({ ...input, sections: [section("roots", { ru: RU, ko: KO }, [roots!.id])] }).extras[0]!;
    expect(byStories.chapters.map((c) => c.id)).toEqual(composeBook(input).extras[0]!.chapters.map((c) => c.id));
  });
});

describe("PDF: глава-раздел (#464)", () => {
  it("RU + KR: главы-разделы и истории в одной книге — собирается, оглавление с номерами, корейский без пропусков", async () => {
    const r = await renderBook({
      ...DEMO_BOOK,
      voiceUrl,
      builtAt,
      sections: [section("roots", { ru: RU, ko: KO }, [roots!.id]), section("childhood", { ru: RU }, [childhood!.id]), section("legacy", { ru: RU, ko: KO }, [legacy.id])],
    });
    if (process.env.BOOK_SECTIONS_OUT) writeFileSync(process.env.BOOK_SECTIONS_OUT, r.pdf);
    expect(r.pdf.toString("latin1").startsWith("%PDF-")).toBe(true);
    expect(r.chapters).toBe(7); // 3 главы-раздела + 4 истории
    // #623: главы-разделы (их buildBook отдаёт в ответе сборки с флагом book_assembler) и рассказы книги
    expect(r.sections).toBe(new Set(DEMO_BOOK.stories.map((s) => s.block)).size);
    expect(r.stories).toBe(DEMO_BOOK.stories.length);
    expect(r.pageCount).toBe(countPages(r.pdf));
    expect(r.pageCount).toBeGreaterThanOrEqual(1 + 1 + 3 * 2 + 4 * 2 + 1 + 1); // обложка, оглавление, 3 главы и 4 истории RU | KR, разделитель, последняя
    expect(r.missingKorean).toEqual([]);
  }, 60_000);

  it("RU + KZ + докупленный KR, все истории вошли в главы — книга собирается и без отдельных историй", async () => {
    const one = { ...DEMO_BOOK, stories: [roots!], voiceUrl, builtAt, langs: ["ru", "kk", "ko"] as const, extraLangs: ["ko"] as const };
    const r = await renderBook({ ...one, sections: [section("roots", { ru: RU, kk: KK, ko: KO }, [roots!.id])] });
    if (process.env.BOOK_SECTIONS_KK_OUT) writeFileSync(process.env.BOOK_SECTIONS_KK_OUT, r.pdf);
    expect(r.chapters).toBe(1);
    expect({ sections: r.sections, stories: r.stories }).toEqual({ sections: 1, stories: 1 });
    expect(r.pageCount).toBeGreaterThanOrEqual(1 + 1 + 2 + 2 + 1); // обложка, оглавление, RU + KZ, разделитель + KR, последняя
    expect(r.missingKorean).toEqual([]);
  }, 60_000);
});
