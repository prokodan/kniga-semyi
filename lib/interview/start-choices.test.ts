// #233: стартовая анкета — варианты и разбор ответа формы.
import { describe, expect, it } from "vitest";
import { CULTURE_PACKS, normalizePacks, resolveBank } from "@/content/packs";
import { bookChoices, bookChoicesFor, defaultsFor, packChoices, parseStartChoices, spokenChoices, StartChoiceError, startDefaultPacks, startSummary } from "./start-choices";

describe("анкета /start (#233)", () => {
  it("варианты «Кто ваша семья?» — слои реестра по порядку, без каркасов (hidden: ua — Д7a, #281)", () => {
    expect(packChoices().map((c) => c.id)).toEqual(["koryo", "kz"]);
  });

  it("Д7a: украинский каркас скрыт с /start, но остаётся в реестре — у семей с выбранным ua пакет работает", () => {
    expect(CULTURE_PACKS.ua!.hidden).toBe(true);
    // казахский (вопросы рабочие, ждут вычитки) и корё-сарам — видны
    expect(CULTURE_PACKS.kz!.hidden).toBeUndefined();
    expect(CULTURE_PACKS.koryo!.hidden).toBeUndefined();
    // новой семье ua не выдаём: ни `?pack=ua`, ни ручкой POST /api/families
    expect(startDefaultPacks("ua")).toEqual([]);
    expect(startDefaultPacks("kz")).toEqual(["kz"]);
    expect(() => parseStartChoices({ packs: ["ua"], spoken: "ru", book: "ru" }, true)).toThrow(StartChoiceError);
    expect(() => parseStartChoices({ packs: ["kz", "ua"], spoken: "ru,kk", book: "ru,kk" }, true)).toThrow(StartChoiceError);
    // семья, у которой ua уже выбран: пакет в каноническом виде остаётся, банк собирается с вопросами слоя
    expect(normalizePacks(["general", "kz", "ua"])).toEqual(["general", "kz", "ua"]);
    expect(resolveBank(["general", "ua"], "ru").map((q) => q.ru).join("\n")).toMatch(/украинск/i);
  });

  it("язык рассказа: корё мар — только с корё-сарам, казахский — только с казахской", () => {
    expect(spokenChoices(["general"]).map((c) => c.id)).toEqual(["ru"]);
    expect(spokenChoices(["general", "koryo"]).map((c) => c.id)).toEqual(["ru,koryo", "ru"]);
    expect(spokenChoices(["general", "kz", "koryo"], true).map((c) => c.id)).toEqual(["ru,koryo", "ru", "ru,kk", "kk"]);
  });

  it("#300: «По-казахски» — только с флагом spoken_kk; «По-русски, с казахскими словами» — всегда с казахской", () => {
    expect(spokenChoices(["general", "kz"]).map((c) => c.id)).toEqual(["ru", "ru,kk"]);
    expect(spokenChoices(["general", "kz"], false).map((c) => c.id)).toEqual(["ru", "ru,kk"]);
    expect(spokenChoices(["general", "kz"], true).map((c) => c.id)).toEqual(["ru", "ru,kk", "kk"]);
    expect(() => parseStartChoices({ packs: ["kz"], spoken: "kk", book: "ru" }, true)).toThrow(/языке/);
    expect(parseStartChoices({ packs: ["kz"], spoken: "kk", book: "ru" }, true, true).spoken_langs).toEqual(["kk"]);
    expect(parseStartChoices({ packs: ["kz"], spoken: "ru,kk", book: "ru" }, true).spoken_langs).toEqual(["ru", "kk"]);
  });

  it("книга RU + KZ — только с флагом lang_kk", () => {
    expect(bookChoices(true).map((c) => c.id)).toEqual(["ru,ko", "ru,kk", "ru"]);
    expect(bookChoices(false).map((c) => c.id)).toEqual(["ru,ko", "ru"]);
  });

  it("умолчания: корё-сарам — как сегодня; казахская — RU + KZ (если можно); общий — только RU", () => {
    expect(defaultsFor(["general", "koryo", "kz"], true)).toEqual({ spoken: "ru,koryo", book: "ru,ko" });
    expect(defaultsFor(["general", "kz"], true)).toEqual({ spoken: "ru", book: "ru,kk" });
    expect(defaultsFor(["general", "kz"], false)).toEqual({ spoken: "ru", book: "ru" });
    expect(defaultsFor(["general"], true)).toEqual({ spoken: "ru", book: "ru" });
  });

  it("форма по умолчанию (корё-сарам) = умолчания базы — сегодняшний продукт", () => {
    expect(parseStartChoices({ packs: ["koryo"], spoken: "ru,koryo", book: "ru,ko" }, true)).toEqual({
      culture_packs: ["general", "koryo"],
      spoken_langs: ["ru", "koryo"],
      book_langs: ["ru", "ko"],
    });
  });

  it("несколько слоёв в порядке выбора, «просто общие» = general, пусто = general", () => {
    expect(parseStartChoices({ packs: ["kz", "koryo"], spoken: "ru,kk", book: "ru,kk" }, true)).toEqual({
      culture_packs: ["general", "kz", "koryo"],
      spoken_langs: ["ru", "kk"],
      book_langs: ["ru", "kk"],
    });
    expect(parseStartChoices({ packs: ["general"], spoken: "ru", book: "ru" }, true).culture_packs).toEqual(["general"]);
    expect(parseStartChoices({ packs: [] }, true)).toMatchObject({ culture_packs: ["general"], book_langs: ["ru"] });
  });

  it("чужие значения и RU + KZ без флага — ошибка с понятным текстом", () => {
    expect(() => parseStartChoices({ packs: ["xx"] }, true)).toThrow(StartChoiceError);
    expect(() => parseStartChoices({ packs: ["kz"], spoken: "en" }, true)).toThrow(/языке/);
    expect(() => parseStartChoices({ packs: ["kz"], spoken: "ru", book: "ru,kk" }, false)).toThrow(/языках/);
  });
});

