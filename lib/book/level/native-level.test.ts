// Л6a (#1382, флаг book_any_lang): уровень книги по тексту истории на её языке — книга «только kk» и «только en»: все
// вставки уровня книги не пустые («Слова нашей семьи», «Наказ внукам», «Рецепт семьи», «неразборчивое место»); без флага
// и у старой книги ru — как было (байт в байт).
import { describe, expect, it } from "vitest";
import type { LifeBlock } from "@/lib/types";
import type { StoryTextRow } from "../texts";
import { behestView } from "./behest";
import { bookLevel, EMPTY_LEVEL, type LevelStory } from "./index";
import { recipeOf, recipeOutside } from "./recipe";
import { familyWords } from "./words";

const at = (n: number) => `2026-12-10T10:${String(n).padStart(2, "0")}:00Z`;
const id = (n: number) => `00000000-0000-4000-8000-00000000000${n}`;

/** История на языке рассказа: колонки text_ru пусты, оригинал — строка story_texts (Л4e). */
function native(n: number, block: LifeBlock, extra: Partial<LevelStory> = {}): LevelStory {
  return { id: id(n), block, title: null, quote: null, text_ru: null, facts: [], status: "ready", parent_story_id: null, created_at: at(n), ...extra };
}
const orig = (n: number, lang: StoryTextRow["lang"], text: string, title: string | null = null): StoryTextRow => ({
  story_id: id(n),
  lang,
  title,
  text,
  quote: null,
  is_original: true,
  origin: "ai",
  source_hash: null,
});

const KK = {
  stories: [
    native(1, "traditions", { question_id: "traditions-02" }),
    native(2, "legacy"),
    native(3, "childhood", { transcript: "Ауылдан [неразборчиво] деген жерге көштік, жаз бойы сонда болдық." }),
  ],
  texts: [
    orig(1, "kk", "Апам бауырсақ пісіретін. Ұнды, сүтті, ашытқыны араластырып қамыр иледік. Қамырды кесіп, майға қуырдық. Тойда әрдайым жент те болатын.", "Апамның бауырсағы"),
    orig(2, "kk", "Өмір ұзақ, бәрі өтеді. Балаларым, туған тіліңді ұмытпаңдар. Бір-біріңді сыйлаңдар, ағайынмен тату болыңдар."),
    orig(3, "kk", "Ауылдан көштік, жаз бойы сонда болдық.", "Көш"),
  ],
};

const EN = {
  stories: [native(1, "traditions", { question_id: "traditions-02" }), native(2, "legacy"), native(3, "childhood", { transcript: "We moved to [неразборчиво] in the spring." })],
  texts: [
    orig(1, "en", "Grandma made kimchi every autumn. We salted the cabbage and rinsed it in cold water. Then we mixed garlic, red pepper and ginger into a paste. My halmoni always said it tastes better on the third day.", "Kimchi"),
    orig(2, "en", "Life is long. My dear grandchildren, remember where you come from. Take care of each other and keep the family together."),
    orig(3, "en", "We moved in the spring.", "Moving"),
  ],
};

const base = { chapters: new Map(), packs: ["koryo"], recipes: true, anyLang: true } as const;

describe("Л6a: книга «только kk» — уровень книги по казахскому тексту", () => {
  const level = bookLevel({
    ...base,
    stories: KK.stories,
    texts: KK.texts,
    packs: ["kz"],
    entities: [{ kind: "word", name_ru: "жент", description: "сладость из толокна, сахара и масла" }],
  });

  it("все вставки не пустые", () => {
    expect(level.words.words.map((w) => w.word)).toContain("жент");
    expect(level.behest.map((b) => b.text)).toEqual(["Балаларым, туған тіліңді ұмытпаңдар.", "Бір-біріңді сыйлаңдар, ағайынмен тату болыңдар."]);
    expect(level.recipes).toHaveLength(1);
    expect(level.unclear).toMatchObject([{ storyId: id(3), title: "Көш", count: 1, inText: false }]);
  });

  it("«Рецепт семьи» — словами рассказчика по-казахски, с языком карточки", () => {
    const [r] = level.recipes;
    expect(r).toMatchObject({ storyId: id(1), storyTitle: "Апамның бауырсағы", dish: "Бауырсақ", cook: "апам", lang: "kk" });
    expect(r!.ingredients).toEqual(["ұн", "сүт", "ашытқы", "қамыр", "май"]);
    expect(r!.steps).toContain("Қамырды кесіп, майға қуырдық.");
    expect(recipeOutside(r!, KK.texts[0]!.text!)).toEqual([]);
  });

  it("«Наказ» — фразы на казахском, язык показа kk (не «ru»)", () => {
    expect(level.behestLang).toBe("kk");
    expect(behestView(level.behest, null, level.behestLang).lang).toBe("kk");
    // в основной части — казахская фраза (русского перевода у книги без русского нет)
    expect(level.behestLines[0]!.text).toBe("Балаларым, туған тіліңді ұмытпаңдар.");
  });

  it("слова самого казахского языка в казахском тексте — не «слова семьи» (апа, ана — обычные слова)", () => {
    const text = "Апам мен анам ауылда тұрды. Әжем бауырсақ пісіретін.";
    const ru = familyWords({ texts: [text], packs: ["kz"], entities: [] });
    const kk = familyWords({ texts: [text], packs: ["kz"], entities: [], lang: "kk" });
    expect(ru.words.length + ru.missing.length).toBeGreaterThan(0);
    expect(kk).toEqual({ words: [], missing: [] });
  });

  it("без флага история без text_ru в уровень не попадает — как было", () => {
    expect(bookLevel({ ...base, anyLang: false, stories: KK.stories, texts: KK.texts, entities: [] })).toEqual(EMPTY_LEVEL);
  });
});

