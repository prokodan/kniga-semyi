// Волна 5, чат E (#452 #548 #428; флаг book_assembler, подфлаг family_recipe): «Рецепт семьи», сверка с анкетой,
// «здесь было неразборчивое место» — чистые функции уровня книги.
import { describe, expect, it } from "vitest";
import { OTK_THRESHOLDS } from "@/lib/otk/spec";
import type { StoryFact } from "@/lib/types";
import { bookLevel, EMPTY_LEVEL, type LevelStory } from "./index";
import { profileConflicts, profileConflictText, spokenYear } from "./profile";
import { familyRecipes, isRecipeQuestion, readStoredRecipe, RECIPE_MAX, RECIPE_MAX_STEPS, recipeAnchor, recipeCards, recipeHash, recipeOf, recipeOutside, recipesToTranslate, recipeTranslation, type FamilyRecipe } from "./recipe";
import { recipeParagraphs, translateRecipe } from "./recipe-run";
import { unclearPlaces, unclearText } from "./unclear";

const story = (id: string, text: string, o: { block?: LevelStory["block"]; q?: string; title?: string } = {}) => ({ id, block: o.block ?? ("traditions" as const), questionId: o.q ?? "traditions-02", title: o.title ?? id, text });

// ответы тестовых личностей eval (eval/personas/*.md, traditions-02 + уточнение) — как их произнёс рассказчик
const KUKSI = "Кукси — омани. Лапшу сама тянула, бульон холодный с уксусом и соевым соусом, сверху яйцо и огурчик.\nЛапшу промывать ледяной водой из арыка, так она говорила.";
const BAURSAK = "Апам. Её бауырсақ на айране и молоке, тесто с вечера ставила под текемет, чтобы тепло. Пышные были, как пух.\nЛожка сахара и чтобы масло трещало. И не сердиться, когда месишь.";
const SHANGI = "Бабка Пелагея, шаньги. На сметане, сверху картошка с яйцом, в русской печи на поду.\nПерышком гусиным маслом мазала горячие. И чтобы печь берёзовыми дровами.";
const BORSCH = "Мамо, борщ. Свёклу отдельно тушила с ложкой уксуса, чтобы красный был, а в конце сало с чесноком толкла.\nДать ему постоять ночь. На второй день борщ вкуснее.";
const KOZHE = "Наурыз при Советах тихо встречали, дома. Әже варила наурыз көже из семи продуктов, и мы с Ерболом носили по соседям.\nВоду, мясо, соль, жир, пшено, рис, молоко. Семь — иначе не считается.";

