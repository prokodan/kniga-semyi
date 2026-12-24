// #233: стартовая анкета — варианты и разбор ответа формы.
import { describe, expect, it } from "vitest";
import { CULTURE_PACKS, normalizePacks, resolveBank } from "@/content/packs";
import { askLangs, canBook, canTell, hasVoice, LANG_CODES, layerOf, layerStatus } from "@/lib/i18n/languages";
import {
  ASK_LANGS,
  bookChoices,
  bookChoicesFor,
  bookChoicesV3,
  defaultsFor,
  packChoices,
  parseAnyBook,
  parseStartChoices,
  questionVoiceLang,
  ROOTS_TITLE,
  spokenChoices,
  spokenChoicesV3,
  StartChoiceError,
  startDefaultPacks,
  startDefaultsFor,
  startSummary,
  startSummaryParts,
  startVoiceNote,
  textOnlyQuestions,
  traditionChoices,
  traditionsShort,
  packHint,
} from "./start-choices";

describe("анкета /start (#233)", () => {
  it("варианты «Кто ваша семья?» — слои реестра по порядку, без каркасов (hidden: ua — Д7a, #281)", () => {
    expect(packChoices().map((c) => c.id)).toEqual(["koryo", "kz"]);
  });

  it("Д7a → Л2d: украинский пакет скрыт с /start без флага spoken_uk, но остаётся в реестре — у семей с выбранным ua пакет работает", () => {
    expect(CULTURE_PACKS.ua!.hidden).toBeUndefined();
    expect(CULTURE_PACKS.ua!.startFlag).toBe("spoken_uk");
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

describe("Л1c: карточка «Как будет устроена книга» (флаг start_v3)", () => {
  const on = { kkOn: true, spokenKkOn: true };
  const off = { kkOn: false, spokenKkOn: false };

  it("АКНЦ / центр / киоск (?pack=koryo): корё-сарам, рассказ по-русски, книга RU + KR — как сегодня", () => {
    expect(startDefaultsFor({ packs: ["koryo"], locale: "ru", country: "KZ" }, on)).toEqual({
      packs: ["koryo"],
      spoken: "ru,koryo",
      book: "ru,ko",
      suggestKz: false,
    });
    // язык сайта и страна для АКНЦ не важны
    expect(startDefaultsFor({ packs: ["koryo"], locale: "kk", country: "KZ" }, on).book).toBe("ru,ko");
  });

  it("общая ссылка: KZ + казахский сайт — рассказ по-казахски, книга RU + KZ, традиции казахские", () => {
    expect(startDefaultsFor({ packs: [], locale: "kk", country: "KZ" }, on)).toEqual({ packs: ["kz"], spoken: "kk", book: "ru,kk", suggestKz: false });
  });

  it("общая ссылка: KZ + русский сайт — по-русски, книга RU, без особых и подсказка «Казахская семья?»", () => {
    expect(startDefaultsFor({ packs: [], locale: "ru", country: "kz" }, on)).toEqual({ packs: [], spoken: "ru", book: "ru", suggestKz: true });
    // не Казахстан — без подсказки
    expect(startDefaultsFor({ packs: [], locale: "ru", country: "UZ" }, on).suggestKz).toBe(false);
    expect(startDefaultsFor({ packs: [], locale: "en", country: null }, on)).toEqual({ packs: [], spoken: "ru", book: "ru", suggestKz: false });
  });

  it("только то, что разрешают флаги: без spoken_kk и lang_kk казахская ссылка — ru + kk и книга RU", () => {
    expect(startDefaultsFor({ packs: [], locale: "kk", country: "KZ" }, off)).toEqual({ packs: ["kz"], spoken: "ru,kk", book: "ru", suggestKz: false });
    expect(spokenChoicesV3(false).map((c) => c.id)).not.toContain("kk");
    expect(bookChoicesV3(false).map((c) => c.id)).toEqual(["ru,ko", "ru"]);
  });

  it("варианты листа — по реестру языков (canTell / canBook) и без привязки к традициям; ua-каркас скрыт", () => {
    expect(spokenChoicesV3(true).map((c) => c.id)).toEqual(["ru,koryo", "ru", "ru,kk", "kk"]);
    for (const c of spokenChoicesV3(true)) for (const l of c.id.split(",")) expect(canTell(l)).toBe(true);
    for (const c of bookChoicesV3(true)) for (const l of c.id.split(",")) expect(canBook(l)).toBe(true);
    expect(traditionChoices().map((c) => c.id)).toEqual(["general", "koryo", "kz"]);
  });

  it("контракт тот же: умолчания любой точки входа проходят parseStartChoices", () => {
    for (const e of [
      { packs: ["koryo"], locale: "ru", country: "KZ" },
      { packs: [], locale: "kk", country: "KZ" },
      { packs: [], locale: "ru", country: "KZ" },
      { packs: ["kz"], locale: "ru", country: "RU" },
    ]) {
      for (const o of [on, off]) {
        const d = startDefaultsFor(e, o);
        expect(() =>
          parseStartChoices(
            {
              packs: d.packs.length ? d.packs : ["general"],
              spoken: d.spoken,
              book: d.book,
            },
            o.kkOn,
            o.spokenKkOn,
          ),
        ).not.toThrow();
      }
    }
    // книга RU + KR без корё-сарам и рассказ ru + kk без казахских традиций — сервер принимает (язык отдельно от традиций)
    expect(parseStartChoices({ packs: ["general"], spoken: "ru,kk", book: "ru,ko" }, true).book_langs).toEqual(["ru", "ko"]);
  });

  it("строки карточки: традиции и язык вопросов", () => {
    expect(traditionsShort([])).toBe("без особых");
    expect(traditionsShort(["general"])).toBe("без особых");
    expect(traditionsShort(["general", "koryo"])).toBe("Корё-сарам");
    expect(questionVoiceLang("kk")).toBe("kk");
    expect(questionVoiceLang("ru,kk")).toBe("ru");
    expect(ROOTS_TITLE.ko).toBe("뿌리");
  });
});


describe("Л2d (#1309): рассказ по-английски и по-украински за флагами spoken_en / spoken_uk", () => {
  const ALL = { kk: true, en: true, uk: true };
  it("без флагов — как раньше: нет «По-английски» / «По-украински», нет пакета ua; boolean — только spoken_kk", () => {
    expect(spokenChoicesV3(true).map((c) => c.id)).not.toContain("en");
    expect(spokenChoicesV3({ kk: true }).map((c) => c.id)).not.toContain("uk");
    expect(traditionChoices().map((c) => c.id)).toEqual(["general", "koryo", "kz"]);
    expect(() => parseStartChoices({ packs: [], spoken: "en", book: "ru" }, true, true)).toThrow(StartChoiceError);
    expect(() => parseStartChoices({ packs: ["ua"], spoken: "uk", book: "ru" }, true, { kk: true, en: true })).toThrow(StartChoiceError);
  });

  it("с флагами — варианты есть; традиции — только выбранные (А5); ?pack=ua отмечается", () => {
    expect(spokenChoicesV3(ALL).map((c) => c.id)).toEqual(expect.arrayContaining(["en", "uk", "kk"]));
    expect(traditionChoices(ALL).map((c) => c.id)).toEqual(["general", "koryo", "kz", "ua"]);
    expect(parseStartChoices({ packs: [], spoken: "en", book: "ru" }, true, ALL)).toEqual({ culture_packs: ["general"], spoken_langs: ["en"], book_langs: ["ru"] });
    expect(parseStartChoices({ packs: [], spoken: "uk", book: "ru" }, true, ALL).culture_packs).toEqual(["general"]);
    expect(parseStartChoices({ packs: ["ua"], spoken: "uk", book: "ru" }, true, ALL).culture_packs).toEqual(["general", "ua"]);
    expect(startDefaultPacks("ua", ALL)).toEqual(["ua"]);
    expect(startDefaultPacks("ua")).toEqual([]);
  });

  it("А5: турецкие традиции — только со spoken_tr; язык рассказа и традиции — разные выборы", () => {
    const TR = { kk: true, en: true, uk: true, tr: true };
    expect(traditionChoices(TR).map((c) => c.id)).toEqual(["general", "koryo", "kz", "ua", "tr"]);
    expect(startDefaultPacks("tr", TR)).toEqual(["tr"]);
    expect(startDefaultPacks("tr", ALL)).toEqual([]);
    expect(() => parseStartChoices({ packs: ["tr"], spoken: "ru", book: "ru" }, true, ALL)).toThrow(StartChoiceError);
    // кореец в Турции: рассказ по-турецки, традиции корейские
    expect(parseStartChoices({ packs: ["koryo"], spoken: "tr", book: "ru" }, true, TR)).toMatchObject({ culture_packs: ["general", "koryo"], spoken_langs: ["tr"] });
    expect(parseStartChoices({ packs: ["tr"], spoken: "ru", book: "ru" }, true, TR)).toMatchObject({ culture_packs: ["general", "tr"], spoken_langs: ["ru"] });
  });

  it("А5: традиции предлагаем строкой — по языку рассказа или стране, и только пока ничего не выбрано", () => {
    const TR = { kk: true, uk: true, tr: true };
    const hint = (o: Partial<Parameters<typeof packHint>[0]>) => packHint({ packs: [], spoken: "ru", country: null, on: TR, suggestKz: false, ...o })?.pack ?? null;
    expect(hint({ spoken: "tr" })).toBe("tr");
    expect(hint({ country: "TR" })).toBe("tr");
    expect(hint({ country: "tr" })).toBe("tr");
    expect(hint({ spoken: "uk" })).toBe("ua");
    expect(hint({ suggestKz: true })).toBe("kz");
    expect(hint({ suggestKz: true, spoken: "tr" })).toBe("tr"); // турецкий рассказ в Казахстане
    expect(hint({ country: "DE" })).toBeNull();
    for (const packs of [["koryo"], ["general", "koryo"], ["tr"]]) expect(hint({ packs, spoken: "tr", country: "TR" })).toBeNull();
    // без флага spoken_tr слоя на экране нет — и предлагать нечего
    expect(hint({ spoken: "ru", country: "TR", on: { kk: true } })).toBeNull();
  });

  it("сайт по-украински — рассказ по-украински и традиции ua; вопросы en / uk — с голосом (Х2), без подписи «текстом»", () => {
    expect(startDefaultsFor({ packs: [], locale: "uk", country: "UA" }, { kkOn: true, spokenKkOn: ALL })).toMatchObject({ packs: ["ua"], spoken: "uk", book: "ru" });
    expect(startDefaultsFor({ packs: [], locale: "uk", country: "UA" }, { kkOn: true, spokenKkOn: true })).toMatchObject({ packs: [], spoken: "ru" });
    expect(questionVoiceLang("en")).toBe("en");
    expect(textOnlyQuestions("uk")).toBe(false); // Х2: у uk голос вопросов есть — подписи «текстом» нет
    expect(textOnlyQuestions("tr")).toBe(textOnlyQuestions("en")); // ТР4: tr — в одном ряду с en / uk
    expect(questionVoiceLang("tr")).toBe("tr");
    expect(textOnlyQuestions("kk")).toBe(false);
    expect(startSummaryParts("en", "ru").spoken).toBe("по-английски");
  });
});

describe("#1676: язык вопросов и подпись /start — из реестра языков, без списков", () => {
  it("каждый язык реестра, на котором рассказывают и есть вопросы, — на нём и спрашивают; остальное — по-русски", () => {
    for (const c of LANG_CODES) {
      const asks = layerOf(c, "spoken").listed === true && layerStatus(c, "questions") !== "off";
      expect(questionVoiceLang(c), c).toBe(asks ? c : "ru");
    }
    expect(askLangs()).toEqual(["ru", "en", "kk", "ko", "uk", "tr"]);
    for (const id of ["koryo", "ru,kk", "ru,koryo", "de", ""]) expect(questionVoiceLang(id), id).toBe("ru");
  });

  it("подпись: язык без голоса — «текстом», с голосом — без подписи; ru, kk и составные — «голос скоро»", () => {
    const mute = (code: string) => code === "ru" || code === "kk";
    for (const c of ASK_LANGS) {
      expect(textOnlyQuestions(c, mute), c).toBe(true);
      expect(startVoiceNote(c, mute), c).toBe("lang.live.textOnly");
      expect(textOnlyQuestions(c), c).toBe(!hasVoice(c));
      expect(startVoiceNote(c), c).toBe(hasVoice(c) ? null : "lang.live.textOnly");
    }
    for (const id of ["ru", "kk", "ru,kk", "ru,koryo", "koryo"]) {
      expect(startVoiceNote(id), id).toBe("start.v3.voiceSoon");
      expect(textOnlyQuestions(id), id).toBe(false);
    }
  });
});

describe("Л3a (#1321, флаг book_any_lang): книга на любых 1–2 языках реестра", () => {
  const parse = (book: string, packs: string[] = []) => parseStartChoices({ packs, spoken: "ru", book }, true, true, true).book_langs;

  it("любая пара и один язык принимаются, порядок сохраняется (первый — основной), без пакета традиций", () => {
    expect(parse("kk,ru")).toEqual(["kk", "ru"]);
    expect(parse("kk")).toEqual(["kk"]);
    expect(parse("en")).toEqual(["en"]);
    expect(parse("ko")).toEqual(["ko"]);
    expect(parse("uk,ru")).toEqual(["uk", "ru"]);
    expect(parse("en,kk")).toEqual(["en", "kk"]);
    expect(parse("ru,ko", ["koryo"])).toEqual(["ru", "ko"]); // как сейчас
    expect(parse("ru,kk", ["general"])).toEqual(["ru", "kk"]); // kk без пакета kz
  });

  it("три языка, повтор, неизвестный язык — понятная ошибка с тем, что исправить", () => {
    expect(() => parse("ru,ko,kk")).toThrow(/один или два языка/);
    expect(() => parse("kk,kk")).toThrow(/повторяются/);
    expect(() => parse("ru,xx")).toThrow(/«xx».*выберите из списка/);
    expect(() => parse("koryo")).toThrow(StartChoiceError);
    expect(() => parseAnyBook("", true)).toThrow(/на каких языках/);
  });

  it("без флага — прежние три варианта (kk,ru и en — ошибка)", () => {
    expect(() => parseStartChoices({ packs: [], spoken: "ru", book: "kk,ru" }, true, true)).toThrow(/языках/);
    expect(() => parseStartChoices({ packs: [], spoken: "ru", book: "en" }, true, true)).toThrow(/языках/);
    expect(bookChoicesFor(["general"], true).map((c) => c.id)).toEqual(["ru"]);
  });

  it("bookChoicesFor / bookChoicesV3 с флагом — все языки реестра и пары, kk без пакета kz", () => {
    const ids = bookChoicesFor(["general"], true, null, true).map((c) => c.id);
    for (const id of ["kk", "en", "ko", "uk", "ru", "kk,ru", "uk,ru", "en,kk", "ru,ko"]) expect(ids).toContain(id);
    expect(ids.every((id) => id.split(",").length <= 2)).toBe(true);
    expect(bookChoicesV3(true, true).map((c) => c.id)).toEqual(ids);
    for (const id of ids) expect(() => parse(id)).not.toThrow();
  });
});
