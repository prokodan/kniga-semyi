// #778: чистка уже собранных словарей правилами U3 (#781). Кейсы — строки находки Данила (staging, семья корё-сарам):
// «Товарнике», «Рисе», «Амани», мама без имени + мама по имени, «Посьет · 퐛포시», «на Рисе» в готовом тексте.
import { describe, expect, it } from "vitest";
import type { TreeStoryteller } from "@/lib/tree/build";
import type { StoryFact } from "@/lib/types";
import { applyCleanup, cleanupIsEmpty, planDictionaryCleanup, type CleanupChapter, type CleanupEntity, type CleanupInput } from "./cleanup";

const FAM = "fam-778";
const ST = "st-kim";

const storyteller: TreeStoryteller = { id: ST, name: "Ким Мария", name_ko: null, birth_year: 1940, death_year: null, photo_url: null, created_at: "2026-12-01T10:00:00Z", entity_id: null };

const fact = (type: StoryFact["type"], value: string, relation?: string): StoryFact => ({ type, value, ...(relation ? { relation } : {}) }) as StoryFact;

function chapter(id: string, source: string, text_ru: string, facts: StoryFact[], more: Partial<CleanupChapter> = {}): CleanupChapter {
  return { id, storyteller_id: ST, question_id: null, source, text_ru, title_ko: null, quote_ko: null, text_ko: null, facts, textLocked: null, ...more };
}

let seq = 0;
function entity(kind: CleanupEntity["kind"], name_ru: string, story_ids: string[], more: Partial<CleanupEntity> = {}): CleanupEntity {
  return { id: `e${++seq}-${name_ru}`, family_id: FAM, kind, name_ru, name_ko: null, description: null, story_ids, source: "auto", same_as: null, ...more };
}

/** Словарь семьи, собранный до U3 */
function legacy(): CleanupInput {
  seq = 0;
  return {
    familyId: FAM,
    storytellers: [storyteller],
    relations: [],
    chapters: [
      chapter(
        "c1",
        "Родители мои из-под Посьета. Нас в товарняке привезли, долго ехали. Отец потом бригадир на рисе был, в Уштобе. Амани рано вставала.",
        "Родители мои из-под Посьета. Нас привезли в товарняке. Отец был бригадиром на Рисе, в Уштобе. Амани рано вставала.",
        [fact("place", "Посьет"), fact("place", "Товарнике"), fact("place", "Рисе"), fact("place", "Уштобе"), fact("person", "Амани", "мама")],
        { text_ko: "부모님은 퐛포시 출신이다. 우슈토베에서 살았다." },
      ),
      chapter("c2", "Амани Пак Ён Сук пекла хлеб на всю улицу.", "Омани Пак Ён Сук пекла хлеб на всю улицу.", [fact("person", "Амани Пак Ён Сук", "мама")]),
    ],
    entities: [
      entity("place", "Посьет", ["c1"], { name_ko: "퐛포시" }),
      entity("place", "Товарнике", ["c1"]),
      entity("place", "Рисе", ["c1"]),
      entity("place", "Уштобе", ["c1"], { name_ko: "우슈토베" }),
      entity("person", "Амани", ["c1"], { description: "мама" }),
      entity("person", "Пак Ён Сук", ["c2"], { description: "мама" }),
    ],
  };
}

const names = (input: CleanupInput, kind: CleanupEntity["kind"]) => input.entities.filter((e) => e.kind === kind && !e.same_as).map((e) => e.name_ru).sort();