describe("«Рецепт семьи»: выбор кодом из истории с блюдом (#452)", () => {
  it("кукси: блюдо, кто готовил, продукты в начальной форме слова рассказчика, шаги — предложения дословно", () => {
    const r = recipeOf(story("l", KUKSI))!;
    expect(r).toMatchObject({ dish: "Кукси", cook: "омани", ingredients: ["лапша", "бульон", "уксус", "соевый соус", "яйцо", "огурчик", "вода"] });
    expect(r.steps).toEqual(["Лапшу сама тянула, бульон холодный с уксусом и соевым соусом, сверху яйцо и огурчик.", "Лапшу промывать ледяной водой из арыка, так она говорила."]);
    // уменьшительное остаётся словом рассказчика: «огурчик», а не «огурец»; «соевый соус» — одно название, не «соус» отдельно
    expect(r.ingredients).not.toContain("огурец");
    expect(r.ingredients).not.toContain("соус");
  });

  it("личности eval: бауырсақ, шаньги, борщ, наурыз көже — каждое слово карточки стоит в рассказе", () => {
    const cases: [string, Partial<FamilyRecipe>][] = [
      [BAURSAK, { dish: "Бауырсақ", cook: "апам", ingredients: ["айран", "молоко", "тесто", "сахар", "масло"] }],
      [SHANGI, { dish: "Шаньги", cook: "бабка Пелагея", ingredients: ["сметана", "картошка", "яйцо", "масло"] }],
      [BORSCH, { dish: "Борщ", cook: "мамо", ingredients: ["свёкла", "уксус", "сало", "чеснок"] }],
      [KOZHE, { dish: "Наурыз көже", cook: "әже", ingredients: ["вода", "мясо", "соль", "жир", "пшено", "рис", "молоко"] }],
    ];
    for (const [text, want] of cases) {
      const r = recipeOf(story("x", text))!;
      expect(r, text).toMatchObject(want);
      expect(recipeOutside(r, text), text).toEqual([]);
      for (const step of r.steps) expect(text.replace(/\s+/g, " ")).toContain(step);
    }
  });

  it("рецепта в историях нет — блока нет: рассказ о дворе, список блюд без шагов, вопрос, «[неразборчиво]»", () => {
    expect(recipeOf(story("a", "Мы жили у реки. Отец работал шофёром на полуторке. Зимой катались на санках, а мама мешала нам спать."))).toBeNull();
    expect(recipeOf(story("b", "Пельмени, шаньги, щи из квашеной капусты. Пельмени на зиму мешками лепили и морозили в сенях."))).toBeNull();
    expect(recipeOf(story("c", "А вы знаете, как варили мясо с луком и рисом?"))).toBeNull();
    expect(recipeOf(story("d", "Мама варила [неразборчиво] из риса и мяса."))).toBeNull();
    expect(familyRecipes([])).toEqual([]);
  });

  it("не больше двух рецептов; первым — ответ на вопрос о рецепте; одно блюдо — один раз; вне «Традиций» — только названное блюдо", () => {
    expect(RECIPE_MAX).toBe(2);
    const all = familyRecipes([story("k", KOZHE, { q: "traditions-03" }), story("s", SHANGI), story("b", BORSCH), story("s2", SHANGI)]);
    expect(all.map((r) => r.dish)).toEqual(["Шаньги", "Борщ"]);
    expect(familyRecipes([story("s", SHANGI), story("s2", SHANGI)])).toHaveLength(1);
    expect(isRecipeQuestion("traditions-02-ua")).toBe(true);
    expect(isRecipeQuestion("traditions-03")).toBe(false);
    // рассказ другого раздела без названия блюда — не рецепт (огород, запасы на зиму)
    expect(familyRecipes([story("g", "Картошку с луком и морковью мы сажали в мае. Мама солила капусту и огурцы на зиму.", { block: "childhood", q: "childhood-02" })])).toEqual([]);
    expect(familyRecipes([story("g", BORSCH, { block: "childhood", q: "childhood-02" })])).toHaveLength(1);
  });

  it("шагов и продуктов — не больше порогов ОТК; пороги только из спецификации", () => {
    const long = `Плов. ${Array.from({ length: 8 }, (_, i) => `Потом клали рис и мясо в казан номер ${i + 1}.`).join(" ")}`;
    const r = recipeOf(story("p", long))!;
    expect(r.steps).toHaveLength(RECIPE_MAX_STEPS);
    expect(OTK_THRESHOLDS.recipe).toEqual({ max: 2, maxSteps: 5, maxIngredients: 12, minIngredients: 2, stepMaxWords: 32 });
  });

  it("проверка кодом ловит выдумку: продукт, блюдо, повар или шаг, которых в рассказе нет", () => {
    const r = recipeOf(story("l", KUKSI))!;
    expect(recipeOutside({ ...r, ingredients: [...r.ingredients, "перец"] }, KUKSI)).toEqual(["перец"]);
    expect(recipeOutside({ ...r, dish: "Лагман" }, KUKSI)).toEqual(["Лагман"]);
    expect(recipeOutside({ ...r, cook: "бабушка" }, KUKSI)).toEqual(["бабушка"]);
    expect(recipeOutside({ ...r, steps: ["Лапшу варила десять минут."] }, KUKSI)).toEqual(["Лапшу варила десять минут."]);
    // шаг — знак в знак: переставленные слова уже не дословно
    expect(recipeOutside({ ...r, steps: ["Сама лапшу тянула, бульон холодный с уксусом и соевым соусом, сверху яйцо и огурчик."] }, KUKSI)).toHaveLength(1);
    // форма слова рассказчика — не выдумка («лапшу» → «лапша»), другое слово с той же основой — выдумка
    expect(recipeOutside({ ...r, ingredients: ["лапша"] }, KUKSI)).toEqual([]);
    expect(recipeOutside({ ...r, ingredients: ["огурец"] }, KUKSI)).toEqual(["огурец"]);
  });

  it("место карточки в главе: абзац с последним шагом; нет шага — абзац с блюдом; иначе последний", () => {
    const r = recipeOf(story("l", KUKSI))!;
    expect(recipeAnchor(["Мы жили в Уштобе.", KUKSI.split("\n")[0]!, KUKSI.split("\n")[1]!, "Потом я вышла замуж."], r)).toBe(2);
    expect(recipeAnchor(["Мы жили в Уштобе.", "По праздникам омани делала кукси на всю родню.", "Потом я вышла замуж."], r)).toBe(1);
    expect(recipeAnchor(["Мы жили в Уштобе.", "Потом я вышла замуж."], r)).toBe(1);
    expect(recipeAnchor([], r)).toBe(-1);
  });
});

