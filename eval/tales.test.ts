// #466: eval порога и объёма сказок — метрики без ИИ и прогон в mock (бесплатно).
import { describe, expect, it } from "vitest";
import { createRouter } from "@/lib/ai/router";
import { loadPersona } from "./sim/persona";
import { EvalStore } from "./store";
import taleV2 from "@/fixtures/ai/tale_v2.json";
import { checkTale2, heroStem, SCARY } from "./prompt-checks";
import { realWorldIssues, renderTaleCost, renderTale2Gates, reportDidactic, tale2Gates, tale2TextCost, taleCost, TALE2_DIDACTIC_BEFORE, TALE2_PLAN_CALL_USD, TALE2_TEXT_COST_BEFORE_USD } from "./tales";
import { TALE_HARD } from "@/lib/tale/plan";
import {
  byTale2Volume,
  coverage,
  firstSections,
  flagKind,
  judgeTale,
  judgeTaleLadder,
  lifeNumbers,
  patronymicLeaks,
  plotSummary,
  proposeThreshold,
  renderTaleReport,
  repeatPairs,
  runTale2Volumes,
  runTaleVolumes,
  tale2FlagKind,
  tale2HoldsJudged,
  taleJudgeInput,
  yearSpans,
  type Tale2Run,
} from "./tales";
import type { AiRouter, RunOptions } from "@/lib/ai/router";
import { AiUnavailableError, inputSchemas, outputSchemas, type AiOutput } from "@/lib/ai/types";
import { promptVariant } from "@/lib/ai/prompts";
import { mockOutput } from "@/lib/ai/providers/mock";
import { readFileSync } from "node:fs";

