// #684, #685 (флаг multi_topic): показ кусков, перенесённых между главами, — ссылка на исходный рассказ и кусок,
// который не пропадает, пока глава-получатель не показана главой. Чистые функции, без базы и ИИ.
import { describe, expect, it } from "vitest";
import type { BookChapter as ChapterRow, LifeBlock } from "@/lib/types";
import { KIM_YOUTH } from "./assemble/multi-topic.fixture";
import { chapterPieces } from "./chapters";
import { DEMO_BOOK } from "./pdf/demo";
import { composeBook, type ChapterStory, type SectionInput } from "./pdf/model";
import { chapterForeign, foreignCaption, orphanPieces, orphanStories, orphanStoryId, storedPieces, withPieceSections } from "./pieces";

const ST = "5f2194db-a5f5-4d2e-b3fa-09d14f903b71";
const Y = KIM_YOUTH.id;
const W = "11111111-0000-4000-8000-000000000003";

function row(block: LifeBlock, patch: Partial<ChapterRow> = {}): ChapterRow {
  return {
    id: crypto.randomUUID(),
    family_id: "fam",
    storyteller_id: ST,
    block,
    lang: "ru",
    title: null,
    text: "Текст главы одним связным рассказом.",
    story_order: [],
    captions: [],
    epigraph: null,
    source_hash: `h-${block}`,
    scores: {},
    checks: [],
    gaps: [],
    status: "ready",
    error: null,
    attempts: 1,
    created_at: "2026-12-03T00:00:00Z",
    updated_at: "2026-12-03T00:00:00Z",
    ...patch,
  } as ChapterRow;
}

const stories = [
  { id: Y, block: "youth" as LifeBlock, title: "Школа и институт", text_ru: KIM_YOUTH.text_ru, created_at: "2026-12-01T10:01:00Z" },
  { id: W, block: "work" as LifeBlock, title: "Сорок лет на рисе", text_ru: "Медаль мне дали в семьдесят девятом за сорт риса.", created_at: "2026-12-01T10:02:00Z" },
];
// «Юность» Кима: предложение 3 (агрономом в совхоз) ушло в «Работу», 4 (танцы с Галей) — в «Любовь»
const out = { fragments: { out: [{ storyId: Y, block: "work", items: ["W1", "W3"], sentences: [3] }], in: [], kept: [] } };
const into = { fragments: { in: [{ storyId: Y, block: "youth", items: ["W1", "W3"], sentences: [3], spans: [{ index: 0, from: 1, to: 9 }] }], out: [], kept: [] } };
const PIECE = "В шестьдесят втором пришёл агрономом в совхоз и в первый же день утонул в сапогах на чеке.";

describe("куски в строке главы", () => {
  it("scores.fragments читаются с проверкой: кривое пропускаем, показ не роняем", () => {
    expect(storedPieces(row("work", { scores: into }), "in")).toEqual([{ storyId: Y, block: "youth", items: ["W1", "W3"], sentences: [3] }]);
    expect(storedPieces(row("work", { scores: into }), "out")).toEqual([]);
    expect(storedPieces(row("work", { scores: { fragments: { in: [null, { storyId: 5 }, { storyId: Y, block: "нет такого" }, { storyId: Y, block: "youth", sentences: [1, -2, "x", 2.5] }] } } }), "in")).toEqual([
      { storyId: Y, block: "youth", items: [], sentences: [1] },
    ]);
    expect(storedPieces(row("work", { scores: { fragments: "мусор" } }), "in")).toEqual([]);
    expect(storedPieces(undefined, "out")).toEqual([]);
  });

  it("подпись: «Из рассказа «<заголовок>» (глава «<раздел>»)»; без заголовка — по разделу; свои кавычки заголовка не двоятся", () => {
    expect(foreignCaption({ title: "Школа и институт", fromRu: "Юность и учёба" })).toBe("Из рассказа «Школа и институт» (глава «Юность и учёба»)");
    expect(foreignCaption({ title: "«Рис — наш хлеб»", fromRu: "Юность и учёба" })).toBe("Из рассказа «Рис — наш хлеб» (глава «Юность и учёба»)");
    expect(foreignCaption({ title: null, fromRu: "Юность и учёба" })).toBe("Из рассказа главы «Юность и учёба»");
  });
});