describe("«Рецепт семьи»: перевод и решения семьи", () => {
  const r = recipeOf(story("l", KUKSI))!;
  const tr = { dish: "국수", cook: "어머니", ingredients: ["국수", "육수", "식초", "간장", "달걀", "오이", "물"], steps: ["가.", "나."] };

  it("абзацы для перевода: блюдо, кто готовил, продукты одной строкой, шаги; собирается обратно только той же формы", () => {
    const p = recipeParagraphs(r);
    expect(p.paragraphs).toEqual(["Кукси", "омани", "лапша, бульон, уксус, соевый соус, яйцо, огурчик, вода", ...r.steps]);
    expect(p.build(["국수.", "어머니", "국수, 육수, 식초, 간장, 달걀, 오이, 물.", "가.", "나."])).toEqual(tr);
    expect(p.build(["국수", "어머니", "국수、육수、식초、간장、달걀、오이、물", "가.", "나."])?.ingredients).toHaveLength(7);
    // продуктов не столько же или абзацев не столько же — перевода нет
    expect(p.build(["국수", "어머니", "국수, 육수", "가.", "나."])).toBeNull();
    expect(p.build(["국수", "어머니", "국수, 육수, 식초, 간장, 달걀, 오이, 물", "가."])).toBeNull();
    // блюдо и повар не названы — абзацев меньше
    expect(recipeParagraphs({ ...r, dish: null, cook: null }).paragraphs).toHaveLength(1 + r.steps.length);
  });

  it("перевод главы вернул не столько абзацев — годного перевода нет, обратный перевод не зовём", async () => {
    let calls = 0;
    const ai = { run: async () => (calls++, { text_ko: "국수\n\n어머니", title_ko: "", quote_ko: "", names: [] }), runWithMeta: async () => { throw new Error("обратный перевод не должен вызываться"); } } as never;
    const t = await translateRecipe(ai, { recipe: r, lang: "ko", names: [], required: [] });
    expect(t.tr).toBeNull();
    expect(t.reason).toBeTruthy();
    expect(calls).toBeGreaterThan(0);
  });

  it("хранение: перевод относится к рецепту по подписи; рецепт изменился — перевода нет; семья сняла рецепт — в книгу не идёт", () => {
    const stored = { kind: "recipe", key: r.storyId, choice: null, payload: { hash: recipeHash(r), tr: { ko: tr }, tried: ["ko"] } };
    expect(recipeTranslation(r, readStoredRecipe(stored.payload), "ko")).toEqual(tr);
    expect(recipeCards([r], [stored], ["ru", "ko"])).toEqual([{ ...r, tr: { ko: tr } }]);
    expect(recipesToTranslate([r], [stored], ["ru", "ko"])).toEqual([]);
    // второй язык ещё не пробовали
    expect(recipesToTranslate([r], [stored], ["ru", "kk"])).toEqual([{ recipe: r, lang: "kk" }]);
    // рассказ поправили — рецепт другой: старый перевод не показываем и переводим заново
    const changed = { ...r, steps: [r.steps[0]!] };
    expect(recipeCards([changed], [stored], ["ru", "ko"])[0]!.tr).toEqual({});
    expect(recipesToTranslate([changed], [stored], ["ru", "ko"])).toHaveLength(1);
    // пробовали, годного нет — рецепт только по-русски, заново не переводим
    const failed = { ...stored, payload: { hash: recipeHash(r), tr: {}, tried: ["ko"], reasons: { ko: "обратный перевод: смысл 2 из 5" } } };
    expect(recipeCards([r], [failed], ["ru", "ko"])[0]!.tr).toEqual({});
    expect(recipesToTranslate([r], [failed], ["ru", "ko"])).toEqual([]);
    expect(readStoredRecipe(failed.payload)?.reasons).toEqual({ ko: "обратный перевод: смысл 2 из 5" });
    // «не печатать в книге»
    expect(recipeCards([r], [{ ...stored, choice: "hide" }], ["ru", "ko"])).toEqual([]);
    expect(recipesToTranslate([r], [{ ...stored, choice: "hide", payload: {} }], ["ru", "ko"])).toEqual([]);
    expect(readStoredRecipe({ мусор: 1 })).toBeNull();
  });
});

