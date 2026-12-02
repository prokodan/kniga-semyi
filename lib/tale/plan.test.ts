// #614: проверка плана «Сказки 2.0» кодом, без ИИ (lib/tale/plan.ts).
import { describe, expect, it } from "vitest";
import { mockOutput } from "@/lib/ai/providers/mock";
import { inputSchemas, outputSchemas } from "@/lib/ai/types";
import type { LifeBlock } from "@/lib/types";
import type { TaleStory } from "./pick";
import {
  betterPlan,
  checkPlan,
  checkText,
  kendallTauB,
  lifeNumbersIn,
  lifeOrderIssue,
  maxAnchorReuse,
  needsPlanRetry,
  planForText,
  planInput,
  planNotes,
  planStories,
  planUsable,
  storedPlan,
  taleV2Input,
  yearSpans,
  type PlanStory,
  type TalePlan,
} from "./plan";
import { TALE2_PAGES } from "./types";

const TEXTS: Record<LifeBlock, string> = {
  roots: "Мои родители приехали сюда издалека. Дед Николай сеял рис и говорил, что земля любит терпеливых.",
  childhood: "Я родилась в 1949 году в Уштобе. Мама делила одну лепёшку на всех, а пол в доме был тёплый.",
  youth: "В школу мы ходили за семь километров. Зимой каждый нёс поленце для печки.",
  work: "Тридцать пять лет я проработала медсестрой в районной больнице. С 1970 года — на одном месте.",
  love: "С мужем мы встретились в 1972 году: у него застряла машина, а мы с подругами пели.",
  hardship: "Зима 1993 года была трудной, но сосед Ержан принёс нам мешок муки.",
  traditions: "На Новый год мы всей семьёй лепим пельмени и выносим их на мороз.",
  legacy: "Внукам я говорю: живите дружно и берегите друг друга.",
};

function stories(blocks: readonly LifeBlock[]): PlanStory[] {
  const list: TaleStory[] = blocks.map((block, i) => ({
    id: `story-${i + 1}`,
    block,
    status: "ready",
    parent_story_id: null,
    title: `История ${i + 1}`,
    text_ru: TEXTS[block],
    sort_order: i,
    created_at: new Date(Date.UTC(2026, 0, 1, 0, i)).toISOString(),
  }));
  return planStories(list);
}

const ALL: LifeBlock[] = ["roots", "childhood", "youth", "work", "love", "hardship", "traditions", "legacy"];
const TWELVE: LifeBlock[] = ["roots", "roots", "childhood", "childhood", "youth", "youth", "work", "work", "love", "love", "traditions", "legacy"];

/** План заглушки по этим историям (опоры — «зигзагом», не по порядку жизни) */
function mockPlan(list: readonly PlanStory[], pages = TALE2_PAGES): TalePlan {
  const input = inputSchemas.tale_plan.parse(planInput(list, { gender: "f", pages }));
  return outputSchemas.tale_plan.parse(mockOutput("tale_plan", input));
}
/** Тот же план с другими опорами шагов (последний шаг — без опоры) */
const withAnchors = (plan: TalePlan, ids: (string | null)[]): TalePlan => ({ ...plan, steps: plan.steps.map((s, i) => ({ ...s, story: i === plan.steps.length - 1 ? null : (ids[i] ?? null) })) });
const codes = (plan: TalePlan, list: readonly PlanStory[]) => checkPlan(plan, { stories: list }).violations.map((v) => v.code);

describe("вход плана", () => {
  it("истории — короткие id по порядку жизни, раздел с номером, самый ранний год; повтор — прошлый план и замечания", () => {
    const list = stories(ALL);
    expect(list.map((s) => s.id)).toEqual(["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"]);
    expect(list.map((s) => s.year)).toEqual([null, 1949, null, 1970, 1972, 1993, null, null]);
    const input = planInput(list, { gender: "f" });
    expect(input.pages).toBe(TALE2_PAGES);
    expect(input.stories[1]).toMatchObject({ id: "s2", part: "2 · детство" });
    expect(input.stories[3]!.part).toBe("4 · работа и дело жизни");
    expect(input.retry).toBeUndefined();
    const plan = mockPlan(list);
    const again = planInput(list, { gender: "f", retry: { plan, notes: ["шаги 2, 3, 4, 5 идут по порядку жизни"] } });
    expect(JSON.parse(again.retry!.plan).goal).toBe(plan.goal);
    expect(again.retry!.notes).toHaveLength(1);
    expect(inputSchemas.tale_plan.safeParse(again).success).toBe(true);
  });
});

