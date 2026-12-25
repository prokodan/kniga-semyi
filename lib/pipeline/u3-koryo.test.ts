// U3: находки Данила на staging (семья корё-сарам, RU+KR), 1–3 и 7 — распознавание, словарь, имена собственные.
// Каждый кейс — строка из находки.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { KORYO_CORE, nameHints, reconcileNames } from "@/lib/interview/names";
import { cleanFacts, droppedPlaces, entitiesFromChapter, factPeople, lowerCommonWords, lowerDroppedPlaces, properName, properPerson } from "./entities";

describe("U3-1: «из-под Посьета» → «Подпосьет»", () => {
  const card = { storytellerName: "Ким Мария", birthPlace: "Уштобе", familyName: "Семья Ким" };

  it("слова пакета корё-сарам и анкета — в первых 45 подсказках уже на первой записи (нет глав, нет словаря)", () => {
    const h = nameHints(card).slice(0, 45);
    for (const w of ["Ким Мария", "Уштобе", "Ким", ...KORYO_CORE]) expect(h, w).toContain(w);
    // то же с пакетами семьи (флаг culture_packs)
    const p = nameHints(card, ["general", "koryo"]).slice(0, 45);
    for (const w of KORYO_CORE) expect(p, w).toContain(w);
  });

  it("при длинном словаре семьи ядро пакета всё равно в первых 45", () => {
    const entities = Array.from({ length: 60 }, (_, i) => `Человек${i}`);
    const h = nameHints({ ...card, entities }).slice(0, 45);
    expect(h.slice(0, 2)).toEqual(["Ким Мария", "Уштобе"]);
    for (const w of KORYO_CORE) expect(h, w).toContain(w);
  });

  it("у семьи без корё-сарам ядра нет", () => {
    expect(nameHints(card, ["general", "kz"])).not.toContain("Посьет");
  });

  it("склейку предлога с названием разделяем, падеж сохраняем", () => {
    const hints = nameHints(card);
    expect(reconcileNames("Родители мои из Подпосьета, это Приморье.", hints).text).toBe("Родители мои из-под Посьета, это Приморье.");
    expect(reconcileNames("Родители мои из-под Посьета.", hints).text).toBe("Родители мои из-под Посьета.");
    expect(reconcileNames("Жили мы Подпосьетом недолго.", hints).text).toBe("Жили мы под Посьетом недолго.");
    expect(reconcileNames("Подпосьетом жили.", hints).text).toBe("Под Посьетом жили.");
    // настоящее слово не трогаем
    expect(reconcileNames("Подольск далеко, подписали бумагу.", hints).text).toBe("Подольск далеко, подписали бумагу.");
  });

  it("правило о предлоге — в prompts/transcribe.md", () => {
    expect(readFileSync("prompts/transcribe.md", "utf8")).toContain("«из-под Посьета»");
  });
});

describe("U3-2: «амани» — слово семьи «мама», не человек «Амани»", () => {
  const hints = nameHints({ storytellerName: "Ким Мария" });

  it("варианты пакета → «омани» в расшифровке; со строчной, кроме начала фразы", () => {
    expect(reconcileNames("Амани наша рано вставала. А Амани Пак Ён Сук пекла.", hints).text).toBe("Омани наша рано вставала. А омани Пак Ён Сук пекла.");
    expect(reconcileNames("с апади и омони", hints).text).toBe("с аппади и омани");
    // без пакета корё-сарам (нет «омани» в подсказках) — не трогаем
    expect(reconcileNames("Амани пришла.", ["Ким Мария"]).text).toBe("Амани пришла.");
  });

  it("«Амани» в facts — в «Слова нашей семьи» как «омани», не человек", () => {
    const d = entitiesFromChapter({ text_ru: "Амани рано вставала.", facts: [{ type: "person", value: "Амани", relation: "мама" }] });
    expect(d).toContainEqual({ kind: "word", name_ru: "омани", description: null });
    expect(d.some((e) => e.kind === "person")).toBe(false);
  });

  it("«Амани Пак Ён Сук» — один человек Пак Ён Сук (мама), не двое", () => {
    const facts = [
      { type: "person" as const, value: "Амани Пак Ён Сук" },
      { type: "person" as const, value: "Пак Ён Сук", relation: "мама" },
    ];
    expect(factPeople(facts[0]!)).toEqual(["Пак Ён Сук"]);
    const d = entitiesFromChapter({ text_ru: "Омани Пак Ён Сук пекла хлеб.", facts });
    expect(d.filter((e) => e.kind === "person")).toEqual([{ kind: "person", name_ru: "Пак Ён Сук", description: null }]);
    expect(cleanFacts(facts, "Амани Пак Ён Сук пекла хлеб.")[0]).toEqual({ type: "person", value: "Пак Ён Сук", relation: "мама" });
  });
});