describe("#684: ссылка «Из рассказа «…»» у чужого куска главы", () => {
  it("глава «Работа» с куском из «Юности» — ссылка на исходный рассказ", () => {
    const rows = [row("work", { scores: into }), row("youth", { scores: out })];
    expect(chapterForeign(rows, ST, "work", stories)).toEqual([{ storyId: Y, title: "Школа и институт", from: "youth", fromRu: "Юность и учёба", to: "work", text: null }]);
    expect(chapterForeign(rows, ST, "youth", stories)).toEqual([]);
  });

  it("рассказа нет среди загруженных / другой рассказчик / кусков нет — строки нет; повтор рассказа — одна строка", () => {
    const rows = [row("work", { scores: { fragments: { in: [...into.fragments.in, ...into.fragments.in] } } })];
    expect(chapterForeign(rows, ST, "work", stories)).toHaveLength(1);
    expect(chapterForeign(rows, ST, "work", stories.slice(1))).toEqual([]);
    expect(chapterForeign(rows, "другой", "work", stories)).toEqual([]);
    expect(chapterForeign(rows, null, "work", stories)).toEqual([]);
    expect(chapterForeign([row("work")], ST, "work", stories)).toEqual([]);
  });

  it("куски читаются из главной строки главы, а не из перевода", () => {
    const rows = [row("work", { lang: "ko", scores: { from: "ru" }, text: "번역" }), row("work", { scores: into })];
    expect(chapterForeign(rows, ST, "work", stories).map((p) => p.storyId)).toEqual([Y]);
  });
});

