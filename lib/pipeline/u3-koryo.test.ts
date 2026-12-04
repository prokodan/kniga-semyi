// U3: находки Данила на staging (семья корё-сарам, RU+KR), 1–3 и 7 — распознавание, словарь, имена собственные.
// Каждый кейс — строка из находки.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { KORYO_CORE, nameHints, reconcileNames } from "@/lib/interview/names";
import { cleanFacts, entitiesFromChapter, factPeople, lowerCommonWords, properName } from "./entities";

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