describe("U3-3: бытовые слова не делаем именами собственными", () => {
  const source = "Нас в товарняке привезли, долго ехали. Отец потом бригадир на рисе был, в Уштобе.";

  it("«Товарнике», «Рисе» — не места: в расшифровке со строчной", () => {
    expect(properName("Товарнике", source)).toBe(false);
    expect(properName("Рисе", source)).toBe(false);
    expect(properName("Уштобе", source)).toBe(true);
    expect(properName("Посьет", "родители из-под посьета")).toBe(true); // справочник (глоссарий)
    expect(properName("Ербол", "А Ербол пришёл.")).toBe(true);
    expect(properName("Сауле", "Сәуле келді.")).toBe(true); // казахские буквы — та же основа
  });

  it("в словарь семьи не попадают; справочник и заглавная — попадают", () => {
    const d = entitiesFromChapter(
      {
        text_ru: "Нас в Товарнике привезли. Отец потом бригадир на Рисе был, в Уштобе.",
        facts: [
          { type: "place", value: "Товарнике" },
          { type: "place", value: "Рисе" },
          { type: "place", value: "Уштобе" },
        ],
      },
      [],
      source,
    );
    expect(d.map((e) => e.name_ru)).toEqual(["Уштобе"]);
  });

  it("в тексте главы — со строчной, как в расшифровке", () => {
    const r = lowerCommonWords("Нас в Товарнике привезли. Отец потом был бригадир на Рисе, в Уштобе.", source);
    expect(r.text).toBe("Нас в Товарнике привезли. Отец потом был бригадир на рисе, в Уштобе.");
    expect(cleanFacts([{ type: "place", value: "Товарнике" }, { type: "place", value: "Уштобе" }], source)).toEqual([{ type: "place", value: "Уштобе" }]);
  });
});

describe("#798: регистр в тексте главы — со строчной только слова, убранные из мест", () => {
  // расшифровка записала имена и праздник со строчной; редактор написал их верно, а «товарняк» и «рис» назвал местами
  const source = "дед иван кузнецом был, бабка пелагея дома сидела. на первое мая нас в товарняке повезли, отец потом бригадир на рисе был, в Уштобе";
  const text = "Дед Иван кузнецом был, бабка Пелагея дома сидела. На Первое мая нас в Товарняке повезли, отец потом был бригадир на Рисе, в Уштобе.";
  const facts = [
    { type: "person" as const, value: "Пелагея", relation: "бабка" },
    { type: "place" as const, value: "Товарняке" },
    { type: "place" as const, value: "Рисе" },
    { type: "place" as const, value: "Уштобе" },
  ];

  it("«бабка Пелагея», «Первое мая» — с заглавной; «на рисе», «в товарняке» — со строчной", () => {
    expect(droppedPlaces(facts, source)).toEqual(["Товарняке", "Рисе"]);
    const r = lowerDroppedPlaces(text, facts, source, ["Ким Мария"]);
    expect(r.text).toBe("Дед Иван кузнецом был, бабка Пелагея дома сидела. На Первое мая нас в товарняке повезли, отец потом был бригадир на рисе, в Уштобе.");
    expect(r.fixed).toEqual(["Товарняке", "Рисе"]);
    for (const w of ["бабка Пелагея", "Первое мая", "на рисе", "в товарняке", "Дед Иван"]) expect(r.text, w).toContain(w);
  });

  it("само правило lowerCommonWords эти имена опускало — поэтому конвейер зовёт его только для убранных мест", () => {
    const all = lowerCommonWords(text, source, ["Ким Мария"]);
    expect(all.fixed).toEqual(expect.arrayContaining(["Пелагея", "Первое"]));
    expect(lowerCommonWords(text, source, ["Ким Мария"], ["Рисе"]).fixed).toEqual(["Рисе"]);
  });

  it("редактор не назвал слово местом — текст не трогаем", () => {
    expect(lowerDroppedPlaces(text, [facts[0]!, facts[3]!], source).text).toBe(text);
    expect(lowerDroppedPlaces(text, [], source).text).toBe(text);
  });

  it("название из словаря семьи и справочника — с заглавной, даже если расшифровка главы записала его со строчной", () => {
    const src = "мы в каратале жили, потом из-под посьета родня приехала, а отец на рисе работал";
    const txt = "Мы в Каратале жили, потом из-под Посьета родня приехала, а отец на Рисе работал.";
    const f = [
      { type: "place" as const, value: "Каратале" },
      { type: "place" as const, value: "Посьет" },
      { type: "place" as const, value: "Рисе" },
    ];
    // «Каратал» — запись словаря семьи (автоматика, из прошлых глав), «Посьет» — глоссарий
    expect(lowerDroppedPlaces(txt, f, src, [], ["Каратал"]).text).toBe("Мы в Каратале жили, потом из-под Посьета родня приехала, а отец на рисе работал.");
  });

  it("место из нескольких слов и начало фразы не трогаем; нет расшифровки — как есть", () => {
    const src = "работал на шахте имени ленина. рис сеяли, на рисе и выросли";
    const txt = "Работал на Шахте имени Ленина. Рис сеяли, на Рисе и выросли.";
    const f = [
      { type: "place" as const, value: "Шахта имени Ленина" },
      { type: "place" as const, value: "Рисе" },
    ];
    expect(droppedPlaces(f, src)).toEqual(["Рисе"]);
    expect(lowerDroppedPlaces(txt, f, src).text).toBe("Работал на Шахте имени Ленина. Рис сеяли, на рисе и выросли.");
    expect(lowerDroppedPlaces(txt, f, "").text).toBe(txt);
  });
});

