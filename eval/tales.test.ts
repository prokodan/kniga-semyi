// #466: eval порога и объёма сказок — метрики без ИИ и прогон в mock (бесплатно).
import { describe, expect, it } from "vitest";
import { createRouter } from "@/lib/ai/router";
import { loadPersona } from "./sim/persona";
import { EvalStore } from "./store";
import taleV2 from "@/fixtures/ai/tale_v2.json";
import { checkTale2, heroStem } from "./prompt-checks";
import { renderTaleCost, taleCost } from "./tales";
import { coverage, firstSections, flagKind, patronymicLeaks, proposeThreshold, renderTaleReport, repeatPairs, runTale2Volumes, runTaleVolumes, tale2FlagKind, type Tale2Run } from "./tales";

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
      flags: { pages: 0, length: 0, scary: 0, real: 0, cast: 0, years: 0, finale: 0, moral: 0, pictures: 0, anchor: 0, plot: 0, other: 0 },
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
});