describe("#685: кусок унесён, а глава-получатель не показана главой — кусок виден в её разделе", () => {
  const orphan = [{ storyId: Y, title: "Школа и институт", from: "youth", fromRu: "Юность и учёба", to: "work", text: PIECE }];

  it("«Работа» отклонена проверками — кусок из «Юности» показывается в разделе «Работа» текстом", () => {
    const got = orphanPieces([row("youth", { scores: out }), row("work", { status: "rejected", scores: into })], ST, stories);
    expect([...got.keys()]).toEqual(["work"]);
    expect(got.get("work")).toEqual(orphan);
  });

  it("Л5b (#1375): глава на языке рассказа — текст куска из оригинала истории на этом языке", () => {
    const kkRows = [row("youth", { lang: "kk", scores: { ...out, origin: "kk" } }), row("youth", { scores: { from: "kk" } }), row("work", { status: "rejected", scores: into })];
    const native = stories.map((s) => (s.id === Y ? { ...s, text_ru: null, original: { lang: "kk", text: s.text_ru ?? null } } : s));
    expect(orphanPieces(kkRows, ST, native).get("work")).toEqual(orphan);
    expect(orphanPieces(kkRows, ST, stories).get("work")?.[0]?.text).toBeNull(); // без оригинала — только ссылка, как было
  });

  it("строки главы-получателя ещё нет (собирается) или человек вернул её к рассказам — кусок тоже виден", () => {
    expect(orphanPieces([row("youth", { scores: out })], ST, stories).get("work")).toEqual(orphan);
    expect(orphanPieces([row("youth", { scores: out }), row("work", { status: "assembling", text: null })], ST, stories).get("work")).toEqual(orphan);
    const back = row("work", { scores: into, review: { show: "stories", hash: "h-work", by: "family", at: "2026-12-03T10:00:00Z" } as ChapterRow["review"] });
    expect(orphanPieces([row("youth", { scores: out }), back], ST, stories).get("work")).toEqual(orphan);
  });

  it("обе главы показаны главами — кусок уже в тексте главы-получателя, ничего не добавляем", () => {
    expect(orphanPieces([row("youth", { scores: out }), row("work", { scores: into })], ST, stories).size).toBe(0);
  });

  it("исходная глава сама показана рассказами — рассказ там целиком, кусок не пропадал", () => {
    expect(orphanPieces([row("youth", { status: "rejected", scores: out }), row("work", { status: "rejected", scores: into })], ST, stories).size).toBe(0);
    expect(orphanPieces([row("youth", { status: "checking", scores: out })], ST, stories).size).toBe(0);
  });

  it("текст рассказа с тех пор стал короче, глава из казахского оригинала — только ссылка, без текста", () => {
    const short = [{ ...stories[0]!, text_ru: "Школа у меня была в Уштобе." }, stories[1]!];
    expect(orphanPieces([row("youth", { scores: out })], ST, short).get("work")![0]!.text).toBeNull();
    // главная строка — казахская сборка (origin kk), русская — её перевод: номера предложений — по оригиналу
    const kk = [row("youth", { lang: "kk", scores: { ...out, origin: "kk" } }), row("youth", { lang: "ru", scores: { from: "kk" } })];
    expect(orphanPieces(kk, ST, stories).get("work")![0]!.text).toBeNull();
  });

  it("рассказа нет / он записан в другом разделе / кусок «в свою же главу» — пропускаем", () => {
    expect(orphanPieces([row("youth", { scores: out })], ST, stories.slice(1)).size).toBe(0);
    expect(orphanPieces([row("youth", { scores: out })], ST, [{ ...stories[0]!, block: "roots" as LifeBlock }]).size).toBe(0);
    expect(orphanPieces([row("youth", { scores: { fragments: { out: [{ storyId: Y, block: "youth", sentences: [3] }] } } })], ST, stories).size).toBe(0);
    expect(orphanPieces([row("youth", { scores: out })], undefined, stories).size).toBe(0);
  });
});

describe("#685: кусок в книге (PDF) — запись раздела, который печатается рассказами", () => {
  const voiceUrl = (id: string) => `https://kniga.example/listen/${id}`;
  const [first, second] = DEMO_BOOK.stories as ChapterStory[];
  const blockA = first!.block as LifeBlock;
  const blockB = second!.block as LifeBlock;
  const text = { lang: "ru" as const, title: null, epigraph: null, pieces: chapterPieces({ text: "Глава одним текстом.\n\nВторой абзац главы.", captions: [] }) };
  const sections: SectionInput[] = [{ block: blockA, texts: { ru: text }, storyOrder: [first!.id], voiceUrl: voiceUrl("chapter") }];
  const body = "Первое предложение рассказа. Второе предложение уходит в другой раздел. Третье остаётся дома.";
  const mine = [
    { id: first!.id, block: blockA, title: "Первый рассказ", text_ru: body, created_at: first!.created_at },
    { id: second!.id, block: blockB, title: "Второй рассказ", text_ru: second!.text_ru, created_at: second!.created_at },
  ];
  const rows = [row(blockA, { scores: { fragments: { out: [{ storyId: first!.id, block: blockB, items: ["W1"], sentences: [1] }] } } })];

  it("кусок печатается в разделе-получателе: «Из рассказа «…» (глава «…»)», текст куска, QR — голос исходного рассказа", () => {
    expect(blockA).not.toBe(blockB);
    const moved = orphanStories(orphanPieces(rows, ST, mine), mine);
    expect(moved.stories).toHaveLength(1);
    const id = orphanStoryId({ storyId: first!.id, to: blockB });
    expect(moved.stories[0]).toMatchObject({ id, block: blockB, text_ru: "Второе предложение уходит в другой раздел.", status: "ready", parent_story_id: null });
    expect(moved.sourceOf.get(id)).toBe(first!.id);

    const model = composeBook({ ...DEMO_BOOK, sections, stories: [...(DEMO_BOOK.stories as ChapterStory[]), ...moved.stories], voiceUrl: (x) => voiceUrl(moved.sourceOf.get(x) ?? x) });
    const piece = model.chapters.find((c) => c.id === id)!;
    expect(piece).toMatchObject({ block: blockB, textRu: "Второе предложение уходит в другой раздел.", voiceUrl: voiceUrl(first!.id) });
    expect(piece.title).toMatch(/^Из рассказа «Первый рассказ» \(глава «.+»\)$/);
    // исходный рассказ — в своей главе-разделе, отдельной записью не печатается; кусок — рядом с рассказами получателя
    expect(model.chapters.some((c) => c.id === first!.id)).toBe(false);
    const group = model.groups.find((g) => g.chapters.some((c) => c.id === id))!;
    expect(group.chapters.map((c) => c.id)).toContain(second!.id);
  });

  it("кусков нет — книге нечего добавить (без флага так всегда: модель книги та же)", () => {
    const none = orphanStories(orphanPieces([row(blockA)], ST, mine), mine);
    expect(none.stories).toEqual([]);
    expect(none.sourceOf.size).toBe(0);
    // кусок без текста (только ссылка) в книгу не идёт
    const short = [{ ...mine[0]!, text_ru: "Одно предложение." }, mine[1]!];
    expect(orphanStories(orphanPieces(rows, ST, short), short).stories).toEqual([]);
  });
});