describe("новый /start: блок «Языки и традиции» (флаг start_v2)", () => {
  it("языки книги — только уместные выбранной семье", () => {
    expect(bookChoicesFor(["general"], true).map((c) => c.id)).toEqual(["ru"]);
    expect(bookChoicesFor(["general", "koryo"], true).map((c) => c.id)).toEqual(["ru,ko", "ru"]);
    expect(bookChoicesFor(["general", "kz"], true).map((c) => c.id)).toEqual(["ru,kk", "ru"]);
    expect(bookChoicesFor(["general", "kz"], false).map((c) => c.id)).toEqual(["ru"]);
    expect(bookChoicesFor(["general", "koryo", "kz"], true).map((c) => c.id)).toEqual(["ru,ko", "ru,kk", "ru"]);
    expect(bookChoicesFor(["general", "ua"], true).map((c) => c.id)).toEqual(["ru"]);
  });

  it("выбор с древа (?langs=) остаётся вариантом", () => {
    expect(bookChoicesFor(["general"], true, "ru,ko").map((c) => c.id)).toEqual(["ru,ko", "ru"]);
  });

  it("умолчание каждой семьи — среди уместных вариантов", () => {
    for (const packs of [["general"], ["general", "koryo"], ["general", "kz"], ["general", "ua"], ["general", "koryo", "kz"]]) {
      for (const kk of [true, false]) {
        const d = defaultsFor(packs, kk);
        expect(bookChoicesFor(packs, kk).map((c) => c.id)).toContain(d.book);
        expect(spokenChoices(packs).map((c) => c.id)).toContain(d.spoken);
      }
    }
  });

  it("строка-итог", () => {
    expect(startSummary("ru,koryo", "ru,ko")).toBe("Рассказ: по-русски, иногда на корё мар · Книга: русский и корейский");
    expect(startSummary("ru", "ru")).toBe("Рассказ: по-русски · Книга: только русский");
    expect(startSummary("ru,kk", "ru,kk")).toBe("Рассказ: по-русски, с казахскими словами · Книга: русский и казахский");
  });
});
