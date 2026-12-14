// #464 (флаг book_assembler): глава-раздел сборщика в PDF — сплошной текст, один QR главы, подзаголовки, «лесенка».
import { writeFileSync } from "node:fs";
import * as mupdf from "mupdf";
import { describe, expect, it } from "vitest";
import { chapterPieces, type ChapterText } from "../chapters";
import { DEMO_BOOK } from "./demo";
import { composeBook, sectionKey, type BookStory, type SectionInput } from "./model";
import { orphanStories, orphanStoryId } from "../pieces";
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

describe("Д7a: раздел, где пропущены все вопросы, в PDF не печатается", () => {
  it("запись-отказ (status skipped) главой не становится: ни раздела, ни истории, ни её слов; номера глав те же", () => {
    const refusal = { ...roots!, id: "55555555-0000-4000-8000-000000000001", block: "hardship" as const, status: "skipped" as const, title: null, text_ru: "Бұл туралы айтқым келмейді.", text_ko: null, parent_story_id: null };
    const base = composeBook({ ...DEMO_BOOK, voiceUrl, builtAt });
    const book = composeBook({ ...DEMO_BOOK, stories: [...DEMO_BOOK.stories, refusal], voiceUrl, builtAt, sections: [section("hardship", { ru: RU }, [refusal.id])] });
    expect(book.sections).toEqual([]);
    expect(book.chapters.map((c) => c.id)).toEqual(base.chapters.map((c) => c.id));
    expect(book.chapters.map((c) => c.id)).not.toContain(refusal.id);
    expect(JSON.stringify(book)).not.toContain("айтқым келмейді");
  });
});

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