// #735 (решение Данила 03.12): раздел без своих рассказов принимает куски — он тоже раздел страницы семьи.
describe("#735: раздел без своих рассказов на странице семьи", () => {
  const sec = (block: LifeBlock | null, ru: string, items: string[]) => ({ block, ru, ko: "", items });
  const page = [sec("roots", "Корни", ["r1"]), sec("youth", "Юность и учёба", ["y1"]), sec(null, "Другие рассказы", ["x"])];

  it("нет таких разделов — список тот же", () => {
    expect(withPieceSections(page, [])).toEqual(page);
    expect(withPieceSections(page, ["roots", "youth"])).toEqual(page);
  });

  it("раздел с главой из одних кусков встаёт на своё место по карте жизни, без рассказов; «без раздела» — в конце", () => {
    const got = withPieceSections(page, ["work", "childhood", "work"]);
    expect(got.map((s) => [s.block, s.items.length])).toEqual([["roots", 1], ["childhood", 0], ["youth", 1], ["work", 0], [null, 1]]);
    expect(got.find((s) => s.block === "work")!.ru).toMatch(/Работа/i);
    expect(got.find((s) => s.block === "childhood")!.ko).not.toBe("");
  });

  it("кусок унесён в раздел без своих рассказов, а его глава не показана (мало слов) — кусок виден в этом разделе", () => {
    // «Юность» показана главой, предложение 3 унесено в «Работу»; своих рассказов в «Работе» нет, глава отклонена
    const only = [stories[0]!];
    const rows = [row("youth", { scores: out }), row("work", { status: "rejected", text: null, scores: into })];
    const orphans = orphanPieces(rows, ST, only);
    expect(orphans.get("work")).toEqual([{ storyId: Y, title: "Школа и институт", from: "youth", fromRu: "Юность и учёба", to: "work", text: PIECE }]);
    const sections = withPieceSections([sec("youth", "Юность и учёба", [Y])], orphans.keys());
    expect(sections.map((s) => s.block)).toEqual(["youth", "work"]);
    // глава из одних кусков показана главой — у неё ссылка на исходный рассказ, сирот нет
    const ready = [row("youth", { scores: out }), row("work", { scores: into })];
    expect(orphanPieces(ready, ST, only).size).toBe(0);
    expect(chapterForeign(ready, ST, "work", only).map((p) => p.storyId)).toEqual([Y]);
  });
});