describe("порядок жизни", () => {
  it("τ-b: по порядку — 1, наоборот — −1, вперемешку — около нуля", () => {
    expect(kendallTauB([0, 1, 2, 3, 4])).toBeCloseTo(1);
    expect(kendallTauB([4, 3, 2, 1, 0])).toBeCloseTo(-1);
    expect(Math.abs(kendallTauB([3, 1, 0, 2, 4, 1, 6, 2, 5]))).toBeLessThan(0.5);
  });

  it("детство → юность → работа → семья подряд — нарушение; скачущий ряд — нет; мало опор или этапов — не судим", () => {
    const seq = (vs: number[]) => vs.map((v, i) => ({ step: i + 1, v }));
    // по главам подряд — как в сказках с оценкой ≤ 2
    expect(lifeOrderIssue(seq([0, 1, 1, 2, 2, 3, 4, 5, 6]))).toMatchObject({ kind: "run" });
    expect(lifeOrderIssue(seq([0, 0, 0, 1, 1, 1, 2, 2, 2]))).toMatchObject({ kind: "run" });
    // одна вставка «из детства» посреди хроники хронику не прячет
    expect(lifeOrderIssue(seq([1, 2, 3, 4, 1, 5, 6, 7, 7]))).toMatchObject({ kind: "run", steps: [1, 2, 3, 4] });
    // скачет вперёд-назад — сказка
    expect(lifeOrderIssue(seq([5, 1, 7, 0, 4, 2, 6, 1, 3]))).toBeNull();
    expect(lifeOrderIssue(seq([2, 0, 1, 2, 0, 1, 2, 1, 0]))).toBeNull();
    // растёт в целом, хоть и без длинного отрезка
    expect(lifeOrderIssue(seq([0, 2, 1, 3, 2, 4, 3, 5, 4]))).toMatchObject({ kind: "tau" });
    // судить не по чему: четыре опоры; два этапа
    expect(lifeOrderIssue(seq([0, 1, 2, 3]))).toBeNull();
    expect(lifeOrderIssue(seq([0, 0, 0, 1, 1, 1, 1, 1, 1]))).toBeNull();
  });
});

