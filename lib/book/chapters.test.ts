import { describe, expect, it } from "vitest";
import type { BookChapter as ChapterRow } from "@/lib/types";
import { chapterListenKey, chapterNumber, chapterPieces, chapterWords, readyChapters, shownEpigraph, shownTitle, storiesInChapterOrder } from "./chapters";
import { chapterListenPath, chapterListenUrl, listenPath, signListen, verifyChapterListen, verifyListen } from "./qr";
import { chapterVoiceCaption } from "./narrator";

const ST = "5f2194db-a5f5-4d2e-b3fa-09d14f903b71";

function row(patch: Partial<ChapterRow>): ChapterRow {
  return {
    id: crypto.randomUUID(),
    family_id: "fam",
    storyteller_id: ST,
    block: "roots",
    lang: "ru",
    title: "Мы из рода Жалайыр",
    text: "Я родилась в ауле под Талдықорғаном.\n\nӘкем — Ахмет\nАтам — Сейіт\nАрғы атам — Жақып\n\nАпа пекла бауырсақи.",
    story_order: ["s1", "s2"],
    captions: [{ paragraph: 2, text: "Апа", item: "R3" }],
    epigraph: "«Корень у нас один»",
    source_hash: "h1",
    scores: {},
    checks: [],
    gaps: [],
    status: "ready",
    error: null,
    attempts: 1,
    created_at: "2026-12-01T00:00:00Z",
    updated_at: "2026-12-01T00:00:00Z",
    ...patch,
  };
}