describe("#778: словарь, собранный до U3, — правилами U3", () => {
  it("«Товарнике», «Рисе» — не места: из словаря и из facts главы; «Посьет», «Уштобе» остаются", () => {
    const input = legacy();
    const plan = planDictionaryCleanup(input);
    expect(plan.places.map((p) => p.name).sort()).toEqual(["Рисе", "Товарнике"]);
    const c1 = plan.facts.find((f) => f.id === "c1")!;
    expect(c1.places).toBe(2);
    expect(c1.facts.filter((f) => f.type === "place").map((f) => f.value)).toEqual(["Посьет", "Уштобе"]);
    expect(names(applyCleanup(input, plan), "place")).toEqual(["Посьет", "Уштобе"]);
  });

  it("место с заглавной в расшифровке хоть одной своей главы — остаётся; без расшифровки — не судим", () => {
    const input = legacy();
    input.chapters.push(chapter("c3", "Станция Рисе, там и сошли.", "Сошли на станции Рисе.", [fact("place", "Рисе")]));
    input.entities.find((e) => e.name_ru === "Рисе")!.story_ids.push("c3");
    input.chapters[0]!.source = "";
    input.entities.find((e) => e.name_ru === "Товарнике")!.story_ids = ["c1"];
    const plan = planDictionaryCleanup(input);
    expect(plan.places).toEqual([]);
    expect(plan.facts.find((f) => f.id === "c1")).toBeUndefined();
  });

  it("место из нескольких слов с первым словом со строчной («шахта имени Ленина», «улица Бая Жорокова») — место, не трогаем", () => {
    const input = legacy();
    input.chapters.push(
      chapter(
        "c3",
        "Отец на шахте имени Ленина работал, а жили мы на улице Бая Жорокова. Потом он в акимат пошёл, а дед на целину уехал.",
        "Отец работал на шахте имени Ленина, жили мы на улице Бая Жорокова.",
        [fact("place", "шахта имени Ленина"), fact("place", "улица Бая Жорокова"), fact("place", "акимат"), fact("place", "целина")],
      ),
    );
    input.entities.push(entity("place", "шахта имени Ленина", ["c3"]), entity("place", "улица Бая Жорокова", ["c3"]), entity("place", "акимат", ["c3"]), entity("place", "целина", ["c3"]));
    const plan = planDictionaryCleanup({ ...input, rules: ["places"] });
    expect(plan.places.map((p) => p.name).sort()).toEqual(["Рисе", "Товарнике", "акимат", "целина"]);
    expect(plan.facts.find((f) => f.id === "c3")!.facts.map((f) => f.value)).toEqual(["шахта имени Ленина", "улица Бая Жорокова"]);
  });

  it("в тексте правим только слова, убранные из мест: имя со строчной в расшифровке («бабка пелагея») и «Первое мая» не трогаем", () => {
    const input = legacy();
    input.chapters.push(
      chapter(
        "c3",
        "дед иван кузнецом был, бабка пелагея дома, а на первое мая к тёте нюре на рисе поехали",
        "Дед Иван кузнецом был, бабка Пелагея дома, а на Первое мая к тёте Нюре на Рисе поехали.",
        [fact("person", "Нюра", "тётя"), fact("place", "Рисе")],
      ),
    );
    input.entities.push(entity("person", "Пелагея", ["c3"], { description: "бабка" }));
    input.entities.find((e) => e.name_ru === "Рисе")!.story_ids.push("c3");
    // без правила places «Рисе» остаётся местом словаря — и текст не трогаем
    expect(planDictionaryCleanup({ ...input, rules: ["text"] }).texts).toEqual([]);
    const plan = planDictionaryCleanup({ ...input, rules: ["places", "text"] });
    expect(plan.texts.find((t) => t.id === "c3")).toEqual({
      id: "c3",
      text_ru: "Дед Иван кузнецом был, бабка Пелагея дома, а на Первое мая к тёте Нюре на рисе поехали.",
      fixed: ["Рисе"],
    });
  });

  it("человек подписан самим словом семьи («Хальмони» без имени) — остаётся на древе, второй записи-слова не нужно", () => {
    const input = legacy();
    input.chapters.push(chapter("c3", "Хальмони кукси варила.", "Хальмони кукси варила.", [fact("person", "Хальмони", "бабушка")]));
    const h = entity("person", "Хальмони", ["c3"], { description: "хальмони" });
    input.entities.push(h);
    const plan = planDictionaryCleanup(input);
    expect(plan.words).toEqual([{ do: "insert", word: "омани", storyIds: ["c1"] }]);
    expect(plan.notes).toEqual([{ why: "kin-stays", id: h.id }]);
  });

  it("«Амани» → слово семьи «омани»; человек «Амани» — прежнее написание мамы по имени (одна мама)", () => {
    const input = legacy();
    const plan = planDictionaryCleanup(input);
    expect(plan.words).toEqual([{ do: "insert", word: "омани", storyIds: ["c1"] }]);
    const amani = input.entities.find((e) => e.name_ru === "Амани")!;
    const pak = input.entities.find((e) => e.name_ru === "Пак Ён Сук")!;
    expect(plan.merges).toEqual([{ id: amani.id, into: pak.id, storyIds: ["c2", "c1"] }]);
    expect(plan.notes.filter((n) => n.why === "kin-stays")).toEqual([]);
    // facts: «Амани Пак Ён Сук» → «Пак Ён Сук»; «Амани» без имени остаётся фактом (мама для древа)
    expect(plan.facts.find((f) => f.id === "c2")!.facts).toEqual([{ type: "person", value: "Пак Ён Сук", relation: "мама" }]);
    expect(plan.facts.find((f) => f.id === "c1")!.facts).toContainEqual({ type: "person", value: "Амани", relation: "мама" });
    const after = applyCleanup(input, plan);
    expect(names(after, "person")).toEqual(["Пак Ён Сук"]);
    expect(names(after, "word")).toEqual(["омани"]);
    expect(after.entities.find((e) => e.id === amani.id)).toMatchObject({ same_as: pak.id, story_ids: [], source: "auto" });
  });

  it("мамы по имени нет — «Амани» остаётся человеком древа (слово «омани» добавляется), об этом строка в отчёте", () => {
    const input = legacy();
    input.chapters.pop();
    input.entities = input.entities.filter((e) => e.name_ru !== "Пак Ён Сук");
    const plan = planDictionaryCleanup(input);
    expect(plan.merges).toEqual([]);
    expect(plan.words).toEqual([{ do: "insert", word: "омани", storyIds: ["c1"] }]);
    expect(plan.notes).toContainEqual({ why: "kin-stays", id: input.entities.find((e) => e.name_ru === "Амани")!.id });
  });

  it("слово записано вариантом («амани») — переименовать; написание пакета уже есть — главы ему, вариант удалить", () => {
    const one = legacy();
    one.entities = [entity("word", "амани", ["c1"])];
    expect(planDictionaryCleanup({ ...one, rules: ["kin"] }).words).toEqual([{ do: "rename", id: one.entities[0]!.id, word: "омани" }]);
    const two = legacy();
    two.entities = [entity("word", "омани", ["c2"], { source: "family" }), entity("word", "омони", ["c1"])];
    expect(planDictionaryCleanup({ ...two, rules: ["kin"] }).words).toEqual([{ do: "fold", id: two.entities[1]!.id, into: two.entities[0]!.id, word: "омани", storyIds: ["c2", "c1"] }]);
  });

  it("«Посьет · 퐛포시» у записи автоматики → написание глоссария 포시에트, и в корейском тексте главы", () => {
    const input = legacy();
    const plan = planDictionaryCleanup(input);
    const posyet = input.entities.find((e) => e.name_ru === "Посьет")!;
    expect(plan.respell).toEqual([{ id: posyet.id, from: "퐛포시", to: "포시에트", how: "glossary", chapters: ["c1"] }]);
    expect(plan.ko).toEqual([{ id: "c1", title_ko: null, quote_ko: null, text_ko: "부모님은 포시에트 출신이다. 우슈토베에서 살았다." }]);
    const after = applyCleanup(input, plan);
    expect(after.entities.find((e) => e.id === posyet.id)!.name_ko).toBe("포시에트");
    expect(after.chapters[0]!.text_ko).toContain("포시에트");
  });

  it("«на Рисе» в готовом тексте → «на рисе»; имена и начало фразы не трогаем", () => {
    const plan = planDictionaryCleanup(legacy());
    expect(plan.texts).toEqual([
      { id: "c1", text_ru: "Родители мои из-под Посьета. Нас привезли в товарняке. Отец был бригадиром на рисе, в Уштобе. Амани рано вставала.", fixed: ["Рисе"] },
    ]);
  });

  it("текст главы правила семья или у главы есть перевод ИИ без колонок — текст не трогаем, строка в отчёте", () => {
    for (const lock of ["family", "translations"] as const) {
      const input = legacy();
      input.chapters[0]!.textLocked = lock;
      const plan = planDictionaryCleanup(input);
      expect(plan.texts).toEqual([]);
      expect(plan.notes).toContainEqual({ why: "text-locked", id: "c1", lock, words: 1 });
    }
  });

  it("повторный план на своём результате пуст", () => {
    const input = legacy();
    const after = applyCleanup(input, planDictionaryCleanup(input));
    const again = planDictionaryCleanup(after);
    expect(again).toMatchObject({ places: [], facts: [], words: [], merges: [], respell: [], ko: [], texts: [] });
    expect(cleanupIsEmpty(again)).toBe(true);
  });

  it("вход не меняется; правило можно выключить", () => {
    const input = legacy();
    const copy = structuredClone(input);
    planDictionaryCleanup(input);
    expect(input).toEqual(copy);
    const only = planDictionaryCleanup({ ...input, rules: ["places"] });
    expect(only.places).toHaveLength(2);
    expect(only).toMatchObject({ words: [], merges: [], respell: [], texts: [] });
    expect(planDictionaryCleanup({ ...input, rules: ["text"] }).texts).toEqual([]); // text — только вместе с places
    expect(only.facts.map((f) => f.id)).toEqual(["c1"]); // «Амани Пак Ён Сук» в c2 — правило kin, выключено
  });
});