const facts = (id: string, block: LevelStory["block"], title: string, f: StoryFact[]) => ({ id, block, title, facts: f });

describe("сверка с анкетой (#548): год и место рождения, имена родителей", () => {
  const profile = { birthYear: 1948, birthPlace: "Уштобе", mother: "Анна", father: "Ахмет" };

  it("год рождения рассказчика в рассказе не тот, что в анкете, — вопрос семье; чужое рождение — не вопрос", () => {
    const c = profileConflicts(profile, [
      facts("s1", "roots", "Дом у реки", [{ type: "date", value: "родилась весной в Уштобе", year: 1949 }, { type: "event", value: "родился брат Ербол", year: 1951 }, { type: "event", value: "родилась дочь", year: 1970 }]),
    ]);
    expect(c).toHaveLength(1);
    expect(c[0]).toMatchObject({ field: "birth_year", profile: "1948", story: { storyId: "s1", value: "1949", chapter: "Корни" } });
    expect(profileConflictText(c[0]!)).toBe("Год рождения: в анкете — 1948 год, а в рассказе «Дом у реки» (глава «Корни») — 1949 год.");
    // год совпал — вопроса нет; год в тексте факта, а не полем
    expect(profileConflicts(profile, [facts("s1", "roots", "Дом", [{ type: "date", value: "родилась в 1948 году" }])])).toEqual([]);
    expect(profileConflicts(profile, [facts("s1", "roots", "Дом", [{ type: "date", value: "родилась в 1950 году" }])])[0]?.story.value).toBe("1950");
  });

  it("U1: «Уштобе, сорок первый.» — голый год в «Корнях» рядом с анкетой 1940 — вопрос; «в тридцать седьмом привезли» — нет", () => {
    const anketa = { birthYear: 1940, birthPlace: "Уштобе" };
    // facts как на staging (семья с анкетой 1940): голый год без слова «родился»
    const staging: StoryFact[] = [
      { type: "place", value: "Уштобе" },
      { type: "date", year: 1941, value: "сорок первый" },
      { type: "place", value: "Посьет" },
      { type: "date", year: 1937, value: "тридцать седьмом" },
      { type: "person", value: "Ким Пётр Санхович", relation: "аппади" },
    ];
    const c = profileConflicts(anketa, [facts("s1", "roots", "Корни", staging)]);
    expect(c.map((x) => [x.field, x.profile, x.story.value, x.story.said])).toEqual([["birth_year", "1940", "1941", "сорок первый"]]);
    expect(profileConflictText(c[0]!)).toBe("Год рождения: в анкете — 1940 год, а в рассказе «Корни» (глава «Корни») — 1941 год.");
    // год без поля year — словами; год строкой
    expect(profileConflicts(anketa, [facts("s1", "roots", "Дом", [{ type: "date", value: "в сорок первом году" }])])[0]?.story.value).toBe("1941");
    expect(profileConflicts(anketa, [facts("s1", "roots", "Дом", [{ type: "date", value: "1942", year: "1942" as unknown as number }])])[0]?.story.value).toBe("1942");
    // совпал с анкетой — вопроса нет, и следующий голый год уже не рождение
    expect(profileConflicts(anketa, [facts("s1", "roots", "Дом", [{ type: "date", value: "сороковой" }, { type: "date", value: "сорок второй" }])])).toEqual([]);
    // далеко от анкеты (переселение 1937) или не «Корни» — не рождение
    expect(profileConflicts(anketa, [facts("s1", "roots", "Дом", [{ type: "date", value: "тридцать седьмом", year: 1937 }])])).toEqual([]);
    expect(profileConflicts(anketa, [facts("s1", "work", "Завод", [{ type: "date", value: "сорок первый", year: 1941 }])])).toEqual([]);
    // голый год с событием — не голый: «сорок первый, война» не о рождении
    expect(profileConflicts(anketa, [facts("s1", "roots", "Дом", [{ type: "date", value: "сорок первый, война", year: 1941 }])])).toEqual([]);
    // о рождении сказано прямо — решает прямой факт
    expect(profileConflicts(anketa, [facts("s1", "roots", "Дом", [{ type: "date", value: "сорок первый", year: 1941 }, { type: "event", value: "родился в Уштобе", year: 1940 }])])).toEqual([]);
    // «родился в сорок втором» без поля year — год словами и в прямом факте
    expect(profileConflicts(anketa, [facts("s1", "childhood", "Дом", [{ type: "event", value: "родился в сорок втором году" }])])[0]?.story.value).toBe("1942");
  });

  it("год словами: десятки и единицы, век не называют", () => {
    expect(spokenYear("сорок первый")).toBe(1941);
    expect(spokenYear("в пятьдесят третьем")).toBe(1953);
    expect(spokenYear("тысяча девятьсот сорок пятого года")).toBe(1945);
    expect(spokenYear("в шестидесятом")).toBe(1960);
    expect(spokenYear("в девяносто девятом")).toBe(1999);
    expect(spokenYear("сорок лет медсестрой")).toBe(1940); // голым годом это не станет: «лет медсестрой» — не слова года
    expect(spokenYear("весной")).toBeNull();
  });

  it("место рождения: другое село — вопрос; страна или край рядом с селом из анкеты — не противоречие", () => {
    const place = (value: string) => profileConflicts(profile, [facts("s1", "roots", "Дом", [{ type: "event", value, year: 1948 }])]);
    expect(place("родилась в Каратале")[0]).toMatchObject({ field: "birth_place", profile: "Уштобе", story: { value: "Каратале" } });
    expect(place("родилась в Уштобе")).toEqual([]);
    expect(place("родилась в Казахстане")).toEqual([]);
    expect(place("родилась в Талдыкорганской области")).toEqual([]);
    // в анкете места нет — сверять не с чем
    expect(profileConflicts({ ...profile, birthPlace: null }, [facts("s1", "roots", "Дом", [{ type: "event", value: "родилась в Каратале", year: 1948 }])])).toEqual([]);
  });

  it("имена родителей: семья вписала маму «Анна», в рассказе мама — «Валентина» — вопрос; то же имя с отчеством — нет", () => {
    const c = profileConflicts(profile, [
      facts("s2", "childhood", "Мама", [{ type: "person", value: "мама Валентина", relation: "мама" }, { type: "person", value: "Ахмет", relation: "отец" }, { type: "person", value: "тётя Роза", relation: "тётя" }]),
    ]);
    expect(c.map((x) => [x.field, x.profile, x.story.value])).toEqual([["mother", "Анна", "Валентина"]]);
    expect(profileConflicts(profile, [facts("s2", "childhood", "Мама", [{ type: "person", value: "Анна Петровна", relation: "мать" }])])).toEqual([]);
    // имён родителей в анкете нет (семья их не вписывала) — не сверяем
    expect(profileConflicts({ birthYear: 1948, birthPlace: null }, [facts("s2", "childhood", "Мама", [{ type: "person", value: "Валентина", relation: "мама" }])])).toEqual([]);
  });
});

