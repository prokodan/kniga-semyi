// #466: eval порога и объёма сказок — метрики без ИИ и прогон в mock (бесплатно).
import { describe, expect, it } from "vitest";
import { createRouter } from "@/lib/ai/router";
import { loadPersona } from "./sim/persona";
import { EvalStore } from "./store";
import taleV2 from "@/fixtures/ai/tale_v2.json";
import { checkTale2, heroStem } from "./prompt-checks";
import { renderTaleCost, taleCost } from "./tales";
import {
  byTale2Volume,
  coverage,
  firstSections,
  flagKind,
  judgeTale,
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
    expect(md).toContain("«Сказка 2.0» (prompts/tale_v2.md, 10 страниц) — порог в разделах и историях");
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
    expect(md).toMatch(/\| saule \| 3 \| 3 \| 10 \|.*\| 🟢 5 \| 0 \/ 3 \|/);
    expect(md).toMatch(/\| nikolai \| 3 \| 3 \| 10 \|.*\| 🔴 1 \| 3 \/ \d \|/);
    expect(md).toContain("🧑‍⚖️ сюжет 5 из 5 — цель героя: «довести стаю до озера». одна цель");
  });
});
