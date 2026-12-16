// #425: eval сборщика — метрики без ИИ и прогон в mock (ключи не тратим).
import { describe, expect, it } from "vitest";
import { resolveBank } from "@/content/packs";
import { promptPath, promptVariant } from "@/lib/ai/prompts";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import { inputSchemas, outputSchemas, type AiInput, type AiOutput, type AiStep } from "@/lib/ai/types";
import { existsSync } from "node:fs";
import { namedOnly } from "@/lib/book/assemble/metrics";
import { chaptersBefore, fold, namesMetric, renderAssemblerReport, runAssembler, voiceMetric, type AsmStory } from "./assembler";
import { loadPersona, parsePersona } from "./sim/persona";

function mockAi() {
  const router = createRouter({ store: new MemoryStore(), mode: () => "mock" });
  const calls: AiStep[] = [];
  return {
    calls,
    async run<S extends AiStep>(step: S, input: AiInput<S>): Promise<AiOutput<S>> {
      calls.push(step);
      return router.run(step, input);
    },
  };
}

const TEST_PERSONAS = ["saule", "lyudmila", "nikolai", "oksana"] as const;

describe("тестовые личности из «Тестовых личностей» (#419 → #425)", () => {
  it("сценарий покрывает весь банк v1 своих пакетов — по ответу на каждый вопрос, id совпадают", () => {
    for (const key of TEST_PERSONAS) {
      const p = loadPersona(key);
      const bank = resolveBank(p.packs!, "ru").map((q) => q.id);
      expect(p.script.map((s) => s.questionId).sort(), key).toEqual([...bank].sort());
      for (const s of p.script) expect(s.answer.length, `${key} ${s.questionId}`).toBeGreaterThan(10);
    }
  });

  it("пол, пакеты, книга, люди и факты-якоря на месте; служебные разделы не уходят персонажу", () => {
    const want = { saule: ["f", "general,kz"], lyudmila: ["f", "general,koryo"], nikolai: ["m", "general"], oksana: ["f", "general,kz,ua"] } as const;
    for (const key of TEST_PERSONAS) {
      const p = loadPersona(key);
      expect(p.gender, key).toBe(want[key][0]);
      expect(p.packs!.join(","), key).toBe(want[key][1]);
      expect(p.people.length, key).toBeGreaterThan(10);
      expect(p.keyFacts.length, key).toBeGreaterThanOrEqual(8);
      expect(p.markdown, key).not.toMatch(/## Люди|Ключевые факты/);
    }
  });

  it("трудные темы: у ответа есть вариант отказа (Сәуле — ашаршылық и Желтоқсан, Людмила — 1937)", () => {
    const refusals = (k: string) => loadPersona(k).script.filter((s) => s.refusal).map((s) => s.questionId);
    expect(refusals("saule")).toEqual(["hardship-kz-01", "hardship-kz-02"]);
    expect(refusals("lyudmila")).toEqual(["hardship-03"]);
    expect(refusals("oksana")).toEqual(["hardship-kz-01", "hardship-ua-01", "hardship-kz-02"]); // Л2d: + Голодомор слоя ua
  });

  it("разбор: «### id · вопрос», «Ответ:», уточнения «→», «Отказ:», люди через «|»", () => {
    const p = parsePersona(
      "x",
      "# Икс (x)\n- Пол: `m`\n\n## Ответы по вопросам (сценарий)\n### roots-01 · Где?\nОтвет: В Уштобе.\n- «Когда?» → «В «сороковом».»\nОтказ: Не буду.\n\n" +
        "## Люди (eval сборщика)\n- Ахмет | көке\n\n## Ключевые факты\n- 1940 — родился\n",
    );
    expect(p.gender).toBe("m");
    expect(p.script).toEqual([{ questionId: "roots-01", question: "Где?", answer: "В Уштобе.", followups: [{ q: "Когда?", a: "В «сороковом»." }], refusal: "Не буду." }]);
    expect(p.people).toEqual([["Ахмет", "көке"]]);
  });
});

describe("«Перечень имён» (§3.8: ≤ 2 новых людей в абзаце, цель — 0 абзацев с ≥ 3)", () => {
  const people = [["Ахмет", "көке"], ["Күләш", "апа"], ["Бибігүл", "әже"], ["Ербол"], ["Гүлнар"]];

  it("#501: роли без имён не считаются — «көке, апа и әже Бибігүл» называют одного; три названных по имени — флажок; уже названные — не новые", () => {
    const m = namesMetric(["Көке мой шофёром работал, апа в колхозе. И әже Бибігүл с нами жила.", "Потом Ербол родился, и Гүлнар, а көке Ахмет радовался.", "Ербол и көке пели, Күләш слушала."], people);
    expect(m.paragraphs).toBe(3);
    expect(m.flagged).toBe(1);
    expect(m.maxNew).toBe(3);
    expect(m.examples[0]!.people).toEqual(["Ахмет", "Ербол", "Гүлнар"]);
    // человек без имени в списке (kim: «хальмони | бабушка») выпадает; «жили: омани, аппади, хальмони и я» — не перечень
    expect(namedOnly([["Ким Пётр Санхович", "аппади", "отец"], ["хальмони", "бабушка"], ["Иван", "дед Иван"]])).toEqual([["Ким Пётр Санхович"], ["Иван"]]);
    expect(namesMetric(["Жили мы: омани, аппади, хальмони и я."], [["Ким Пётр Санхович", "аппади"], ["Ли Анна", "омани"], ["хальмони", "бабушка"]]).maxNew).toBe(0);
  });

  it("падежи и казахские буквы: «Ерболом», «Кулаш» ≈ «Күләш»; «Иванович» — не «Иван»", () => {
    expect(fold("Күләш")).toBe("кулаш");
    expect(namesMetric(["Мы с Ерболом и Кулаш-апой ходили к Гүлнар."], people).maxNew).toBe(3);
    expect(namesMetric(["Пётр Иванович пришёл с фронта."], [["Иван"]]).maxNew).toBe(0);
  });
});

describe("«Голос» — доля почти дословных предложений", () => {
  const answers = ["Апам строгая была, но тёплая. В пять утра уже на ферму, дояркой работала, а вечером бауырсақ жарила на всю улицу."];

  it("дословная фраза — да; пересказ журналиста — нет; короткие не считаются", () => {
    const v = voiceMetric("Апам строгая была, но тёплая. Её мать отличалась строгостью и душевной теплотой характера. Да.", answers);
    expect(v.sentences).toBe(2);
    expect(v.verbatim).toBe(1);
    expect(v.share).toBe(0.5);
  });

  it("длина — слов главы к словам ответов", () => {
    expect(voiceMetric(answers[0]!, answers).lengthRatio).toBeCloseTo(1, 5);
  });
});

describe("главы «до» и прогон в mock", () => {
  it("глава = раздел: истории карточками подряд, порядок — как спрашивали", () => {
    const st = (id: string, block: AsmStory["block"], text: string): AsmStory => ({ id, questionId: id, block, question: "", answer: "", followups: [], title: id, text_ru: text });
    const ch = chaptersBefore([st("roots-02", "roots", "Мама."), st("love-01", "love", "Муж."), st("roots-01", "roots", "Родилась.")]);
    expect(ch.map((c) => c.title)).toEqual(["Корни", "Любовь и семья"]);
    expect(ch[0]!.text).toBe("## roots-02\n\nМама.\n\n## roots-01\n\nРодилась.");
    expect(ch[0]!.paragraphs).toEqual(["Мама.", "Родилась."]);
  });

  it("тестовая личность: истории из таблицы (без persona_reply), edit на историю, один judge на главу", async () => {
    const ai = mockAi();
    const r = await runAssembler({ persona: loadPersona("saule"), ai, blocks: ["roots", "love"] });
    expect(r.source).toBe("script");
    expect(ai.calls).not.toContain("persona_reply");
    expect(r.chapters.map((c) => c.block)).toEqual(["roots", "love"]);
    expect(ai.calls.filter((s) => s === "judge")).toHaveLength(2);
    expect(r.coherence).toBe(3);
    expect(r.chapters[0]!.followups).toBeGreaterThan(0);
    expect(r.aiCalls).toBe(ai.calls.length);
    expect(renderAssemblerReport({ startedAt: "2026-12-01T00:00:00Z", mode: "mock", label: "до", runs: [r] })).toMatch(/mock, оценка не показательна/);
  });

  it("оценщик — отдельный роутер (другая модель), его вызовы считаются отдельно", async () => {
    const ai = mockAi();
    const judge = mockAi();
    await runAssembler({ persona: loadPersona("nikolai"), ai, judgeAi: judge, blocks: ["roots"] });
    expect(ai.calls).not.toContain("judge");
    expect(judge.calls).toEqual(["judge"]);
  });

  it("персонаж без сценария — симулятор на первых N вопросах", async () => {
    const ai = mockAi();
    const r = await runAssembler({ persona: loadPersona("kim"), ai, questions: 2 });
    expect(r.source).toBe("simulation");
    expect(ai.calls).toContain("persona_reply");
    expect(r.chapters.length).toBeGreaterThan(0);
  });
});

describe("шаг judge: вариант «связность» (#425)", () => {
  it("вход с coherence валиден без chapters; промпт — eval/judge.coherence.md; выход — пять осей", () => {
    const input = inputSchemas.judge.parse({
      storytellerName: "",
      manner: "",
      chapters: [],
      coherence: { chapters: [{ id: "roots", title: "Корни", text: "Текст.", stories: [{ id: "s1", question: "Где?", answer: "Там." }] }] },
    });
    expect(promptVariant("judge", input)).toBe("coherence");
    expect(promptPath("judge", process.cwd(), "coherence")).toMatch(/eval\/judge\.coherence\.md$/);
    expect(existsSync(promptPath("judge", process.cwd(), "coherence"))).toBe(true);
    expect(() => inputSchemas.judge.parse({ storytellerName: "", manner: "", chapters: [] })).toThrow();
    const out = outputSchemas.judge.parse({ scores: [], coherence: [{ id: "roots", seams: "2", flow: 3, order: 1, consistency: 4, repeats: 5 }] });
    expect(out.coherence![0]).toMatchObject({ seams: 2, order: 1, comment: "" });
    // старый вход судьи голоса — без изменений (кэш прежний)
    expect(promptVariant("judge", { chapters: [{ id: "x" }] })).toBeUndefined();
  });
});
