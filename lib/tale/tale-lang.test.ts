// Л9b (#1431, решение Данила 18.12): сказка у книги без русского — на основном языке книги. Вход шагов tale / tale_v2 /
// tale_plan получает lang (только не ru), проверки имён и сроков — по языку сказки. Русская сказка — байт в байт как раньше.
import { describe, expect, it, vi } from "vitest";
import { promptAddenda } from "@/lib/ai/prompts";
vi.mock("server-only", () => ({}));
import { checkPlan, checkText, enYearSpans, lifeNumbersIn, nounsIn, planInput, planStories, realWorldIn, taleV2Input, type TalePlan } from "./plan";

const STORIES = planStories([
  { id: "a", title: "Home", text_ru: "My father Harold Smith built a house by the river. He worked at the mill for 35 years.", block: "roots" },
  { id: "b", title: "School", text_ru: "Then Harold planted apple trees.", block: "childhood" },
] as never);

const EXPLICIT = { storytellerName: "Mary", gender: "f" as const, grandchildren: ["Tom"], finale: true, appearance: "warm" };
const FOR_TEXT = { plan: { world: "лес", goal: "цель", obstacles: [], moral: "m", heroes: [], steps: [{ what: "шаг", obstacle: null, trait: "черта", source: 1 }] }, stories: [{ title: "t", text_ru: "x" }], pages: 6, anchors: [] };

describe("вход шагов сказки: lang — только не ru", () => {
  it("planInput / taleV2Input без языка и с ru — вход прежний (тот же ключ ai_cache)", () => {
    const before = planInput(STORIES, { gender: "f" });
    expect(planInput(STORIES, { gender: "f", lang: "ru" })).toEqual(before);
    expect("lang" in before).toBe(false);
    const v2 = taleV2Input(EXPLICIT, FOR_TEXT);
    expect(taleV2Input(EXPLICIT, FOR_TEXT, undefined, "ru")).toEqual(v2);
    expect("lang" in v2).toBe(false);
  });

  it("книга без русского — lang во входе и дополнение промпта prompts/<шаг>.<lang>.md", () => {
    expect(planInput(STORIES, { gender: "f", lang: "en" }).lang).toBe("en");
    expect(taleV2Input(EXPLICIT, FOR_TEXT, undefined, "kk").lang).toBe("kk");
    for (const lang of ["kk", "en", "uk", "ko", "tr"]) {
      expect(promptAddenda("tale_v2", { lang }), lang).toEqual([lang]);
      expect(promptAddenda("tale_plan", { lang }), lang).toEqual([lang]);
      expect(promptAddenda("tale", { lang, grandchildren: [] }), lang).toEqual(["little", lang]);
    }
    expect(promptAddenda("tale", { grandchildren: [] })).toEqual(["little"]);
    expect(promptAddenda("tale_v2", {})).toEqual([]);
  });
});