describe("#800: имена и названия, которые расшифровка записала со строчной", () => {
  it("название из нескольких слов — не только по первому слову", () => {
    const src = "работал на шахте имени ленина, жили на улице Бая Жорокова, потом на рисовом поле, учился в институте имени Абая";
    expect(properName("шахта имени Ленина", src)).toBe(true);
    expect(properName("Улица Бая Жорокова", src)).toBe(true);
    expect(properName("институт имени Абая", src)).toBe(true);
    expect(properName("рисовое поле", src)).toBe(false);
    expect(properName("Поле рисовое", src)).toBe(false);
    expect(cleanFacts([{ type: "place", value: "Улица Бая Жорокова" }, { type: "place", value: "Рисовом поле" }], src)).toEqual([{ type: "place", value: "Улица Бая Жорокова" }]);
  });
  it("«бабка пелагея» — человек; бытовое слово — нет", () => {
    const src = "дед иван кузнецом был, бабка пелагея дома сидела, тётю клаву помню, сосед заходил";
    const f = (value: string) => ({ type: "person" as const, value });
    expect(cleanFacts([f("Пелагея"), f("Иван"), f("Клава"), f("Сосед"), f("Кузнец")], src).map((x) => x.value)).toEqual(["Пелагея", "Иван", "Клава"]);
    expect(entitiesFromChapter({ text_ru: "Бабка Пелагея дома сидела.", facts: [f("Пелагея")] }, [], src).map((d) => d.name_ru)).toEqual(["Пелагея"]);
  });
  it("человек из словаря семьи — и без слова родства", () => {
    const src = "пришёл ербол, сели мы";
    expect(properPerson("Ербол", src)).toBe(false);
    expect(properPerson("Ербол", src, [], ["Ербол"])).toBe(true);
    expect(cleanFacts([{ type: "person", value: "Ербол" }], src, [], ["Ербол"])).toHaveLength(1);
    expect(entitiesFromChapter({ text_ru: "Ербол пришёл.", facts: [{ type: "person", value: "Ербол" }] }, [], src, ["Ербол"])).toHaveLength(1);
  });
  it("«Рис» в facts, «на Рисе» в тексте — со строчной; Ким не «кимчи»", () => {
    const src = "отец бригадир на рисе был, рис сеяли";
    expect(lowerDroppedPlaces("Отец был бригадир на Рисе, сеяли Рис.", [{ type: "place", value: "Рис" }], src).text).toBe("Отец был бригадир на рисе, сеяли рис.");
    expect(lowerCommonWords("Ели мы Кимчи.", "ели мы ким", [], ["Ким"]).text).toBe("Ели мы Кимчи.");
  });
});

describe("#898: корейское имя из двух слогов через пробел", () => {
  const h = (...e: string[]) => nameHints({ storytellerName: "Ким Мария", entities: e });
  it("имя уже есть у семьи, слога «Чоу» не бывает — пишем как в словаре; падеж второго слога цел", () => {
    expect(reconcileNames("Брата звали Чоу Су.", h("Чол Су")).text).toBe("Брата звали Чол Су.");
    expect(reconcileNames("Чоу Сун пришла.", h("Пак Чол Сун")).text).toBe("Чол Сун пришла.");
    expect(reconcileNames("Помню Чоу Суна.", h("Пак Чол Сун")).text).toBe("Помню Чол Суна.");
  });
  it("братья с общим слогом, имени нет в словаре, две цели, обычные слова — не трогаем", () => {
    for (const [t, e] of [["Был ещё Чон Су.", ["Чол Су"]], ["Брата звали Чоу Су.", []], ["Пришёл Чоу Су.", ["Чол Су", "Чон Су"]], ["Чоу Ок пела.", ["Чол Су"]], ["Ким Чоу Ли.", ["Ким Чол"]]] as const) {
      expect(reconcileNames(t, h(...e)).text, t).toBe(t);
    }
  });
});

describe("U3-7: склейки и оговорки — правило редактора", () => {
  it.each(["prompts/edit.md", "prompts/edit.v2.md"])("%s: примеры Данила и «кимчи» как сказано", (file) => {
    const p = readFileSync(file, "utf8");
    expect(p).toContain("«допоночи» → «до ночи»");
    expect(p).not.toContain("«допоночи» → «до полночи»");
    // S2 (04.12): общее правило — при склейке не добавлять смысла, которого не было
    expect(p).toContain("не добавляй смысла, которого не было");
    expect(p).toContain("«помогала совсем на огороде работала»");
    expect(p).toContain("«кимчи»");
  });
});