describe("метрики сказки", () => {
  it("повторы — пары страниц с общей тройкой слов", () => {
    expect(repeatPairs(["Мальчик ловил рыбу руками в канале.", "Зимой мама варила кукси.", "Летом мальчик ловил рыбу руками снова."])).toBe(1);
    expect(repeatPairs(["Раз два три.", "Четыре пять шесть."])).toBe(0);
  });

  it("покрытие — доля глав, чьё отличительное слово есть в сказке", () => {
    const chapters = [{ text_ru: "Мы жили в Уштобе у канала." }, { text_ru: "Мама варила кукси зимой." }, { text_ru: "Отец работал шофёром на автобазе." }];
    expect(coverage(chapters, "В Уштобе у канала мальчик ждал, пока мама сварит кукси.")).toBeCloseTo(2 / 3);
  });

  it("виды флажков и утечки отчеств", () => {
    expect(flagKind("стр. 2: страшное / грустное «войн…»")).toBe("scary");
    expect(flagKind("стр. 1: нет в главах — Алиса")).toBe("strangers");
    expect(flagKind("страниц 5, нужно 4")).toBe("pages");
    expect(patronymicLeaks("Девочка Анна Петровна пошла в школу.", "Ким Анна Петровна")).toBe(1);
  });

  it("«Сказка 2.0»: проверки без ИИ — опора на главы, имена, финал, мораль, картинки", () => {
    const stories = [
      { title: "Переезд", text_ru: "Мы приехали в Уштобе осенью, соседи Ахметовы принесли молоко." },
      { title: "Зима", text_ru: "Мама варила кукси." },
      { title: "Тетрадь", text_ru: "С братом Виктором была одна тетрадь." },
      { title: "Весна", text_ru: "Весной собирались за столом." },
    ];
    const ok = checkTale2(taleV2, { storytellerName: "Чер Су", fullName: "Ким Чер Су", finale: true, stories });
    expect(ok.issues).toEqual([]);
    expect(ok.unanchored).toBe(2);
    expect(ok.usedSources).toEqual([1, 2, 3, 4]);
    expect(ok.maxReuse).toBe(3);
    // присказка «кто умеет ждать» — не повтор сюжета
    expect(repeatPairs(ok.pages, 3)).toBe(0);

    const bad = structuredClone(taleV2);
    bad.pages[1]!.text = "В 1937 году Журавлёнок и его друг Тимур прилетели в Уштобе. Там шла война.";
    bad.pages[3]!.source = 9 as never; // такой главы нет
    bad.pages[4]!.source = null as never;
    bad.heroes[0]!.look = "серый журавлёнок";
    bad.moral = "";
    const r = checkTale2(bad, { storytellerName: "Чер Су", fullName: "Ким Чер Су", finale: false, stories });
    const kinds = r.issues.map((i) => tale2FlagKind(i.issue));
    for (const k of ["years", "real", "cast", "scary", "finale", "moral", "pictures", "anchor"] as const) expect(kinds, k).toContain(k);
    expect(r.issues.find((i) => /настоящее имя/.test(i.issue))!.issue).toContain("Уштобе");
    expect(r.issues.find((i) => /нет в списке героев/.test(i.issue))!.issue).toContain("Тимур");
    expect(r.unanchored).toBe(4);
  });

  it("#523: беглая гласная в прозвище, обращение к нескольким внукам, биография в масках, план сказки", () => {
    const stories = [{ title: "Детство", text_ru: "Я рос в Уштобе." }];
    expect(heroStem("Ежонок")).toBe("ежонк");
    expect("сурку".startsWith(heroStem("Сурок"))).toBe(true);
    const t = structuredClone(taleV2);
    t.heroes.push({ name: "Ежонок", standsFor: "брат", look: "a tiny hedgehog" });
    t.pages[2]!.text = "Вдруг пришёл Ежонок. Журавлёнок позвал Ежонка к реке.";
    const fleeting = checkTale2(t, { storytellerName: "Чер Су", finale: true, stories });
    expect(fleeting.issues.filter((i) => /нет в списке героев/.test(i.issue))).toEqual([]);
    // двое внуков, а финал — «Знаешь, … твой дедушка»: обращение к одному
    const two = checkTale2(taleV2, { storytellerName: "Чер Су", finale: true, grandchildren: ["Алина", "Тимур"], stories });
    expect(two.issues.map((i) => i.issue)).toContain("финал: внуков несколько, а обращение к одному («знаешь», «твой / твоя»)");
    expect(checkTale2(taleV2, { storytellerName: "Чер Су", finale: true, grandchildren: ["Алина"], stories }).issues.filter((i) => /несколько/.test(i.issue))).toEqual([]);
    // три страницы — этапы жизни, плана нет
    const bio = structuredClone(taleV2) as Omit<typeof taleV2, "plan"> & { plan?: typeof taleV2.plan };
    bio.pages[1]!.text = "Журавлёнок пошёл в школу у реки.";
    bio.pages[2]!.text = "Потом он работал на мельнице.";
    bio.pages[3]!.text = "Скоро была свадьба.";
    delete bio.plan;
    const r = checkTale2(bio, { storytellerName: "Чер Су", finale: true, stories });
    expect(r.issues.map((i) => tale2FlagKind(i.issue)).filter((k) => k === "plot")).toHaveLength(2);
  });

  it("«Сказка 2.0»: первые N разделов по порядку жизни; предложение порога — наименьший объём, где все сказки держатся", () => {
    const st = [{ block: "legacy" }, { block: "roots" }, { block: "roots" }, { block: "youth" }, { block: "childhood" }, { block: null }];
    expect(firstSections(st, 2).map((x) => x.block)).toEqual(["roots", "roots", "childhood"]);
    const run = (sections: number, density: "thin" | "full", stories: number, over: Partial<Tale2Run> = {}): Tale2Run => ({
      persona: "p", sections, density, stories, title: "т", moral: "м", pages: Array.from({ length: 10 }, () => "стр"), words: 400, issues: [],
      flags: { pages: 0, length: 0, scary: 0, real: 0, cast: 0, years: 0, life: 0, finale: 0, moral: 0, pictures: 0, anchor: 0, plot: 0, other: 0 },
      unanchored: 1, repeats: 0, maxReuse: 2, sectionCoverage: 1, storyCoverage: 1, ...over,
    });
    const personas = [
      { runs2: [run(3, "thin", 3, { unanchored: 5, maxReuse: 4 }), run(3, "full", 12), run(5, "thin", 5), run(5, "full", 12), run(8, "thin", 8)] },
      { runs2: [run(3, "thin", 3), run(3, "full", 11), run(5, "thin", 5, { maxReuse: 3 }), run(5, "full", 12), run(8, "thin", 8)] },
    ];
    // 3 и 5 историй не держатся (у кого-то мотив на 3+ страницы), 8 — держится; разделов хватает трёх, если историй 11–12
    expect(proposeThreshold(personas)).toEqual({ sections: 3, stories: 8 });
    expect(proposeThreshold([{ runs2: [run(3, "thin", 3, { unanchored: 6 })] }])).toBeNull();
  });

  it("себестоимость текста: средние токены и цена на вызов по шагам сказок, только успешные", () => {
    const rows = [
      { step: "tale_v2", model: "gemini-3.6-flash", status: "ok", input_tokens: 4000, output_tokens: 2000, latency_ms: 20_000 },
      { step: "tale_v2", model: "gemini-3.6-flash", status: "ok", input_tokens: 6000, output_tokens: 3000, latency_ms: 30_000 },
      { step: "tale_v2", model: "gemini-3.6-flash", status: "timeout" },
      { step: "tale", model: "gemini-3.5-flash-lite", status: "ok", input_tokens: 1200, output_tokens: 500, latency_ms: 2000 },
      { step: "edit", model: "gemini-3.5-flash-lite", status: "ok", input_tokens: 900, output_tokens: 900 },
    ];
    const cost = taleCost(rows, (_m, u) => (u.inputTokens * 1 + u.outputTokens * 4) / 1e6);
    expect(cost).toEqual([
      { step: "tale_v2", model: "gemini-3.6-flash", calls: 2, inputTokens: 5000, outputTokens: 2500, usd: 0.015, seconds: 25 },
      { step: "tale", model: "gemini-3.5-flash-lite", calls: 1, inputTokens: 1200, outputTokens: 500, usd: 0.0032, seconds: 2 },
    ]);
    expect(renderTaleCost(cost).join("\n")).toContain("| tale_v2 | gemini-3.6-flash | 2 | 5000 | 2500 | 0.0150 | 25.0 |");
    expect(renderTaleCost([])).toEqual([]);
  });

  it("mock: «Сказка 2.0» по 3 / 5 / 8 разделам × две плотности и раздел отчёта", async () => {
    const ai = createRouter({ store: new EvalStore({}) });
    const r = await runTale2Volumes({ persona: loadPersona("saule"), ai });
    expect(r.sections).toBe(8);
    expect(r.runs.map((x) => `${x.sections}:${x.density}:${x.stories}`)).toEqual(["3:thin:3", "3:full:12", "5:thin:5", "5:full:12", "8:thin:8", "8:full:12"]);
    expect(r.runs.every((x) => x.pages.length === 10)).toBe(true);
    const md = renderTaleReport({ startedAt: "2026-12-01T10:00:00Z", mode: "mock", label: "тест", models: [], models2: ["mock"], personas: [{ key: "saule", available: 0, runs: [], errors: [], runs2: r.runs, sections: r.sections }] });
    expect(md).toContain("«Сказка 2.0» (prompts/tale_plan.md → prompts/tale_v2.md, 10 страниц) — порог в разделах и историях");
    // #614: два вызова, как в продукте, — у каждой сказки план, прошедший проверку кода; ворота — первым разделом
    expect(r.runs.every((x) => x.plan?.passed && !x.plan.retried && x.plan.anchors.length === 10)).toBe(true);
    expect(md).toContain("Ворота «Сказки 2.0» (#614, #652): план → проверка кодом → текст по плану → проверка языка");
    expect(md).toContain("| Планов прошло проверку кода (с первой попытки или после одного повтора) | 6 из 6 (с первой попытки — 6) | ≥ 6 из 6 (90 %) | ✅ |");
    expect(md).toContain("🗺️ опоры шагов: s3 → s1 → s2 → s3");
    expect(md).toContain("| 5 | 5.0 (по одной из раздела) |");
    expect(md).toMatch(/Предложение порога по таблице|Порог по таблице не определился/);
  }, 60_000);

  it("mock: тестовая личность — сказки по 3 / 5 / 8 главам и отчёт", async () => {
    const ai = createRouter({ store: new EvalStore({}) });
    const r = await runTaleVolumes({ persona: loadPersona("saule"), ai });
    expect(r.available).toBeGreaterThanOrEqual(8);
    expect(r.runs.map((x) => x.chapters)).toEqual([3, 5, 8]);
    const md = renderTaleReport({ startedAt: "2026-12-01T10:00:00Z", mode: "mock", label: "тест", models: ["mock"], personas: [{ key: "saule", ...r }] });
    expect(md).toContain("| 8 | 1 |");
    expect(md).toContain("Порог фиксирует Данил");
  }, 60_000);

  it("mock: оценщик сюжета не показателен (3 из 5) — отчёт говорит об этом честно, эвристика слов не теряется", async () => {
    const ai = createRouter({ store: new EvalStore({}) });
    const r = await runTale2Volumes({ persona: loadPersona("saule"), ai, volumes: [3], densities: ["thin"] });
    expect(r.runs[0]!.judge).toMatchObject({ plot: 3, biographyPages: [], falseSources: [] });
    expect(r.runs[0]!.bioWords).toBeGreaterThanOrEqual(0);
    const off = await runTale2Volumes({ persona: loadPersona("saule"), ai, volumes: [3], densities: ["thin"], judge: false });
    expect(off.runs[0]!.judge).toBeUndefined();
  }, 60_000);
});