describe("проверка плана кодом", () => {
  it("план заглушки проходит проверку на любом объёме материала (3 / 5 / 8 разделов, 1–12 историй)", () => {
    const sets: LifeBlock[][] = [
      ALL.slice(0, 3),
      ALL.slice(0, 5),
      ALL,
      TWELVE,
      ["roots", "roots", "roots", "roots", "childhood", "childhood", "childhood", "childhood", "youth", "youth", "youth", "youth"],
      ["roots", "roots", "roots", "childhood", "childhood", "childhood", "youth", "youth", "work", "work", "love", "love"],
      ["childhood"],
      ["childhood", "work"],
      ["roots", "childhood", "youth", "work"],
    ];
    for (const blocks of sets) {
      const list = stories(blocks);
      const check = checkPlan(mockPlan(list), { stories: list });
      expect(check.violations, blocks.join(",")).toEqual([]);
      expect(check.ok).toBe(true);
      expect(check.anchors.at(-1)).toBeNull();
      expect(check.anchors.slice(0, -1).every(Boolean)).toBe(true);
    }
  });

  it("опоры по порядку жизни (по разделам) — life_order с номерами шагов и путём «детство → … → своя семья»", () => {
    const list = stories(TWELVE);
    const plan = withAnchors(mockPlan(list), ["s1", "s3", "s4", "s5", "s7", "s8", "s9", "s11", "s12"]);
    const check = checkPlan(plan, { stories: list });
    expect(check.ok).toBe(false);
    const v = check.violations.filter((x) => x.code === "life_order");
    expect(v).toHaveLength(1); // одно замечание, а не два (разделы и годы)
    expect(v[0]!.steps.length).toBeGreaterThanOrEqual(4);
    expect(v[0]!.message).toMatch(/идут по порядку жизни: корни → детство → школа и юность → работа и дело жизни/);
    expect(check.tau.sections).toBeGreaterThan(0.9);
    expect(planNotes(check)[0]).toBe(v[0]!.message);
  });

  it("опоры по порядку лет, когда раздел один, — тоже life_order", () => {
    const list = planStories(
      [1950, 1958, 1965, 1972, 1980, 1991].map((y, i) => ({
        id: `y${i}`,
        block: "hardship" as const,
        status: "ready" as const,
        parent_story_id: null,
        title: `Год ${i}`,
        text_ru: `Это было в ${y} году, мы тогда жили у реки.`,
        sort_order: i,
        created_at: new Date(Date.UTC(2026, 0, 1, 0, i)).toISOString(),
      })),
    );
    const base = mockPlan(list);
    expect(codes(withAnchors(base, ["s1", "s2", "s3", "s4", "s5", "s6", "s6", "s5", "s4"]), list)).toContain("life_order");
    expect(codes(withAnchors(base, ["s4", "s1", "s6", "s2", "s5", "s3", "s6", "s1", "s4"]), list)).not.toContain("life_order");
  });

  it("опора — только существующая история семьи; без опоры — только последний шаг; у опоры названа черта", () => {
    const list = stories(TWELVE);
    const base = mockPlan(list);
    const unknown = { ...base, steps: base.steps.map((s, i) => (i === 2 ? { ...s, story: "s99" } : s)) };
    expect(checkPlan(unknown, { stories: list }).violations).toContainEqual(expect.objectContaining({ code: "anchor", steps: [3], message: expect.stringContaining("такой истории у семьи нет") }));
    const missing = { ...base, steps: base.steps.map((s, i) => (i === 4 ? { ...s, story: null } : s)) };
    expect(checkPlan(missing, { stories: list }).violations).toContainEqual(expect.objectContaining({ code: "anchor", steps: [5] }));
    const noTrait = { ...base, steps: base.steps.map((s, i) => (i === 1 ? { ...s, trait: " " } : s)) };
    expect(codes(noTrait, list)).toEqual(["anchor"]);
    // id без учёта регистра и пробелов — та же история
    const cased = { ...base, steps: base.steps.map((s) => ({ ...s, story: s.story ? ` ${s.story.toUpperCase()} ` : null })) };
    expect(checkPlan(cased, { stories: list }).ok).toBe(true);
  });

  it("одна история — опора не больше двух шагов при 12 историях (и трёх — при трёх)", () => {
    expect(maxAnchorReuse(12)).toBe(2);
    expect(maxAnchorReuse(5)).toBe(2);
    expect(maxAnchorReuse(3)).toBe(3);
    const list = stories(TWELVE);
    const plan = withAnchors(mockPlan(list), ["s12", "s1", "s12", "s2", "s12", "s3", "s10", "s4", "s9"]);
    expect(checkPlan(plan, { stories: list }).violations).toContainEqual(expect.objectContaining({ code: "reuse", steps: [1, 3, 5] }));
  });

  it("форма: одна цель, ровно три препятствия, ровно десять шагов, 2–6 героев со внешностью по-английски, мораль", () => {
    const list = stories(TWELVE);
    const base = mockPlan(list);
    expect(codes({ ...base, goal: "" }, list)).toContain("shape");
    expect(checkPlan({ ...base, obstacles: base.obstacles.slice(0, 2) }, { stories: list }).violations[0]!.message).toBe("препятствий 2, нужно ровно 3");
    expect(checkPlan({ ...base, steps: base.steps.slice(1) }, { stories: list }).violations.map((v) => v.message)).toContain("шагов 9, нужно ровно 10 — по одному на страницу");
    expect(codes({ ...base, heroes: base.heroes.slice(0, 1) }, list)).toContain("shape");
    expect(codes({ ...base, moral: "" }, list)).toContain("shape");
    expect(codes({ ...base, heroes: base.heroes.map((h, i) => (i === 0 ? { ...h, look: "маленький серый журавлёнок" } : h)) }, list)).toContain("shape");
    // препятствие, которое не преодолевает ни один шаг
    const idle = { ...base, steps: base.steps.map((s) => (s.obstacle === 1 ? { ...s, obstacle: 2 } : s)) };
    expect(checkPlan(idle, { stories: list }).violations.map((v) => v.message)).toContain("препятствие 1 не преодолевает ни один шаг (поле obstacle шага)");
  });

  it("числа из жизни: срок годами — всегда; «тридцать пять зим» — если число есть в историях; сказочное «семь зим» — нет", () => {
    expect(yearSpans("Тридцать пять лет она лечила зверей, а в 17 лет ушла из дома")).toEqual([
      { n: 35, phrase: "тридцать пять лет", mask: false },
      { n: 17, phrase: "17 лет", mask: false },
    ]);
    const life = new Set([35]);
    expect(lifeNumbersIn("Сорок лет Журавлёнок носил воду", life)).toEqual(["сорок лет"]);
    expect(lifeNumbersIn("Тридцать пять зим Ласточка лечила зверят", life)).toEqual(["тридцать пять зим"]);
    expect(lifeNumbersIn("Семь зим ждал Журавлёнок весну", life)).toEqual([]);
    expect(lifeNumbersIn("Три дня и три ночи шёл он через степь, два года ждал", life)).toEqual([]);
    const list = stories(TWELVE);
    const base = mockPlan(list);
    const numbered = { ...base, steps: base.steps.map((s, i) => (i === 5 ? { ...s, what: "Тридцать пять зим Журавлёнок носил веточки" } : s)) };
    expect(checkPlan(numbered, { stories: list }).violations).toEqual([expect.objectContaining({ code: "life_number", steps: [6] })]);
  });

  it("даты, настоящие места, имена и народы — нарушение; имена героев и «Новый год» — нет", () => {
    const list = stories(TWELVE);
    const base = mockPlan(list);
    const at = (what: string) => checkPlan({ ...base, steps: base.steps.map((s, i) => (i === 3 ? { ...s, what } : s)) }, { stories: list }).violations;
    expect(at("В 1949 году стая пришла на новое место")).toEqual([expect.objectContaining({ code: "date", steps: [4] })]);
    expect(at("К 9 мая стая долетела до реки")).toEqual([expect.objectContaining({ code: "date" })]);
    expect(at("Стая летит в далёкий Уштобе")).toEqual([expect.objectContaining({ code: "real", message: expect.stringContaining("Уштобе") })]);
    expect(at("Мама Журавлиха поёт корейские песни")).toEqual([expect.objectContaining({ code: "real" })]);
    expect(at("Стаю встречает добрый дед Николай")).toEqual([expect.objectContaining({ code: "real", message: expect.stringContaining("Николай") })]);
    expect(at("Журавлёнок и мама Журавлиха лепят угощение на Новый год")).toEqual([]);
    expect(checkPlan({ ...base, world: "степи Казахстана" }, { stories: list }).violations).toEqual([expect.objectContaining({ code: "real", steps: [] })]);
  });

  it("трудные темы не названы — и с отрицанием тоже; герои — не люди", () => {
    const list = stories(TWELVE);
    const base = mockPlan(list);
    expect(codes({ ...base, obstacles: ["голодная зима", base.obstacles[1]!, base.obstacles[2]!] }, list)).toEqual(["hard"]);
    expect(codes({ ...base, moral: "Там, где делятся, никто не знает голода" }, list)).toEqual(["hard"]);
    expect(codes({ ...base, steps: base.steps.map((s, i) => (i === 6 ? { ...s, what: "Болезни отступали, когда пела мама Журавлиха" } : s)) }, list)).toEqual(["hard"]);
    expect(codes({ ...base, obstacles: ["в кладовой стало пусто", base.obstacles[1]!, base.obstacles[2]!] }, list)).toEqual([]);
    expect(codes({ ...base, heroes: base.heroes.map((h, i) => (i === 1 ? { ...h, look: "a kind old woman in a red scarf" } : h)) }, list)).toEqual(["people"]);
    expect(codes({ ...base, heroes: base.heroes.map((h, i) => (i === 1 ? { ...h, kind: "девочка" } : h)) }, list)).toEqual(["people"]);
  });
});