// Находки Данила 04.12 (staging, флаги book_assembler + multi_topic):
//   2) в PDF нет главы «Традиции и кухня», хотя на странице семьи она есть, — глава собрана из одних перенесённых
//      кусков (#735): своих рассказов в разделе нет, и книга её пропускала, сколько бы раз PDF ни пересобирали;
//   1) у раздела «Трудные времена», собранного только из перенесённых кусков и показанного рассказами, заголовком главы и
//      строкой оглавления стала подпись «Из рассказа «В сорок первом в Уштобе» (глава «Корни»)».
describe("04.12: раздел, собранный только из перенесённых кусков, в книге", () => {
  /** Текст страниц без пробелов и переносов (разрядка и перенос строк дают пробелы внутри слов) */
  const pages = (pdf: Uint8Array): string[] => {
    const doc = mupdf.Document.openDocument(pdf, "application/pdf");
    const out: string[] = [];
    for (let i = 0; i < doc.countPages(); i++) out.push(doc.loadPage(i).toStructuredText("preserve-whitespace").asText().replace(/\s+/g, ""));
    return out;
  };
  const squeeze = (t: string) => t.replace(/\s+/g, "");
  // у рассказчика нет своих рассказов ни в «Традициях и кухне», ни в «Трудных временах»
  const own = DEMO_BOOK.stories.filter((x) => x.block !== "traditions" && x.block !== "hardship");
  const rootsStory = { ...roots!, title: "В сорок первом в Уштобе" };
  const stories = own.map((x) => (x.id === roots!.id ? rootsStory : x));
  const KITCHEN = text("ru", null, null, "Мама у нас была мастерица, руки золотые. Хансик, кукси, чимчи — всё это она готовила сама, на всю семью.");
  const kitchen: SectionInput = { ...section("traditions", { ru: KITCHEN }, [roots!.id]), pieces: [roots!.id] };
  const CAPTION = "Из рассказа «В сорок первом в Уштобе» (глава «Корни»)";
  const HARD = "Зимой сорок первого хлеба не было вовсе, ели жмых.";
  const moved = orphanStories(new Map([["hardship", [{ storyId: roots!.id, title: rootsStory.title, from: "roots", fromRu: "Корни", to: "hardship", text: HARD }]]]), stories);

  it("глава из одних кусков печатается главой со своим номером; исходный рассказ остаётся в своём разделе", () => {
    const book = composeBook({ ...DEMO_BOOK, stories, voiceUrl, builtAt, sections: [kitchen] });
    expect(book.sections.map((x) => [x.block, x.number, x.blockRu, x.storyIds])).toEqual([["traditions", 6, "Традиции и кухня", []]]);
    // «Корни» — рассказами, как были: рассказ, из которого взят кусок, не «вошёл» в чужую главу
    expect(book.chapters.some((c) => c.id === roots!.id)).toBe(true);
    const toc = book.groups.map((g) => [g.ru, g.section ? `Глава ${g.section.number}` : `ГЛАВА ${g.number}`]);
    expect(toc).toEqual([["Корни", "ГЛАВА 1"], ["Детство", "ГЛАВА 2"], ["Юность и учёба", "ГЛАВА 3"], ["Работа и дело", "ГЛАВА 4"], ["Любовь и семья", "ГЛАВА 5"], ["Традиции и кухня", "Глава 6"]].slice(0, toc.length));
    expect(toc.at(-1)).toEqual(["Традиции и кухня", "Глава 6"]);
    // «Слова внукам» — после неё: номер учитывает главу из кусков
    const withLegacy = composeBook({ ...DEMO_BOOK, stories, voiceUrl, builtAt, sections: [kitchen, section("legacy", { ru: RU }, [legacy.id])] });
    expect(withLegacy.sections.map((x) => [x.block, x.number])).toEqual([["traditions", 6], ["legacy", 7]]);
  });

  it("без отметки кусков (без multi_topic) глава без своих рассказов не печатается — как раньше; рассказа-источника нет в книге — тоже", () => {
    const base = composeBook({ ...DEMO_BOOK, stories, voiceUrl, builtAt });
    expect(composeBook({ ...DEMO_BOOK, stories, voiceUrl, builtAt, sections: [section("traditions", { ru: KITCHEN }, [roots!.id])] })).toEqual({ ...base, sections: [] });
    const gone = stories.filter((x) => x.id !== roots!.id);
    expect(composeBook({ ...DEMO_BOOK, stories: gone, voiceUrl, builtAt, sections: [kitchen] }).sections).toEqual([]);
    // обычная глава со своими рассказами и чужим куском: номер, рассказы и порядок — прежние
    const mixed = composeBook({ ...DEMO_BOOK, voiceUrl, builtAt, sections: [{ ...section("childhood", { ru: RU }, [childhood!.id, roots!.id]), pieces: [roots!.id] }] });
    expect(mixed).toEqual(composeBook({ ...DEMO_BOOK, voiceUrl, builtAt, sections: [section("childhood", { ru: RU }, [childhood!.id])] }));
  });

  it("кусок в разделе без своих рассказов: заголовок записи — название раздела, «Из рассказа «…»» — подпись, а не заголовок", () => {
    expect(moved.stories).toHaveLength(1);
    expect(moved.stories[0]).toMatchObject({ id: orphanStoryId({ storyId: roots!.id, to: "hardship" }), block: "hardship", title: "Трудные времена", source: CAPTION, text_ru: HARD });
    const book = composeBook({ ...DEMO_BOOK, stories: [...stories, ...(moved.stories as BookStory[])], voiceUrl: (id) => voiceUrl(moved.sourceOf.get(id) ?? id), builtAt, sections: [kitchen] });
    const piece = book.chapters.find((c) => c.block === "hardship")!;
    expect(piece).toMatchObject({ title: "Трудные времена", blockRu: "Трудные времена", source: CAPTION, textRu: HARD, voiceUrl: voiceUrl(roots!.id) });
    const group = book.groups.find((g) => g.ru === "Трудные времена")!;
    expect(group.chapters.map((c) => c.title)).toEqual(["Трудные времена"]);
    expect(JSON.stringify(book.groups.map((g) => g.chapters.map((c) => c.title)))).not.toContain("Из рассказа");
    // у обычных рассказов подписи нет — модель книги без кусков та же
    expect(book.chapters.filter((c) => c.source)).toHaveLength(1);
    // рядом со своими рассказами раздела кусок называется подписью, как раньше (заголовком раздела он не станет)
    const beside = orphanStories(new Map([["childhood", [{ storyId: roots!.id, title: rootsStory.title, from: "roots", fromRu: "Корни", to: "childhood", text: HARD }]]]), stories);
    expect(beside.stories[0]).toMatchObject({ title: CAPTION });
    expect(beside.stories[0]!.source).toBeUndefined();
  });

  it("PDF: «Традиции и кухня» — глава книги и строка оглавления; «Трудные времена» — заголовок, подпись «Из рассказа…» только под ним", async () => {
    const r = await renderBook({ ...DEMO_BOOK, langs: ["ru"], stories: [...stories, ...(moved.stories as BookStory[])], voiceUrl: (id) => voiceUrl(moved.sourceOf.get(id) ?? id), builtAt, sections: [kitchen] });
    if (process.env.BOOK_PIECES_OUT) writeFileSync(process.env.BOOK_PIECES_OUT, r.pdf);
    const p = pages(r.pdf);
    const toc = p.find((x) => x.includes("СОДЕРЖАНИЕ"))!;
    expect(toc).toContain(squeeze("ТРАДИЦИИ И КУХНЯ"));
    expect(toc).toContain("Глава7"); // «Глава 7» — после «Трудных времён» (глава 6 рассказами)
    expect(toc).toContain(squeeze("ГЛАВА 6 · ТРУДНЫЕ ВРЕМЕНА"));
    expect(toc).not.toContain(squeeze("Из рассказа"));
    const chapter = p.find((x) => x.includes(squeeze("Хансик, кукси, чимчи")))!;
    expect(chapter).toContain(squeeze("ГЛАВА 7 · ТРАДИЦИИ И КУХНЯ Традиции и кухня"));
    const hard = p.find((x) => x.includes(squeeze(HARD)))!;
    expect(hard).toContain(squeeze(`Трудные времена${CAPTION}`));
    expect(r.sections).toBe(new Set([...stories.map((x) => x.block), "hardship", "traditions"]).size);
  }, 60_000);
});