describe("«здесь было неразборчивое место» (#428)", () => {
  it("пометка в расшифровке или в ответе на уточнение → место для семьи со словами вокруг; в текст книги ничего не пишем", () => {
    const places = unclearPlaces([
      { id: "a", block: "roots", title: "Дорога", transcript: "Мы запрягли лошадь и поехали в [неразборчиво] на всё лето к деду. Там было хорошо.", followups: [], text: "Там было хорошо." },
      { id: "b", block: "roots", title: "Дом", transcript: "Жили хорошо.", followups: [{ answer: "Дом стоял у […] реки." }], text: "Жили хорошо. Дом стоял у […] реки." },
      { id: "c", block: "roots", title: "Без пометок", transcript: "Всё слышно.", followups: [], text: "Всё слышно." },
    ]);
    expect(places.map((p) => [p.storyId, p.count, p.inText])).toEqual([["a", 1, false], ["b", 1, true]]);
    expect(places[0]!.around).toEqual(["…Мы запрягли лошадь и поехали в … на всё лето к деду…"]);
    expect(places[1]!.around).toEqual(["…Дом стоял у … реки…"]);
    expect(unclearText(places[0]!)).toBe("В рассказе «Дорога» одно место в записи мы не расслышали — этих слов нет в тексте. Если помните, что там было, — допишите.");
    expect(unclearText(places[1]!)).toContain("в тексте оно помечено");
  });
});