describe("лучший план и вход текста", () => {
  const list = stories(TWELVE);
  const good = mockPlan(list);
  const bad = withAnchors(good, ["s1", "s3", "s4", "s5", "s7", "s8", "s9", "s11", "s12"]);
  const worse = { ...bad, goal: `${bad.goal}, как сорок лет назад` };
  const attempt = (plan: TalePlan) => ({ plan, check: checkPlan(plan, { stories: list }) });

  it("повтор — только после первой попытки с нарушениями; лучший — прошедший, иначе с меньшим числом нарушений", () => {
    expect(needsPlanRetry([attempt(good)])).toBe(false);
    expect(needsPlanRetry([attempt(bad)])).toBe(true);
    expect(needsPlanRetry([attempt(bad), attempt(worse)])).toBe(false); // третьего плана не бывает
    expect(betterPlan([attempt(bad), attempt(good)])!.index).toBe(1);
    expect(betterPlan([attempt(bad), attempt(worse)])!.index).toBe(0);
    expect(betterPlan([attempt(worse), attempt(bad)])!.index).toBe(1);
    // равенство — более поздний (он написан уже с замечанием)
    expect(betterPlan([attempt(bad), attempt(bad)])!.index).toBe(1);
    // писать не по чему — такой план не выбираем
    const empty = { ...good, steps: good.steps.slice(0, 3) };
    expect(planUsable(empty)).toBe(false);
    expect(betterPlan([attempt(bad), attempt(empty)])!.index).toBe(0);
    expect(betterPlan([attempt(empty)])).toBeNull();
    expect(storedPlan([attempt(bad), attempt(worse)], list)).toMatchObject({ passed: false, retried: true, chosen: 1 });
    expect(storedPlan([attempt(good)], list)).toMatchObject({ passed: true, retried: false, chosen: 1 });
  });

  it("во вход текста идут только истории-опоры; опора страницы = опора шага; героев и шаги задаёт план", () => {
    const forText = planForText(good, list);
    expect(forText.pages).toBe(TALE2_PAGES);
    expect(forText.plan.steps).toHaveLength(TALE2_PAGES);
    const used = new Set(good.steps.map((s) => s.story).filter(Boolean));
    expect(forText.stories).toHaveLength(used.size);
    expect(forText.stories.length).toBeLessThan(list.length);
    // source шага — номер истории в списке опор, и это та самая история
    forText.plan.steps.forEach((s, i) => {
      if (s.source === null) expect(forText.anchors[i]).toBeNull();
      else expect(forText.stories[s.source - 1]!.title).toBe(forText.anchors[i]!.title);
    });
    expect(forText.plan.steps.at(-1)!.source).toBeNull();
    expect(forText.plan.heroes.map((h) => h.name)).toEqual(good.heroes.map((h) => h.name));
    const input = taleV2Input({ storytellerName: "Людмила", gender: "f", grandchildren: ["Алина", "Тимур"], finale: true, appearance: "East Asian" }, forText);
    expect(inputSchemas.tale_v2.safeParse(input).success).toBe(true);
    expect(input.plan!.goal).toBe(good.goal);
  });
});