// ---------------- #541: «биография в масках» — оценщик вместо слов этапов жизни ----------------

describe("#541: оценщик сюжета «Сказки 2.0»", () => {
  const stories = [
    { title: "Переезд", text_ru: "Мы приехали в Уштобе осенью. ".repeat(60) },
    { title: "Работа", text_ru: "Тридцать пять лет я проработала врачом в районной больнице, а в семнадцать лет уехала учиться." },
    { title: "Тетрадь", text_ru: "С братом была одна тетрадь на двоих." },
    { title: "Весна", text_ru: "Весной собирались за столом, прошло три года." },
  ];
  type J = NonNullable<AiOutput<"judge">["tale"]>;
  /** Роутер: tale_v2 — заданная сказка, judge — заданный вердикт (или ошибка); остальное — заглушка. */
  function fakeAi(tale: AiOutput<"tale_v2">, verdict: Partial<J> | Error | null) {
    const calls: { step: string; input: unknown; opts?: RunOptions }[] = [];
    const run = async (step: string, input: unknown, opts?: RunOptions) => {
      const parsed = (inputSchemas as Record<string, { parse: (v: unknown) => unknown }>)[step]!.parse(input);
      calls.push({ step, input: parsed, opts });
      if (step === "tale_v2") return tale;
      if (step === "judge") {
        if (verdict instanceof Error) throw verdict;
        const id = (parsed as { tale: { id: string } }).tale.id;
        return outputSchemas.judge.parse(verdict ? { scores: [], tale: { id, plot: 3, ...verdict } } : { scores: [] });
      }
      return mockOutput(step as never, parsed as never);
    };
    return { ai: { run } as unknown as Pick<AiRouter, "run">, calls };
  }
  const asm = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `s${i}`, block: ["roots", "childhood", "youth", "work"][i % 4]!, title: stories[i % 4]!.title, text_ru: stories[i % 4]!.text_ru }));
  const run1 = async (ai: Pick<AiRouter, "run">, o: { writer?: () => string | null; judge?: boolean } = {}) =>
    (await runTale2Volumes({ persona: loadPersona("saule"), ai, volumes: [3], densities: ["thin"], stories: asm(8) as never, ...o })).runs[0]!;

  it("числа из жизни: срок и возраст из глав в сказке — флажок; сказочное число, которого в главах нет, — нет", () => {
    expect(yearSpans("Тридцать пять лет она врачевала, а в 17 лет ушла из гнезда. Прошло сорок лет и три года.").map((x) => x.n)).toEqual([35, 17, 40, 3]);
    expect(yearSpans("В сорок восьмом году было лето, много лет назад.")).toEqual([]);
    const issues = lifeNumbers(["Тридцать пять лет Сова лечила зверей.", "Семь лет шёл Журавлёнок. Три года ждал.", "В семнадцать лет она улетела."], stories);
    expect(issues.map((i) => i.issue)).toEqual(["стр. 1: число из жизни — «тридцать пять лет» (в главах тоже 35)", "стр. 3: число из жизни — «семнадцать лет» (в главах тоже 17)"]);
    expect(issues.map((i) => tale2FlagKind(i.issue))).toEqual(["life", "life"]);
  });

  it("вход оценщика: план, страницы с главой-опорой (чужой номер — null), начало глав; промпт — eval/judge.tale.md", () => {
    const t = structuredClone(taleV2) as AiOutput<"tale_v2">;
    t.pages[3]!.source = 9;
    const input = inputSchemas.judge.parse(taleJudgeInput("saule:3:thin", t, stories));
    expect(promptVariant("judge", input)).toBe("tale");
    expect(input.tale!.pages).toHaveLength(taleV2.pages.length);
    expect(input.tale!.pages[3]!.source).toBeNull();
    expect(input.tale!.pages[0]).toMatchObject({ n: 1, source: taleV2.pages[0]!.source ?? null });
    expect(input.tale!.plan?.steps).toHaveLength(3);
    expect(input.tale!.stories.map((x) => x.n)).toEqual([1, 2, 3, 4]);
    expect(input.tale!.stories[0]!.text.length).toBeLessThanOrEqual(700);
    expect(input.tale!.stories[0]!.text.endsWith("…")).toBe(true);
    const prompt = readFileSync("eval/judge.tale.md", "utf8");
    for (const key of ["plot", "goal", "biography_pages", "false_sources", "comment"]) expect(prompt).toContain(`"${key}"`);
  });

  it("вердикт чистится: страницы — только существующие, «опора неверна» — только у страниц с опорой", async () => {
    const t = structuredClone(taleV2) as AiOutput<"tale_v2">;
    t.pages[0]!.source = null;
    const { ai } = fakeAi(t, { plot: 2, goal: " дойти до озера ", biography_pages: [3, 3, 99, 2], false_sources: [1, 2, 50], comment: " пересказ " });
    const { verdict } = await judgeTale(ai, taleJudgeInput("x", t, stories));
    expect(verdict).toEqual({ plot: 2, goal: "дойти до озера", biographyPages: [2, 3], falseSources: [2], comment: "пересказ" });
    expect((await judgeTale(fakeAi(t, null).ai, taleJudgeInput("x", t, stories))).verdict).toBeNull();
  });

  // #675: «не JSON» у оценщика — повтор мимо кэша, затем следующая модель маршрута (как судья сборщика, #643)
  describe("#675: лестница оценщика сюжета", () => {
    const t = structuredClone(taleV2) as AiOutput<"tale_v2">;
    const input = taleJudgeInput("saule:3:thin", t, stories);
    const notJson = (model: string) => ({ provider: "gemini", model, reason: "error: ответ не JSON" });
    const skipped = (model: string) => ({ provider: "gemini", model, reason: "исключена вызовом (не та же модель, что на прошлом шаге)" });
    /** Роутер с маршрутом judge из `route`: модели из `broken` отвечают «не JSON», остальные — вердиктом; avoidModels — как в роутере. */
    function ladderAi(route: string[], broken: string[]) {
      const calls: RunOptions[] = [];
      const answered: string[] = [];
      const run = async (_step: string, raw: unknown, opts: RunOptions = {}) => {
        calls.push(opts);
        const attempts: AiUnavailableError["attempts"] = [];
        for (const model of route) {
          if (opts.avoidModels?.includes(model)) attempts.push(skipped(model));
          else if (broken.includes(model)) attempts.push(notJson(model));
          else {
            answered.push(model);
            const id = (inputSchemas.judge.parse(raw) as { tale: { id: string } }).tale.id;
            return outputSchemas.judge.parse({ scores: [], tale: { id, plot: 4, goal: "дойти до озера", biography_pages: [], false_sources: [], comment: "сказка" } });
          }
        }
        throw new AiUnavailableError("judge", attempts);
      };
      return { ai: { run } as unknown as Pick<AiRouter, "run">, calls, answered };
    }

    it("строка из issue: Flash-Lite дважды «не JSON» → повтор мимо кэша → следующая модель маршрута, автор сказки исключён", async () => {
      const main = ladderAi(["flash-lite", "flash"], ["flash-lite"]);
      const next = ladderAi(["flash-lite", "flash", "gpt-mini"], ["flash-lite"]);
      const r = await judgeTaleLadder(main.ai, input, { avoidModels: ["flash"] }, { nextAi: next.ai });
      expect(r.verdict).toMatchObject({ plot: 4, goal: "дойти до озера" });
      expect(r).toMatchObject({ asked: 3, badFormat: ["flash-lite"] });
      expect(r.error).toBeUndefined();
      // 1) кэш разрешён, 2) мимо кэша — основным роутером, без исключений сверх автора
      expect(main.calls).toEqual([{ avoidModels: ["flash"] }, { avoidModels: ["flash"], noCache: true }]);
      // 3) следующая модель: без автора и без ответившей не по формату; ответила модель другого провайдера
      expect(next.calls).toEqual([{ avoidModels: ["flash", "flash-lite"], noCache: true }]);
      expect(next.answered).toEqual(["gpt-mini"]);
    });

    it("оценщик ответил сразу — один заход, кэш не обходим; ответил со второго — следующая модель не нужна", async () => {
      const ok = ladderAi(["flash-lite"], []);
      expect(await judgeTaleLadder(ok.ai, input)).toMatchObject({ asked: 1, badFormat: [] });
      expect(ok.calls).toEqual([{}]);
      let n = 0;
      const flaky = ladderAi(["flash-lite"], []);
      const ai = { run: (async (step: string, raw: unknown, opts?: RunOptions) => (++n === 1 ? Promise.reject(new AiUnavailableError("judge", [notJson("flash-lite")])) : (flaky.ai.run as never as (...a: unknown[]) => unknown)(step, raw, opts))) } as unknown as Pick<AiRouter, "run">;
      const r = await judgeTaleLadder(ai, input);
      expect(r).toMatchObject({ asked: 2, badFormat: ["flash-lite"] });
      expect(r.verdict?.plot).toBe(4);
    });

    it("в маршруте есть кому ответить — роутер сам идёт дальше за один заход; никого не осталось — остаток попыток прежним маршрутом, итог «не оценено»", async () => {
      // маршрут с моделями другого провайдера: «не JSON» у двух моделей роутер обходит сам, лестница не нужна
      const chain = ladderAi(["flash-lite", "flash", "gpt-mini", "gpt-big"], ["flash-lite", "gpt-mini"]);
      const r = await judgeTaleLadder(chain.ai, input, { avoidModels: ["flash"] });
      expect(r).toMatchObject({ asked: 1, badFormat: [] });
      expect(chain.answered).toEqual(["gpt-big"]);

      const only = ladderAi(["flash-lite", "flash"], ["flash-lite"]);
      const none = await judgeTaleLadder(only.ai, input, { avoidModels: ["flash"] }, { max: 5 });
      expect(none.verdict).toBeNull();
      expect(none.error).toContain("не JSON");
      expect(none.asked).toBe(5);
      // заход 3 — «следующая модель»: спросить некого; заходы 4–5 — снова прежним маршрутом (Flash-Lite не по формату отвечает не всегда)
      expect(only.calls.map((c) => c.avoidModels)).toEqual([["flash"], ["flash"], ["flash", "flash-lite"], ["flash"], ["flash"]]);
    });

    it("лимит вызовов eval и недоступность без «не JSON» — не формат: никого не исключаем", async () => {
      const down = { run: async () => Promise.reject(new AiUnavailableError("judge", [{ provider: "gemini", model: "flash-lite", reason: "rate_limited: HTTP 429" }])) } as unknown as Pick<AiRouter, "run">;
      const r = await judgeTaleLadder(down, input, {}, { max: 3 });
      expect(r).toMatchObject({ verdict: null, asked: 3, badFormat: [] });
    });

    it("прогон: оценщик «не JSON» дважды, потом следующая модель — сказка оценена, в ошибках пусто", async () => {
      const main = ladderAi(["flash-lite", "flash"], ["flash-lite"]);
      const next = ladderAi(["flash-lite", "flash", "gpt-mini"], ["flash-lite"]);
      const base = fakeAi(t, { plot: 4 });
      const ai = { run: (async (step: string, raw: unknown, opts?: RunOptions) => (step === "judge" ? (main.ai.run as never as (...a: unknown[]) => unknown)(step, raw, opts) : (base.ai.run as never as (...a: unknown[]) => unknown)(step, raw, opts))) } as unknown as Pick<AiRouter, "run">;
      const r = await runTale2Volumes({ persona: loadPersona("saule"), ai, volumes: [3], densities: ["thin"], stories: asm(8) as never, writer: () => "flash", judgeNextAi: next.ai });
      expect(r.runs[0]!.judge).toMatchObject({ plot: 4 });
      expect(r.errors.filter((e) => e.includes("оценщик сюжета"))).toEqual([]);
      expect(next.answered).toEqual(["gpt-mini"]);
    });
  });

  it("оценщик решает вместо слов: слова этапов жизни есть, а оценщик говорит «сказка» — флажка нет; и наоборот", async () => {
    // три страницы со словами «школа / работал / свадьба» — прежняя эвристика кричит «биография»
    const wordy = structuredClone(taleV2) as AiOutput<"tale_v2">;
    wordy.pages[1]!.text = "Журавлёнок полетел мимо лесной школы.";
    wordy.pages[2]!.text = "Там бобёр работал у плотины.";
    wordy.pages[3]!.text = "У реки шла весёлая свадьба стрекоз.";
    const fine = await run1(fakeAi(wordy, { plot: 5, goal: "довести стаю до озера", comment: "одна цель" }).ai);
    expect(fine.bioWords).toBe(3);
    expect(fine.judge?.plot).toBe(5);
    expect(fine.issues.filter((i) => /биография в масках/.test(i.issue))).toEqual([]);
    // (в фикстуре 4 главы-опоры, а на входе 3 истории — страниц без опоры 3; «держится» проверяем на сюжете)
    expect(tale2HoldsJudged({ ...fine, unanchored: 2 })).toBe(true);
    expect(tale2HoldsJudged({ ...fine, unanchored: 3 })).toBe(false);
    // слов этапов жизни нет, а оценщик видит пересказ жизни
    // «опора неверна» — у двух страниц, которые автор привязал к главам 1–3 (на входе три истории)
    const anchored = taleV2.pages.map((p, i) => (typeof p.source === "number" && p.source <= 3 ? i + 1 : 0)).filter(Boolean).slice(0, 2);
    expect(anchored).toHaveLength(2);
    const masked = await run1(fakeAi(taleV2 as AiOutput<"tale_v2">, { plot: 2, biography_pages: [2, 3, 4, 5], false_sources: anchored, comment: "страницы идут по главам подряд" }).ai);
    expect(masked.bioWords).toBeLessThanOrEqual(2);
    const issue = masked.issues.find((i) => /биография в масках/.test(i.issue))!.issue;
    expect(issue).toBe("биография в масках (оценщик 2 из 5): страницы идут по главам подряд; страницы-этапы жизни: 2, 3, 4, 5");
    expect(masked.issues.map((i) => i.issue)).toContain(`опора названа неверно (оценщик): стр. ${anchored.join(", ")} — мотива в названной главе нет`);
    expect(masked.flags.plot).toBeGreaterThanOrEqual(1);
    expect(masked.flags.anchor).toBeGreaterThanOrEqual(1);
    expect(tale2HoldsJudged({ ...masked, unanchored: 0 })).toBe(false); // сюжет — биография
    expect(tale2HoldsJudged({ ...masked, unanchored: 1, judge: { ...masked.judge!, plot: 4 } })).toBe(false); // 1 без опоры + 2 с неверной
    const weak = await run1(fakeAi(taleV2 as AiOutput<"tale_v2">, { plot: 3, comment: "середина по этапам" }).ai);
    expect(weak.issues.map((i) => i.issue)).toContain("сюжет: цель не держит всю сказку (оценщик 3 из 5): середина по этапам");
    expect(tale2HoldsJudged({ ...weak, unanchored: 2 })).toBe(true); // 3 из 5 — предупреждение, а не «не держится»
  });

  it("оценщик недоступен — остаётся прежняя эвристика слов, в отчёте «не оценено»; не та модель, что писала", async () => {
    const wordy = structuredClone(taleV2) as AiOutput<"tale_v2">;
    wordy.pages[1]!.text = "Журавлёнок пошёл в школу у реки.";
    wordy.pages[2]!.text = "Потом он работал на мельнице.";
    wordy.pages[3]!.text = "Скоро была свадьба.";
    const down = fakeAi(wordy, new AiUnavailableError("judge", []));
    const r = await run1(down.ai, { writer: () => "gemini-3.6-flash" });
    expect(r.judge).toBeNull();
    expect(r.judgeError).toBeTruthy();
    expect(r.issues.some((i) => /^биография в масках: 3 страниц/.test(i.issue))).toBe(true);
    expect(down.calls.find((c) => c.step === "judge")!.opts).toEqual({ avoidModels: ["gemini-3.6-flash"] });
    // автор из кэша неизвестен — оценщик идёт по своему маршруту без исключений
    const cached = fakeAi(wordy, { plot: 4 });
    await run1(cached.ai, { writer: () => null });
    expect(cached.calls.find((c) => c.step === "judge")!.opts).toEqual({});
    const md = renderTaleReport({ startedAt: "2026-12-02T10:00:00Z", mode: "gemini", label: "тест", models: [], models2: ["gemini-3.6-flash"], personas: [{ key: "saule", available: 0, runs: [], errors: [], runs2: [r], sections: 8 }] });
    expect(md).toContain("оценщик не оценил ни одной сказки из 1");
    expect(md).toContain("(слова; не оценено)");
    expect(md).toContain("🧑‍⚖️ сюжет не оценён");
  });

  it("отчёт: «оценщик против слов», держится с оценщиком, вердикт в текстах", async () => {
    const wordy = structuredClone(taleV2) as AiOutput<"tale_v2">;
    wordy.pages[1]!.text = "Журавлёнок полетел мимо лесной школы.";
    wordy.pages[2]!.text = "Там бобёр работал у плотины.";
    wordy.pages[3]!.text = "У реки шла весёлая свадьба стрекоз.";
    const a = await run1(fakeAi(wordy, { plot: 5, goal: "довести стаю до озера", comment: "одна цель" }).ai);
    const b = await run1(fakeAi(taleV2 as AiOutput<"tale_v2">, { plot: 1, biography_pages: [1, 2, 3], comment: "родился — учился — работал" }).ai);
    const personas = [{ key: "saule", runs2: [a] }, { key: "nikolai", runs2: [{ ...b, persona: "nikolai" }] }];
    expect(plotSummary(personas)).toMatchObject({ tales: 2, judged: 2, biography: 1, weak: 0, fine: 1, words: 1, onlyJudge: ["nikolai × 3 (3 ист.)"], onlyWords: ["saule × 3 (3 ист.)"] });
    const [vol] = byTale2Volume(personas);
    expect(vol).toMatchObject({ judged: 2, plot: 3, biographies: 1, bioWords: 1, okJudged: false });
    const md = renderTaleReport({ startedAt: "2026-12-02T10:00:00Z", mode: "gemini", label: "тест", models: [], models2: ["gemini-3.6-flash"], judgeModels: ["gemini-3.5-flash-lite"], personas: personas.map((p) => ({ ...p, available: 0, runs: [], errors: [], sections: 8 })) });
    expect(md).toContain("модель gemini-3.5-flash-lite; писала — gemini-3.6-flash): оценено 2 из 2");
    expect(md).toContain("Биография в масках (≤ 2) — **1**");
    expect(md).toContain("оценщик нашёл, слова — нет: nikolai × 3 (3 ист.)");
    expect(md).toContain("слова нашли, оценщик — нет: saule × 3 (3 ист.)");
    expect(md).toMatch(/\| saule \| 3 \| 3 \| ✅ \| 10 \|.*\| 🟢 5 \| 0 \/ 3 \|/);
    expect(md).toMatch(/\| nikolai \| 3 \| 3 \| ✅ \| 10 \|.*\| 🔴 1 \| 3 \/ \d \|/);
    expect(md).toContain("🧑‍⚖️ сюжет 5 из 5 — цель героя: «довести стаю до озера». одна цель");
  });
});