describe("уровень книги: новые блоки не меняют прежние", () => {
  const s = (id: string, block: LevelStory["block"], text: string, o: Partial<LevelStory> = {}): LevelStory => ({ id, block, title: id, quote: null, text_ru: text, facts: [], status: "ready", parent_story_id: null, created_at: "2026-12-01T00:00:00Z", ...o });
  const input = { chapters: new Map(), packs: ["general", "koryo"], entities: [] };

  it("подфлаг family_recipe выключен — рецептов нет; включён — есть; анкеты нет — сверки нет", () => {
    const stories = [s("k", "traditions", KUKSI, { question_id: "traditions-02" }), s("r", "roots", "Я родилась в Уштобе.", { facts: [{ type: "date", value: "родилась в Уштобе", year: 1949 }], transcript: "Я родилась в [неразборчиво] Уштобе." })];
    const off = bookLevel({ ...input, stories });
    expect(off.recipes).toEqual([]);
    expect(off.profile).toEqual([]);
    expect(off.unclear).toHaveLength(1);
    const on = bookLevel({ ...input, stories, recipes: true, profile: { birthYear: 1948, birthPlace: "Уштобе" } });
    expect(on.recipes.map((r) => r.dish)).toEqual(["Кукси"]);
    expect(on.profile.map((c) => c.field)).toEqual(["birth_year"]);
    // прежние поля — те же
    expect({ conflicts: on.conflicts, words: on.words, behest: on.behest, behestLines: on.behestLines }).toEqual({ conflicts: off.conflicts, words: off.words, behest: off.behest, behestLines: off.behestLines });
    expect(bookLevel({ ...input, stories: [] })).toEqual(EMPTY_LEVEL);
  });
});