describe("проверки сказки по её языку", () => {
  it("en: имя из истории в английской сказке — «real»; латиница — не опечатка; сроки «35 years» / «thirty-five years»", () => {
    const stories = STORIES.map((s) => ({ title: s.title, text_ru: s.text_ru }));
    const v = checkText(["Once upon a time a little hedgehog lived by the river.", "One day Harold came to the river. He had waited thirty-five years."], { stories, heroes: [{ name: "Hedgehog" }], lang: "en" });
    expect(v.map((x) => x.code).sort()).toEqual(["life_number", "real"]);
    expect(v.some((x) => x.code === "latin")).toBe(false);
    expect(enYearSpans("for 35 years and seventeen years old")).toEqual([{ n: 17, phrase: "seventeen years" }]);
    expect(lifeNumbersIn("He waited 35 years.", new Set(), "en")).toEqual(["35 years"]);
    // та же страница по-русски — как раньше: латиница — опечатка
    expect(checkText(["Жил-был ёжик. Он сказал hello."], { stories, heroes: [{ name: "Ёжик" }] }).map((x) => x.code)).toContain("latin");
  });

  it("kk: имя казахскими буквами и срок «35 жыл» в казахской сказке", () => {
    const stories = [{ title: "Ауыл", text_ru: "Біздің ауылда Сейітқали ата тұрды. Ол зауытта 35 жыл істеді." }];
    const v = checkText(["Ертеде бір кірпі өмір сүріпті.", "Бір күні Сейітқали өзенге келді. Ол 35 жыл күтті."], { stories, heroes: [{ name: "Кірпі" }], lang: "kk" });
    expect(v.map((x) => x.code).sort()).toEqual(["life_number", "real"]);
  });

  it("kk: «арал» — «остров», не Аральское море; по-русски «Арал» — настоящее место, как раньше", () => {
    expect(realWorldIn("Олар кішкентай аралға жетті.", "kk")).toBeNull();
    expect(realWorldIn("Олар Аралға жетті.")).not.toBeNull();
    expect(realWorldIn("Ертеде Қазақстанда… нет, в Сибири", "kk")).not.toBeNull();
  });

  it("uk: украинские буквы в именах (Світлана) ловятся; герой из плана — не нарушение", () => {
    expect(nounsIn("Одного дня Світлана прийшла до річки.", "uk")).toEqual(["Свитлана"]);
    const stories = [{ title: "Дім", text_ru: "Моя мама Світлана пекла хліб." }];
    expect(checkText(["Жив-був їжачок. Одного дня Світлана прийшла."], { stories, heroes: [{ name: "Їжачок" }], lang: "uk" }).map((x) => x.code)).toEqual(["real"]);
    expect(checkText(["Жив-був Їжачок. Одного дня Їжачок прийшов."], { stories, heroes: [{ name: "Їжачок" }], lang: "uk" })).toEqual([]);
  });

  it("ТР3 · tr: имя из истории с турецкими буквами (Gülşen'in) — «real», латиница не опечатка, сроки «35 yıl» / «otuz beş yıl»", () => {
    const stories = [{ title: "Köy", text_ru: "Annem Gülşen ekmek pişirirdi. Babam fabrikada 35 yıl çalıştı." }];
    const v = checkText(["Bir varmış, bir yokmuş, küçük bir kirpi yaşarmış.", "Bir gün Gülşen'in evine geldi. Otuz beş yıl bekledi."], { stories, heroes: [{ name: "Kirpi" }], lang: "tr" });
    expect(v.map((x) => x.code).sort()).toEqual(["life_number", "real"]);
    expect(v.some((x) => x.code === "latin")).toBe(false);
    // герой из плана с турецкими буквами — не нарушение
    expect(checkText(["Bir varmış, bir yokmuş. Bir gün Küçük Kirpi yola çıktı."], { stories, heroes: [{ name: "Küçük Kirpi" }], lang: "tr" })).toEqual([]);
    expect(nounsIn("Bir gün İsmail'in kapısı açıldı.", "tr")).toEqual(["İsmail"]);
    expect(planInput(STORIES, { gender: "f", lang: "tr" }).lang).toBe("tr");
  });

  it("ko: сроки «35년» ловятся, хангыль не опечатка", () => {
    const v = checkText(["옛날 옛적에 작은 고슴도치가 살았어요. 35년 동안 기다렸어요."], { stories: [], heroes: [{ name: "고슴도치" }], lang: "ko" });
    expect(v.map((x) => x.code)).toEqual(["life_number"]);
  });

  it("план не по-русски: имя героя на языке сказки — не нарушение, имя из истории — нарушение", () => {
    const plan = {
      world: "лес",
      heroes: [{ name: "Little Hedgehog", kind: "ёжик", standsFor: "бабушка", look: "a small hedgehog" }, { name: "Swallow", kind: "ласточка", standsFor: "мама", look: "a swallow" }],
      goal: "построить дом",
      obstacles: ["ветер", "дождь", "холод"],
      steps: [],
      moral: "Friends like Harold always help",
    } as unknown as TalePlan;
    const stories = STORIES;
    const real = checkPlan(plan, { stories, lang: "en" }).violations.filter((v) => v.code === "real");
    expect(real.map((v) => v.message).join(" ")).toContain("Harold");
    expect(real.map((v) => v.message).join(" ")).not.toContain("Swallow");
    // по-русски (без lang) латиницу план не разбирает — как раньше
    expect(checkPlan(plan, { stories }).violations.filter((v) => v.code === "real")).toEqual([]);
  });
});