describe("Л6a: книга «только en» — уровень книги по английскому тексту", () => {
  const level = bookLevel({ ...base, stories: EN.stories, texts: EN.texts, entities: [{ kind: "word", name_ru: "halmoni", description: "grandmother (Koryo-mar)" }] });

  it("все вставки не пустые", () => {
    expect(level.words.words.map((w) => w.word)).toEqual(["halmoni"]);
    expect(level.behest.map((b) => b.text)).toEqual(["My dear grandchildren, remember where you come from.", "Take care of each other and keep the family together."]);
    expect(level.behestLang).toBe("en");
    expect(level.recipes).toHaveLength(1);
    expect(level.unclear).toMatchObject([{ storyId: id(3), title: "Moving", count: 1 }]);
  });

  it("«Рецепт семьи» — английские продукты, шаги и «кто готовил»", () => {
    const [r] = level.recipes;
    expect(r).toMatchObject({ dish: "Kimchi", cook: "grandma", lang: "en" });
    expect(r!.ingredients).toEqual(expect.arrayContaining(["cabbage", "water", "garlic", "red pepper", "ginger"]));
    expect(r!.steps[0]).toBe("We salted the cabbage and rinsed it in cold water.");
    expect(recipeOutside(r!, EN.texts[0]!.text!)).toEqual([]);
  });
});

describe("Л6a: «Рецепт семьи» на ko и uk", () => {
  it("ko — 조사 после продукта, 어간 готовки, «кто готовил» без частицы", () => {
    const text = "할머니가 김치를 담그셨다. 배추를 소금에 절였다. 마늘과 고춧가루를 넣고 버무렸다.";
    const r = recipeOf({ id: "k", block: "traditions", questionId: "traditions-02", title: "김치", text, lang: "ko" });
    expect(r).toMatchObject({ dish: "김치", cook: "할머니", lang: "ko" });
    expect(r!.ingredients).toEqual(["배추", "소금", "마늘", "고춧가루"]);
    expect(recipeOutside(r!, text)).toEqual([]);
  });

  it("uk — падежи продуктов, «бабуся» в именительном", () => {
    const text = "Бабуся ліпила вареники. Борошно, воду і сіль місили в тісто. Капусту тушкували з цибулею.";
    const r = recipeOf({ id: "u", block: "traditions", questionId: "traditions-02", title: "Вареники", text, lang: "uk" });
    expect(r).toMatchObject({ dish: "Вареники", cook: "бабуся", lang: "uk" });
    expect(r!.ingredients).toEqual(expect.arrayContaining(["борошно", "вода", "сіль", "тісто", "капуста", "цибуля"]));
    expect(recipeOutside(r!, text)).toEqual([]);
  });

  it("ru — прежние правила (язык не задан — карточка без поля lang)", () => {
    const text = "Мама пекла пирожки. Муку, воду и соль замешивали в тесто. Капусту тушили с луком.";
    const r = recipeOf({ id: "r", block: "traditions", questionId: "traditions-02", title: null, text });
    expect(r).not.toBeNull();
    expect(r!.lang).toBeUndefined();
    expect(recipeOf({ id: "r", block: "traditions", questionId: "traditions-02", title: null, text, lang: "ru" })).toEqual(r);
  });
});

describe("Л6a: старая книга ru с флагом — тот же уровень, что без флага", () => {
  const stories: LevelStory[] = [
    native(1, "traditions", { question_id: "traditions-02", text_ru: "Мама пекла пирожки. Муку, воду и соль замешивали в тесто. Капусту тушили с луком.", title: "Пирожки" }),
    native(2, "legacy", { text_ru: "Внуки мои, берегите друг друга. Родной язык не забывайте никогда." }),
    native(3, "childhood", { text_ru: "Переехали весной.", transcript: "Переехали в [неразборчиво] весной." }),
  ];
  it("anyLang меняет только чтение текста: у истории без оригинала — русский текст, результат совпадает", () => {
    const input = { chapters: new Map(), packs: ["koryo"], recipes: true, stories, entities: [] };
    expect(bookLevel({ ...input, anyLang: true, texts: [] })).toEqual(bookLevel(input));
  });
});