describe("#464 чтение book_chapters — контракт из комментария в #464", () => {
  it("абзацы через пустую строку, «лесенка» — строки через одиночный перевод строки, подзаголовок — перед своим абзацем", () => {
    expect(chapterPieces(row({}))).toEqual([
      { kind: "para", text: "Я родилась в ауле под Талдықорғаном." },
      { kind: "ladder", lines: ["Әкем — Ахмет", "Атам — Сейіт", "Арғы атам — Жақып"] },
      { kind: "caption", text: "Апа" },
      { kind: "para", text: "Апа пекла бауырсақи." },
    ]);
  });

  it("подзаголовок несуществующего абзаца и пустой подзаголовок не печатаются; пустой текст — пусто", () => {
    const pieces = chapterPieces({ text: "Один.\r\n\r\nДва.", captions: [{ paragraph: 7, text: "Лишний", item: "x" }, { paragraph: 0, text: "  ", item: "y" }] });
    expect(pieces).toEqual([{ kind: "para", text: "Один." }, { kind: "para", text: "Два." }]);
    expect(chapterPieces({ text: null, captions: [] })).toEqual([]);
  });

  it("показываем только ready; перевод — только готовый и с той же сборки (source_hash)", () => {
    const rows = [
      row({}),
      row({ lang: "kk", title: "Жалайыр руынанбыз", text: "Мен ауылда тудым.", captions: [], epigraph: "Тамырымыз бір" }),
      row({ lang: "ko", text: "나는 마을에서 태어났다.", captions: [], source_hash: "old" }), // перевод прежней сборки
      row({ block: "childhood", status: "rejected" }),
      row({ block: "youth", status: "checking" }),
      row({ block: "work", lang: "kk", text: "Тек аударма." }), // перевод без готовой русской главы
      row({ block: "love", storyteller_id: "other" }),
    ];
    const ready = readyChapters(rows, ST);
    expect([...ready.keys()]).toEqual(["roots"]);
    const roots = ready.get("roots")!;
    expect(Object.keys(roots.texts).sort()).toEqual(["kk", "ru"]);
    expect(roots.texts.ru.epigraph).toBe("Корень у нас один"); // кавычки ставит вёрстка
    expect(roots.texts.kk!.title).toBe("Жалайыр руынанбыз");
    expect(roots.storyOrder).toEqual(["s1", "s2"]);
    expect(chapterWords(roots.texts.ru)).toBeGreaterThan(10);
    expect(readyChapters(rows, null).size).toBe(0);
    expect(readyChapters([row({ status: "failed" })], ST).size).toBe(0);
    expect(readyChapters([row({ text: "  " })], ST).size).toBe(0);
  });

  it("#494 вариант «г»: перевод с major / смыслом ≤ 3 после повтора главой не показываем — на этом языке рассказы", () => {
    const back = (meaning: number, major: number, review: boolean) => ({ back: { meaning, major: Array.from({ length: major }, () => ({ fragment: "x", back: "", ru: "", issue: "имя" })), minor: 0, review, model: "m" } });
    const rows = [
      row({}),
      row({ lang: "ko", text: "나는 마을에서 태어났다.", captions: [], scores: back(3, 1, true) }),
      row({ lang: "kk", text: "Мен ауылда тудым.", captions: [], scores: back(5, 0, false) }),
    ];
    const roots = readyChapters(rows, ST).get("roots")!;
    expect(Object.keys(roots.texts).sort()).toEqual(["kk", "ru"]); // русская глава и чистый kk — как были
    // смысл ≤ 3 без major — тоже рассказами; обратный перевод не состоялся (error, review false) — показываем
    expect(readyChapters([row({}), row({ lang: "ko", text: "글.", captions: [], scores: back(2, 0, true) })], ST).get("roots")!.texts.ko).toBeUndefined();
    expect(readyChapters([row({}), row({ lang: "ko", text: "글.", captions: [], scores: { back: { meaning: null, major: [], minor: 0, review: false, model: "", error: "429" } } })], ST).get("roots")!.texts.ko).toBeDefined();
    // глава из казахского оригинала: русский перевод с пометкой не скрываем — книга читается по-русски
    const kkMain = row({ lang: "kk", text: "Мен ауылда тудым.", captions: [], scores: { origin: "kk" } });
    const ruTr = row({ lang: "ru", scores: { from: "kk", ...back(3, 1, true) } });
    expect(readyChapters([kkMain, ruTr], ST).get("roots")!.texts.ru).toBeDefined();
  });

  it("эпиграф, повторяющий первую фразу главы или подзаголовок, не показываем (staging 01.12); свой — показываем", () => {
    const pieces = chapterPieces({ text: "Саман үй, две комнаты, кухня. На полу текемет.\n\nАпа пекла хлеб.", captions: [{ paragraph: 0, text: "Дом", item: "C1" }] });
    expect(shownEpigraph({ title: "Саман үй и текемет", epigraph: "«Саман үй, две комнаты, кухня.»" }, pieces)).toBeNull();
    expect(shownEpigraph({ title: "Родной язык не забывайте", epigraph: "Родной язык не забывайте." }, pieces)).toBeNull();
    expect(shownEpigraph({ title: "Саман үй", epigraph: "Апа пекла хлеб." }, pieces)).toBe("Апа пекла хлеб."); // фраза из середины главы — настоящий эпиграф
    expect(shownEpigraph({ title: null, epigraph: "  " }, pieces)).toBeNull();
    const love = [{ id: "1", family_id: "f", storyteller_id: ST, block: "love", lang: "ru", status: "ready", title: "Песня под домбру", epigraph: "На тое Серик на домбре играл.", text: "На тое Серик на домбре играл.\n\nПотом той.", captions: [], story_order: [], source_hash: "h" }] as unknown as ChapterRow[];
    expect(readyChapters(love, ST).get("love")!.texts.ru.epigraph).toBeNull();
    expect(readyChapters(love, ST).get("love")!.texts.ru.pieces[0]).toEqual({ kind: "para", text: "На тое Серик на домбре играл." }); // текст главы не трогаем
  });

  it("находка Данила 04.12: подзаголовок главы = её первая фраза («Уштобе, сорок первый») — подзаголовок не показываем; у перевода — так же", () => {
    const pieces = chapterPieces({ text: "Уштобе, сорок первый. Привезли нас осенью, в голую степь.\n\nПервую зиму жили в землянке.", captions: [] });
    expect(shownTitle({ title: "Уштобе, сорок первый" }, pieces)).toBeNull();
    expect(shownTitle({ title: "«Уштобе, сорок первый.»" }, pieces)).toBeNull();
    expect(shownTitle({ title: "Уштобе, сорок" }, pieces)).toBeNull(); // начало первой фразы
    expect(shownTitle({ title: "Уштобе" }, pieces)).toBe("Уштобе"); // одно слово — название, а не повтор фразы
    expect(shownTitle({ title: "Первая зима в землянке" }, pieces)).toBe("Первая зима в землянке");
    expect(shownTitle({ title: "Привезли нас осенью" }, pieces)).toBe("Привезли нас осенью"); // вторая фраза — не начало главы
    expect(shownTitle({ title: null }, pieces)).toBeNull();
    // подзаголовок пункта костяка перед первым абзацем сравнению не мешает; лесенка первой — не фраза
    expect(shownTitle({ title: "Уштобе, сорок первый" }, chapterPieces({ text: "Уштобе, сорок первый. Привезли нас осенью.", captions: [{ paragraph: 0, text: "Откуда мы", item: "R2" }] }))).toBeNull();
    expect(shownTitle({ title: "Дед" }, chapterPieces({ text: "Дед — Ким Ен Себ\nОтец — Ким Сан Хо\nЯ — Ким Чер Су", captions: [] }))).toBe("Дед");
    // страница семьи и PDF читают главу через readyChapters: заголовка нет — глава называется разделом, текст тот же
    const ru = row({ block: "hardship", title: "Уштобе, сорок первый", epigraph: null, text: "Уштобе, сорок первый. Привезли нас осенью, в голую степь.", captions: [], source_hash: "h" });
    const ko = row({ block: "hardship", lang: "ko", title: "우슈토베, 1941년", epigraph: null, text: "우슈토베, 1941년. 가을에 우리를 텅 빈 초원으로 데려왔다.", captions: [], source_hash: "h" });
    const got = readyChapters([ru, ko], ST).get("hardship")!;
    expect(got.texts.ru).toMatchObject({ title: null, pieces: [{ kind: "para", text: "Уштобе, сорок первый. Привезли нас осенью, в голую степь." }] });
    expect(got.texts.ko!.title).toBeNull();
    const fine = readyChapters([{ ...ru, title: "Первая зима в землянке" }, { ...ko, title: "토굴에서 보낸 첫 겨울" }], ST).get("hardship")!;
    expect([fine.texts.ru.title, fine.texts.ko!.title]).toEqual(["Первая зима в землянке", "토굴에서 보낸 첫 겨울"]);
  });

  it("номер главы — по карте жизни среди разделов книги; истории — по порядку главы, новые — в конце", () => {
    expect(chapterNumber("roots", ["roots", "youth", null])).toBe(1);
    expect(chapterNumber("youth", ["youth", "roots", "legacy"])).toBe(2);
    expect(chapterNumber("legacy", ["roots", "youth", "legacy"])).toBe(3);
    const stories = [{ id: "a" }, { id: "b" }, { id: "c" }];
    expect(storiesInChapterOrder(["c", "нет", "a"], stories)).toEqual({ inChapter: [{ id: "c" }, { id: "a" }], later: [{ id: "b" }] });
  });
});