describe("#1702: склейка читает родство, как древо (флаг kin_phrases)", () => {
  /** Безымянная «дочь» и названная «дочь брата» — два разных человека */
  const nieces = (): CleanupInput => {
    seq = 0;
    return {
      familyId: FAM,
      storytellers: [storyteller],
      relations: [],
      chapters: [
        chapter("k1", "Дочь родилась зимой.", "Дочь родилась зимой.", [fact("person", "Дочь", "дочь")]),
        chapter("k2", "Дочь брата Лариса приезжала летом.", "Дочь брата Лариса приезжала летом.", [fact("person", "Лариса", "дочь брата")]),
      ],
      entities: [entity("person", "Дочь", ["k1"], { description: "дочь" }), entity("person", "Лариса", ["k2"], { description: "дочь брата" })],
    };
  };
  it("флаг выключен — план прежний (в том числе ошибочная склейка); включён — «дочь» и «дочь брата» не склеиваем", () => {
    const before = planDictionaryCleanup(nieces());
    expect(before.merges).toHaveLength(1);
    expect(planDictionaryCleanup({ ...nieces(), kin: false })).toEqual(before);
    expect(planDictionaryCleanup({ ...nieces(), kin: true }).merges).toEqual([]);
  });
  it("та же роль — склеиваем и с флагом", () => {
    const same = nieces();
    same.chapters[1]!.facts = [fact("person", "Лариса", "дочь")];
    same.entities[1]!.description = "дочь";
    for (const kin of [false, true]) expect(planDictionaryCleanup({ ...same, kin }).merges).toHaveLength(1);
  });
});