describe("язык сказки по языкам книги", () => {
  const src = (book_langs: string[] | null, labs: string[] = []) =>
    ({ family: { id: "f-1", name: "x", labs, source: "family", book_langs, culture_packs: null }, storyteller: null, stories: [] }) as never;

  it("книга с русским первым (ru | ko, ru | kk) и без языков — сказка по-русски, языки — как раньше (kk | ru — ниже, #1461)", async () => {
    const { taleLangs, taleWriteLang } = await import("./index");
    for (const b of [["ru", "ko"], ["ru", "kk"], null]) {
      expect(taleWriteLang(src(b)), String(b)).toBe("ru");
      expect(taleLangs(src(b))[0], String(b)).toBe("ru");
    }
  });

  it("книга без русского (book_any_lang) — основной язык книги первым, без ru; выключили флаг — по-русски", async () => {
    vi.stubEnv("FLAGS_ON", "book_any_lang,lang_kk");
    const { taleLangs, taleWriteLang } = await import("./index");
    expect(taleWriteLang(src(["kk", "en"]))).toBe("kk");
    expect(taleLangs(src(["kk", "en"]))).toEqual(["kk", "en"]);
    expect(taleWriteLang(src(["en"]))).toBe("en");
    expect(taleLangs(src(["uk", "ko"]))[0]).toBe("uk");
    expect(taleLangs(src(["uk", "ko"]))).not.toContain("ru");
    // уже написанная по-русски сказка (origin ru) у той же книги — прежний набор с ru первым
    expect(taleLangs(src(["kk", "en"]), "ru")[0]).toBe("ru");
    vi.stubEnv("FLAGS_ON", "none");
    expect(taleWriteLang(src(["kk", "en"]))).toBe("ru");
    vi.unstubAllEnvs();
  });

  it("Л11b (#1461): с book_any_lang — основной язык книги всегда: en | ru → по-английски + перевод на ru; ru | en → по-русски + перевод на en", async () => {
    vi.stubEnv("FLAGS_ON", "book_any_lang,lang_kk");
    const { taleLangs, taleWriteLang } = await import("./index");
    try {
      expect(taleWriteLang(src(["en", "ru"]))).toBe("en");
      expect(taleLangs(src(["en", "ru"]))).toEqual(["en", "ru"]);
      expect(taleWriteLang(src(["uk", "ru"]))).toBe("uk");
      expect(taleLangs(src(["uk", "ru"]))).toEqual(["uk", "ru"]);
      expect(taleWriteLang(src(["kk", "ru"]))).toBe("kk");
      expect(taleLangs(src(["kk", "ru"]))).toEqual(["kk", "ru"]);
      // русский первым — по-русски, как раньше; версия на втором языке книги теперь есть и для en / uk
      expect(taleWriteLang(src(["ru", "en"]))).toBe("ru");
      expect(taleLangs(src(["ru", "en"]))).toEqual(["ru", "en"]);
      expect(taleLangs(src(["ru", "uk"]))).toEqual(["ru", "uk"]);
      expect(taleLangs(src(["ru", "ko"]))).toEqual(["ru", "ko"]);
      expect(taleLangs(src(["ru", "kk"]))).toEqual(["ru", "kk"]);
      // ТР3: турецкий — как uk: tr | ru пишется по-турецки с переводом на ru, ru | tr — по-русски с переводом на tr
      expect(taleWriteLang(src(["tr", "ru"]))).toBe("tr");
      expect(taleLangs(src(["tr", "ru"]))).toEqual(["tr", "ru"]);
      expect(taleLangs(src(["ru", "tr"]))).toEqual(["ru", "tr"]);
      // уже написанная по-русски сказка книги en | ru — языки от её оригинала: ru первым, перевод на en
      expect(taleLangs(src(["en", "ru"]), "ru")).toEqual(["ru", "en"]);
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("без book_any_lang — книга ru | en (если осталась) и kk | ru пишутся по-русски, переводы только ko / kk", async () => {
    vi.stubEnv("FLAGS_ON", "lang_kk");
    const { taleLangs, taleWriteLang } = await import("./index");
    try {
      expect(taleWriteLang(src(["kk", "ru"]))).toBe("ru");
      expect(taleLangs(src(["kk", "ru"]))).toEqual(["ru", "kk"]);
      expect(taleLangs(src(["ru", "ko"]))).toEqual(["ru", "ko"]);
    } finally {
      vi.unstubAllEnvs();
    }
  });
});