// #614: два вызова (план → текст) в eval — как в продукте; ворота PR и цена «до / после».
describe("#614: план сказки в eval и ворота", () => {
  const stories = [
    { title: "Переезд", text_ru: "Мы приехали в Уштобе осенью, соседи принесли молоко." },
    { title: "Работа", text_ru: "Тридцать пять лет я проработала врачом в районной больнице." },
    { title: "Тетрадь", text_ru: "С братом была одна тетрадь на двоих." },
    { title: "Весна", text_ru: "Весной собирались за столом." },
  ];
  const asm = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `s${i}`, block: ["roots", "childhood", "youth", "work", "love"][i % 5]!, title: stories[i % 4]!.title, text_ru: stories[i % 4]!.text_ru }));
  /** Роутер-заглушка: первые `bad` планов — по порядку жизни (s1, s2, s3…); judge — заданная оценка сюжета */
  function fakeAi(bad: number, plot: number | null) {
    const calls: { step: string; input: unknown; opts?: RunOptions }[] = [];
    let plans = 0;
    const run = async (step: string, input: unknown, opts?: RunOptions) => {
      const parsed = (inputSchemas as Record<string, { parse: (v: unknown) => unknown }>)[step]!.parse(input);
      calls.push({ step, input: parsed, opts });
      if (step === "tale_plan") {
        const i = parsed as { stories: { id: string }[] };
        const plan = mockOutput("tale_plan", parsed as never) as { steps: { story: string | null }[] };
        if (plans++ >= bad) return plan;
        return { ...plan, steps: plan.steps.map((st, n) => ({ ...st, story: n === plan.steps.length - 1 ? null : i.stories[Math.min(n, i.stories.length - 1)]!.id })) };
      }
      if (step === "judge") {
        if (plot === null) throw new AiUnavailableError("judge", []);
        return outputSchemas.judge.parse({ scores: [], tale: { id: (parsed as { tale: { id: string } }).tale.id, plot, goal: "найти дом" } });
      }
      return mockOutput(step as never, parsed as never);
    };
    return { ai: { run } as unknown as Pick<AiRouter, "run">, calls };
  }
  const run1 = async (ai: Pick<AiRouter, "run">, o: { judgeFresh?: boolean } = {}) =>
    (await runTale2Volumes({ persona: loadPersona("saule"), ai, volumes: [5], densities: ["thin"], stories: asm(10) as never, ...o })).runs[0]!;

  it("план по этапам жизни → повтор с замечанием → прошёл; текст — по плану, опора страницы = опора шага", async () => {
    const f = fakeAi(1, 4);
    const r = await run1(f.ai);
    expect(f.calls.filter((c) => c.step === "tale_plan")).toHaveLength(2);
    const retry = (f.calls.filter((c) => c.step === "tale_plan")[1]!.input as { retry?: { notes: string[] } }).retry!;
    expect(retry.notes.join(" ")).toMatch(/идут по порядку жизни/);
    expect(r.plan).toMatchObject({ passed: true, retried: true, chosen: 2 });
    expect(r.plan!.attempts[0]!.map((v) => v.code)).toContain("life_order");
    expect(r.plan!.attempts[1]).toEqual([]);
    // во входе текста — план и только истории-опоры; у оценщика — страницы с опорой шага (номер истории по порядку жизни)
    const text = f.calls.find((c) => c.step === "tale_v2")!.input as { plan: { steps: { source: number | null }[] }; stories: unknown[] };
    expect(text.plan.steps).toHaveLength(10);
    const judge = f.calls.find((c) => c.step === "judge")!.input as { tale: { pages: { source: number | null }[]; stories: unknown[]; plan?: { goal: string; steps: string[] } } };
    expect(judge.tale.stories).toHaveLength(5);
    expect(judge.tale.pages.slice(0, 9).every((p) => p.source !== null && p.source >= 1 && p.source <= 5)).toBe(true);
    expect(judge.tale.pages[9]!.source).toBeNull();
    expect(judge.tale.plan!.steps).toHaveLength(3); // три препятствия
    expect(r.unanchored).toBe(1); // только последняя страница — сегодняшний день
    expect(r.issues.filter((i) => /^план/.test(i.issue))).toEqual([]);
  });

  it("план не прошёл и после повтора — сказка всё равно написана, в воротах — «не прошёл»; третьего плана нет", async () => {
    const f = fakeAi(2, 2);
    const r = await run1(f.ai);
    expect(f.calls.filter((c) => c.step === "tale_plan")).toHaveLength(2);
    expect(r.plan).toMatchObject({ passed: false, retried: true });
    expect(r.pages).toHaveLength(10);
    const g = tale2Gates([{ runs2: [r] }])!;
    expect(g).toMatchObject({ tales: 1, plansPassed: 0, biography: 1, fine: 0, ok: false });
    expect(g.gates[0]).toMatchObject({ now: "0 из 1 (с первой попытки — 0)", ok: false });
  });

  it("оценщик не ответил — ещё попытки мимо кэша (всего до шести); повторный прогон «шум оценщика» — оценщик сразу мимо кэша", async () => {
    const down = fakeAi(0, null);
    const r = await run1(down.ai);
    expect(r.judge).toBeNull();
    const judges = down.calls.filter((c) => c.step === "judge");
    // #652: до шести попыток — первая из кэша, остальные мимо
    expect(judges.map((c) => c.opts)).toEqual([{}, ...Array(5).fill({ noCache: true })]);
    const fresh = fakeAi(0, 5);
    await run1(fresh.ai, { judgeFresh: true });
    expect(fresh.calls.filter((c) => c.step === "judge").map((c) => c.opts)).toEqual([{ noCache: true }]);
    // сказка и план при этом — из кэша (без noCache)
    expect(fresh.calls.filter((c) => c.step !== "judge").every((c) => !c.opts?.noCache)).toBe(true);
  });

  it("ворота на 24 сказках: планы ≥ 22, биографий ≤ 2, сказок ≥ 18 (#652), неверных опор и чисел из жизни — 0, назидательных фраз — в 3 раза меньше", async () => {
    const good = await run1(fakeAi(0, 5).ai);
    const weak = await run1(fakeAi(0, 3).ai);
    const bio = await run1(fakeAi(0, 2).ai);
    const failedPlan = await run1(fakeAi(2, 4).ai);
    const set = (n: { good: number; weak: number; bio: number; failed: number }) => [
      { runs2: [...Array(n.good).fill(good), ...Array(n.weak).fill(weak), ...Array(n.bio).fill(bio), ...Array(n.failed).fill(failedPlan)] as Tale2Run[] },
    ];
    const pass = tale2Gates(set({ good: 16, weak: 4, bio: 2, failed: 2 }))!;
    expect(pass).toMatchObject({ tales: 24, plansPassed: 22, biography: 2, fine: 18, falseSources: 0, lifeFlags: 0, didactic: 0, didacticBefore: TALE2_DIDACTIC_BEFORE, ok: true });
    expect(pass.gates.map((x) => x.target)).toEqual(["≥ 22 из 24 (90 %)", "≤ 2 из 24", "≥ 18 из 24", "0", "0", "≤ 21 — в 3 раза меньше"]);
    expect(tale2Gates(set({ good: 16, weak: 2, bio: 3, failed: 3 }))!.ok).toBe(false); // планов 21, биографий 3
    expect(tale2Gates(set({ good: 17, weak: 5, bio: 2, failed: 0 }))!.gates[2]).toMatchObject({ now: "17 из 24", ok: false });
    // #652: назидательные фразы вне страницы морали — 21 на 24 сказки проходит (63 → в 3 раза меньше), 22 — нет
    const preachy = (n: number) => ({ ...good, didactic: Array.from({ length: n }, (_, i) => ({ page: i + 1, sentence: "Верный друг всегда рядом." })), didacticFirst: n + 1 });
    const lang = (total: number) => tale2Gates([{ runs2: [preachy(total), ...Array(23).fill(good)] as Tale2Run[] }])!;
    expect(lang(21).gates[5]).toMatchObject({ now: "21 (до — 63; в первых текстах, до повтора по замечанию кода, — 22)", ok: true });
    expect(lang(22)).toMatchObject({ didactic: 22, ok: false });
    // число из жизни в тексте — ворота красные
    const numbered = { ...good, flags: { ...good.flags, life: 1 } };
    expect(tale2Gates([{ runs2: [numbered] }])!.gates[4]).toMatchObject({ now: "1", ok: false });
    // оценщик не оценил ни одной — судить сюжет не по чему (⚪), а не «прошли»
    const unjudged = await run1(fakeAi(0, null).ai);
    expect(tale2Gates([{ runs2: [unjudged] }])!.ok).toBeNull();
    // сказки до #614 (без плана) — ворот нет
    expect(tale2Gates([{ runs2: [{ ...good, plan: undefined }] }])).toBeNull();
  });

  it("цена сказки «до / после» — числом: план × вызовов на сказку + текст; из кэша — честно «не посчитана»", async () => {
    const once = await run1(fakeAi(0, 5).ai);
    const twice = await run1(fakeAi(1, 5).ai);
    const personas = [{ key: "saule", available: 0, runs: [], errors: [], runs2: [once, twice], sections: 8 }];
    const cost = [
      { step: "tale_plan", model: "gemini-3.6-flash", calls: 3, inputTokens: 5000, outputTokens: 900, usd: 0.007, seconds: 9 },
      { step: "tale_v2", model: "gemini-3.6-flash", calls: 2, inputTokens: 3500, outputTokens: 1700, usd: 0.009, seconds: 11 },
    ];
    const c = tale2TextCost({ cost, personas })!;
    expect(c.planCalls).toBe(1.5);
    expect(c.total).toBeCloseTo(0.007 * 1.5 + 0.009);
    const summary = { startedAt: "2026-12-03T10:00:00Z", mode: "gemini", label: "после", models: [], models2: ["gemini-3.6-flash"], modelsPlan: ["gemini-3.6-flash"], personas, cost };
    const md = renderTale2Gates(summary).join("\n");
    expect(md).toContain(`до #652 — $${TALE2_TEXT_COST_BEFORE_USD.toFixed(4)} (план + текст после #614), после — $0.0195** (план $0.0070 × 1.50 вызова на сказку + текст $0.0090 × 1.00)`);
    // #652: промпт плана не менялся — планы из кэша, живых вызовов плана нет: цена вызова плана — из прогона #614
    const cached = tale2TextCost({ cost: cost.slice(1), personas })!;
    expect(cached).toMatchObject({ plan: TALE2_PLAN_CALL_USD, planCached: true });
    expect(cached.total).toBeCloseTo(TALE2_PLAN_CALL_USD * 1.5 + 0.009);
    expect(renderTale2Gates({ ...summary, cost: cost.slice(1) }).join("\n")).toContain("(планы из кэша — цена вызова из прогона #614)");
    expect(md).toContain("Цена продажи — 6 900 ₸, не меняется.");
    expect(tale2TextCost({ personas })).toBeNull();
    expect(renderTale2Gates({ ...summary, cost: undefined }).join("\n")).toContain("себестоимость не посчитана");
    // строки расхода плана попадают в «Себестоимость текста»
    expect(taleCost([{ step: "tale_plan", model: "m", status: "ok", input_tokens: 10, output_tokens: 5, latency_ms: 1000 }], () => 0.001)).toHaveLength(1);
  });

  it("текст с настоящим местом → повтор текста по замечанию, как в продукте; в воротах — исправленный текст", async () => {
    const f = fakeAi(0, 5);
    const run = f.ai.run as unknown as (step: string, input: unknown, opts?: RunOptions) => Promise<unknown>;
    let texts = 0;
    const ai = {
      run: async (step: string, input: unknown, opts?: RunOptions) => {
        const out = await run(step, input, opts);
        if (step !== "tale_v2" || texts++ > 0) return out;
        const t = structuredClone(out) as { pages: { text: string }[] };
        t.pages[2]!.text = "Мама Журавлиха напевала корейские песни.";
        return t;
      },
    } as unknown as Pick<AiRouter, "run">;
    const r = await run1(ai);
    const textCalls = f.calls.filter((c) => c.step === "tale_v2");
    expect(textCalls).toHaveLength(2);
    expect((textCalls[1]!.input as { retry?: { notes: string[] } }).retry!.notes[0]).toContain("корейск");
    expect(r.plan!.text).toMatchObject({ retried: true, left: [] });
    expect(r.flags.real).toBe(0);
    expect(r.pages[2]).not.toContain("корейск");
    expect(tale2Gates([{ runs2: [r] }])).toMatchObject({ textRetried: 1, textLeft: 0, lifeFlags: 0 });
    expect(tale2TextCost({ cost: [{ step: "tale_plan", model: "m", calls: 1, inputTokens: 1, outputTokens: 1, usd: 0.01, seconds: 1 }, { step: "tale_v2", model: "m", calls: 2, inputTokens: 1, outputTokens: 1, usd: 0.01, seconds: 1 }], personas: [{ key: "saule", available: 0, runs: [], errors: [], runs2: [r] }] })).toMatchObject({ textCalls: 2, total: 0.03 });
  });

  it("настоящие места и народы в тексте сказки — флажок «настоящее», дата без года — «годы»: оба идут в ворота", () => {
    const issues = realWorldIssues(["Мама Синица напевает ласковые корейские песни.", "К 9 мая стая долетела до реки.", "Журавлёнок летит над широкой степью."]);
    expect(issues.map((i) => i.issue)).toEqual(["стр. 1: настоящее место или народ — «корейск»", "стр. 2: дата «9 мая» — в сказке дат нет"]);
    expect(issues.map((i) => tale2FlagKind(i.issue))).toEqual(["real", "years"]);
  });

  it("трудные темы: в плане (продукт) и в тексте (eval) — одни и те же основы", () => {
    expect(TALE_HARD.source).toBe(SCARY.source);
    expect(TALE_HARD.flags).toBe(SCARY.flags);
  });
});

describe("#652: назидательные фразы «до» — по текстам baseline", () => {
  it("eval/baseline/tales-plan-614.md: 24 сказки, счёт вне страницы морали = TALE2_DIDACTIC_BEFORE", () => {
    const md = readFileSync("eval/baseline/tales-plan-614.md", "utf8");
    const before = reportDidactic(md);
    expect(before.tales).toBe(24);
    expect(before.total).toBe(TALE2_DIDACTIC_BEFORE);
    // у 18 сказок из 24 — две фразы и больше (порог повтора текста)
    expect(before.perTale.filter((n) => n >= 2)).toHaveLength(18);
  });

  it("eval/baseline/tales-polish-652.md — «после»: 2 фразы на 24 сказки (в 31 раз меньше), ни у одной сказки нет двух", () => {
    const after = reportDidactic(readFileSync("eval/baseline/tales-polish-652.md", "utf8"));
    expect(after.tales).toBe(24);
    expect(after.total).toBe(2);
    expect(Math.max(...after.perTale)).toBe(1);
    expect(after.total * 3).toBeLessThanOrEqual(TALE2_DIDACTIC_BEFORE);
  });
});