describe("#778: «✓ проверено семьёй» не трогаем", () => {
  it("место, человек и корейское, которые правила или подтвердила семья, остаются как есть", () => {
    const input = legacy();
    for (const e of input.entities) e.source = "family";
    const plan = planDictionaryCleanup(input);
    expect(plan.places).toEqual([]);
    expect(plan.merges).toEqual([]);
    expect(plan.respell).toEqual([]);
    // место семьи — в справочнике: и в facts, и в тексте остаётся с заглавной
    expect(plan.facts.find((f) => f.id === "c1")).toBeUndefined();
    expect(plan.texts).toEqual([]);
    // корейское у записи семьи не похоже на русское — только строка человеку
    expect(plan.notes).toContainEqual({ why: "ko-family", id: input.entities.find((e) => e.name_ru === "Посьет")!.id, how: "glossary" });
    // слово «омани» добавляется рядом; человек «Амани» семьи остаётся человеком
    expect(plan.words).toEqual([]);
    expect(names(applyCleanup(input, plan), "person")).toEqual(["Амани", "Пак Ён Сук"]);
  });

  it("слову семьи «омани» только дописываются главы — имя, вид и источник те же", () => {
    const input = legacy();
    const word = entity("word", "омани", ["c2"], { source: "family", name_ko: "어머니" });
    input.entities.push(word);
    const plan = planDictionaryCleanup(input);
    expect(plan.words).toEqual([{ do: "stories", id: word.id, word: "омани", storyIds: ["c2", "c1"] }]);
    expect(applyCleanup(input, plan).entities.find((e) => e.id === word.id)).toMatchObject({ source: "family", name_ko: "어머니", kind: "word", name_ru: "омани" });
  });

  it("человека, которого семья поставила на древо (связь source = family), не склеиваем", () => {
    const input = legacy();
    const amani = input.entities.find((e) => e.name_ru === "Амани")!;
    const me = entity("person", "Ким Мария", []);
    input.entities.push(me);
    input.storytellers = [{ ...storyteller, entity_id: me.id }];
    input.relations = [{ from_entity_id: amani.id, to_entity_id: me.id, kind: "parent", source: "family" }];
    expect(planDictionaryCleanup(input).merges).toEqual([]);
  });

  it("прежние написания (псевдонимы) и записи, на которые они ссылаются, не трогаем", () => {
    const input = legacy();
    const rice = input.entities.find((e) => e.name_ru === "Рисе")!;
    input.entities.push(entity("place", "Рисы", [], { same_as: rice.id }));
    const plan = planDictionaryCleanup(input);
    expect(plan.places.map((p) => p.name)).toEqual(["Товарнике"]);
  });
});