describe("проверка текста сказки кодом", () => {
  const list = stories(TWELVE);
  const heroes = [{ name: "Маленькая Белочка" }, { name: "Старый Ёж" }];
  const check = (pages: string[], allowed: string[] = ["Людмила", "Алина", "Тимур"]) => checkText(pages, { stories: list, heroes, allowed });

  it("чистая сказка — нарушений нет; имя рассказчика и внуков — только на последней странице", () => {
    const pages = [
      "В зелёной долине жила Маленькая Белочка. Она мечтала собрать кедровые шишки к зиме.",
      "На тропе встретился Старый Ёж и помог донести корзинку. Долго шли они через лес.",
      "Алина и Тимур, знаете, кто был той Белочкой? Это ваша бабушка Людмила!",
    ];
    expect(check(pages)).toEqual([]);
    // то же имя посреди сказки — нарушение (история «Дед Николай сеял рис» даёт настоящее имя Николай)
    expect(check(["Белочка вспомнила, как дед Николай сеял зёрна.", pages[2]!]).map((v) => `${v.code}:${v.page}`)).toEqual(["real:1"]);
  });

  it("как в прогоне eval: настоящее имя из историй, «русская печь», «голодная птичка», срок годами, дата", () => {
    const v = check([
      "Белочка вспомнила историю про доброго Николая, который поделился мукой.",
      "Тёплый дух русской печи даёт ему сил.",
      "На тропе она встретила голодную птичку.",
      "Тридцать пять лет Белочка лечила зверят, а в 1970 году построила дом.",
      "Знаете, кто был той Белочкой?",
    ]);
    expect(v.map((x) => `${x.code}:${x.page}`)).toEqual(["real:1", "real:2", "hard:3", "life_number:4", "date:4"]);
    expect(v[0]!.message).toContain("Николая");
    expect(v[3]!.message).toBe("стр. 4: число из жизни «тридцать пять лет» — в сказке сроков и возраста нет («долго», «много дней»)");
  });

  it("вход повтора текста: прошлые страницы и замечания; без нарушений — повтора нет", () => {
    const forText = planForText(mockPlan(list), list);
    const explicit = { storytellerName: "Людмила", gender: "f" as const, grandchildren: ["Алина"], finale: true, appearance: "East Asian" };
    const v = check(["Тёплый дух русской печи.", "Конец."]);
    const input = taleV2Input(explicit, forText, { pages: ["Тёплый дух русской печи.", "Конец."], violations: v });
    expect(input.retry).toEqual({ pages: ["Тёплый дух русской печи.", "Конец."], notes: [v[0]!.message] });
    expect(inputSchemas.tale_v2.safeParse(input).success).toBe(true);
    expect(taleV2Input(explicit, forText, { pages: ["Конец."], violations: [] }).retry).toBeUndefined();
  });
});