describe("#464 один QR на главу → страница голосов главы", () => {
  const KEY = "listen-secret";
  it("ссылка главы подписана своим ключом: не подходит другому разделу, рассказчику и странице истории", () => {
    const path = chapterListenPath(ST, "roots", KEY);
    expect(path).toMatch(new RegExp(`^/listen/chapter/${ST}/roots\\?s=[A-Za-z0-9_-]{22}$`));
    const sig = new URL(`https://x${path}`).searchParams.get("s")!;
    expect(verifyChapterListen(ST, "roots", sig, KEY)).toBe(true);
    expect(verifyChapterListen(ST, "childhood", sig, KEY)).toBe(false);
    expect(verifyChapterListen("00000000-0000-4000-8000-000000000001", "roots", sig, KEY)).toBe(false);
    expect(verifyListen(ST, sig, KEY)).toBe(false); // подпись главы не открывает /listen/<id>
    expect(verifyChapterListen(ST, "roots", signListen(ST, KEY), KEY)).toBe(false); // и наоборот
    expect(chapterListenUrl("https://kniga.example/", ST, "roots", KEY)).toBe(`https://kniga.example${path}`);
    expect(chapterListenKey(ST, "roots")).toBe(`chapter:${ST}:roots`);
  });

  it("ссылки историй не изменились", () => {
    expect(listenPath(ST, KEY)).toBe(`/listen/${ST}?s=${signListen(ST, KEY)}`);
  });

  it("подпись QR — по полу рассказчика (narratorGender), не знаем — нейтрально", () => {
    expect(chapterVoiceCaption("f")).toBe("Послушайте эту главу её голосом");
    expect(chapterVoiceCaption("m")).toBe("Послушайте эту главу его голосом");
    expect(chapterVoiceCaption(null)).toBe("Послушайте эту главу голосом рассказчика");
  });
});
