// #677, раздел E: «рассказчик-говорун» — персонаж с монологами и золотом, прогон в mock (без ключей), метрики и ворота.
// Поля M1 / M2 (touched, fragments, excursions) до их слияния дают «нет данных», а не ошибку; на собранном руками
// прогоне с этими полями ворота считаются.
import { describe, expect, it } from "vitest";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import type { AiRouter } from "@/lib/ai/router";
import type { SessionState } from "@/lib/interview/policy";
import { primaryItem } from "@/lib/interview/spine";
import type { Story } from "@/lib/types";
import { isMultiTopic, loadPersona, parseGold, replyBehavior, resolveBehavior } from "./persona";
import type { SimStep, Turn } from "./run";
import { NO_DATA, TALKERS_MARKER, baselineQuestionsOf, parseTalkerSummary, readFragments, readTouched, renderTalkersComment, renderTalkersReport, runTalker, summarizeTalkers, talkerMetrics, talkersBank, type TalkerMetric } from "./talkers";

const PACKS = ["general", "koryo"];
const talker = loadPersona("kim-talker");
const kim = loadPersona("kim");
const byKey = (ms: TalkerMetric[]) => Object.fromEntries(ms.map((m) => [m.key, m])) as Record<TalkerMetric["key"], TalkerMetric>;

describe("#677 персонаж kim-talker", () => {
  it("биография — как у kim; пять монологов дословно и золото из #677 E", () => {
    expect(talker.name).toBe("Ким Николай Петрович");
    expect(talker.birthYear).toBe(1940);
    expect(talker.keyFacts).toEqual(kim.keyFacts);
    expect(talker.people).toEqual(kim.people);
    const bio = (md: string) => md.slice(md.indexOf("## Манера речи"));
    expect(bio(talker.markdown)).toBe(bio(kim.markdown));
    expect(talker.monologues.map((m) => m.questionId)).toEqual(["roots-01", "childhood-01", "youth-01", "work-05", "traditions-01"]);
    expect(talker.monologues[0]!.answer).toMatch(/^Ну, значит, родился я в Уштобе, в сороковом\..*Нас четверо: Валя старшая, я, Коля, Люба\.$/);
    expect(talker.monologues[2]!.answer).toContain("Отец сказал: «Рис — наш хлеб», — и я в сельхозинститут в Алма-Ату, в пятьдесят восьмом.");
    expect(talker.monologues[4]!.answer).toContain("Галя ушла в пятнадцатом… не хочу об этом.");
    expect(talker.gold).toHaveLength(26);
    expect(talker.gold.filter((g) => g.trigger === "work-05").map((g) => `${g.item} ${g.level}`)).toEqual(["W2 full", "H7 full", "T1 partial"]);
    expect(talker.gold.find((g) => g.level === "refused")).toMatchObject({ trigger: "traditions-01", item: "H6" });
    // первый пункт строки золота — пункт самого вопроса-триггера
    for (const m of talker.monologues) expect(primaryItem(m.questionId, PACKS)?.id, m.questionId).toBe(talker.gold.find((g) => g.trigger === m.questionId)!.item);
  });

  it("ИИ-персонаж не видит ни монологов, ни золота, ни эталона; у остальных персонажей markdown прежний", () => {
    expect(talker.markdown).not.toMatch(/Сценарные монологи|Золото разметки|Ключевые факты|Люди \(eval/);
    expect(kim.monologues).toEqual([]);
    expect(kim.gold).toEqual([]);
    expect(kim.markdown).toMatch(/## Не хочет говорить/);
  });

  it("профиль multi-topic — для симулятора; в persona_reply уходит long", () => {
    expect(talker.defaultBehaviors).toEqual(["multi-topic"]);
    expect(resolveBehavior(talker)).toBe("multi-topic");
    expect(isMultiTopic("multi-topic")).toBe(true);
    expect(replyBehavior("multi-topic")).toBe("long");
    expect(replyBehavior("multi-topic, long, koryo-mar")).toBe("long, koryo-mar");
    expect(replyBehavior("koryo-mar, confuses-dates")).toBe("koryo-mar, confuses-dates");
    expect(replyBehavior(undefined)).toBeUndefined();
  });

  it("parseGold: уровни и пометки в скобках", () => {
    expect(parseGold("- a-01: R1 full, R3 partial (имени нет), H6 refused (без уточнений и углублений)\nтекст\n")).toEqual([
      { trigger: "a-01", item: "R1", level: "full" },
      { trigger: "a-01", item: "R3", level: "partial", note: "имени нет" },
      { trigger: "a-01", item: "H6", level: "refused", note: "без уточнений и углублений" },
    ]);
  });

  it("банк прогона: триггеры, вопросы всех пунктов золота и все обязательные пункты", () => {
    const bank = talkersBank(talker);
    const items = new Set(bank.all().map((q) => primaryItem(q.id, PACKS)?.id));
    for (const m of talker.monologues) expect(bank.get(m.questionId), m.questionId).toBeDefined();
    for (const g of talker.gold) expect(items.has(g.item), g.item).toBe(true);
    expect(bank.all().map((q) => q.id)).toEqual(expect.arrayContaining(["roots-04", "love-06", "hardship-05", "traditions-04", "legacy-06"]));
    expect(bank.all()).toHaveLength(30);
  });
});

describe("#677 прогон «говоруна» в mock", () => {
  it("монологи звучат дословно и без ИИ; метрики M1 / M2 — «нет данных», отчёт собирается", async () => {
    const inner = createRouter({ store: new MemoryStore(), mode: () => "mock" });
    const replies: { behavior?: string; persona: string }[] = [];
    const ai = {
      run: ((step, input, opts) => {
        if (step === "persona_reply") replies.push(input as { behavior?: string; persona: string });
        return inner.run(step, input, opts);
      }) as AiRouter["run"],
    };
    const r = await runTalker({ persona: talker, ai, mode: "mock" });
    expect(r.sim.stoppedBy).toBeNull();
    const said = r.sim.turns.filter((t) => t.role === "persona");
    const scripted = said.filter((t) => t.scripted);
    expect(scripted.map((t) => t.questionId)).toEqual(talker.monologues.map((m) => m.questionId));
    expect(scripted.map((t) => t.text)).toEqual(talker.monologues.map((m) => m.answer));
    // на монолог ИИ-персонаж не вызывается; на остальные — профиль long и markdown без служебных разделов
    expect(replies).toHaveLength(said.length - scripted.length);
    expect(new Set(replies.map((x) => x.behavior))).toEqual(new Set(["long"]));
    expect(replies[0]!.persona).toBe(talker.markdown);
    // главы не собираются: весь лимит — на разговор
    expect(r.sim.chapters).toEqual([]);
    expect(r.sim.aiCalls.byStep.edit).toBeUndefined();
    expect(r.steps).toHaveLength(said.length);

    const m = byKey(r.metrics);
    expect(r.metrics.map((x) => x.key)).toEqual(["reask", "markup", "deepen", "excursion", "return", "fragments", "sentences", "refused", "otk", "questions"]);
    for (const k of ["markup", "excursion", "return", "fragments", "sentences", "otk"] as const) expect(m[k], k).toMatchObject({ status: "na", value: NO_DATA });
    // код без multi_topic переспрашивает рассказанное: R2 (братья и сёстры) и R4 (папа) после монолога roots-01
    expect(m.reask.status).toBe("fail");
    expect(m.reask.details.join("\n")).toMatch(/roots-06 \(R2, рассказано в ответе на roots-01\)/);
    expect(m.reask.details.join("\n")).toMatch(/roots-03 \(R4, рассказано в ответе на roots-01\)/);
    expect(m.questions).toMatchObject({ status: "info", num: r.asks.length + r.asks.reduce((n, a) => n + a.followups.length, 0) });

    const o = { label: "тест", mode: "mock", multiTopic: "в коде нет (до M1)" };
    const comment = renderTalkersComment([r], o);
    expect(comment.startsWith(TALKERS_MARKER)).toBe(true);
    expect(comment).toContain("| Полнота разметки против золота | ≥ 85 % | нет данных | ⚪ |");
    expect(comment).toContain("mock, числа не показательны");
    expect(comment.length).toBeLessThan(60_000);
    const report = renderTalkersReport([r], o);
    for (const h of ["### Триггеры и золото", "### Вопросы по порядку", "### Диалог", "(монолог):** Ну, значит, родился я в Уштобе"]) expect(report).toContain(h);

    // «до / после»: итог прогона читается обратно, число вопросов — в ворота следующего прогона
    const summary = parseTalkerSummary(JSON.parse(JSON.stringify(summarizeTalkers([r], { label: "до (main)", mode: "mock" }))));
    expect(baselineQuestionsOf(summary, "kim-talker")).toBe(m.questions.num);
    expect(renderTalkersComment([r], { ...o, before: summary })).toContain("| Метрика | Ворота | до (main) | Сейчас | |");
    expect(parseTalkerSummary({ version: 2 })).toBeNull();
    const again = await runTalker({ persona: talker, ai, mode: "mock", baselineQuestions: m.questions.num! + 1 });
    expect(byKey(again.metrics).questions.status).toBe("ok");
  });

  it("не «говорун» — понятная ошибка", async () => {
    await expect(runTalker({ persona: kim, ai: createRouter({ store: new MemoryStore(), mode: () => "mock" }) })).rejects.toThrow(/не «говорун»/);
  });
});

describe("#677 метрики на прогоне с полями M1 / M2 (контракт раздела A)", () => {
  // Собранный руками прогон: монолог roots-01 → экскурсия → возврат в «Корни» → углубление R3 → H4 задан заново.
  const persona = {
    packs: PACKS,
    monologues: [{ questionId: "roots-01", question: "", answer: "монолог", followups: [] }],
    gold: parseGold("- roots-01: R1 full, R2 full, R3 partial, H4 partial, H6 refused"),
  };
  const bank = talkersBank(persona);
  const q = (id: string) => ({ id, block: bank.get(id)!.block, blockTitle: { ru: "", ko: "" }, ru: bank.get(id)!.ru, ko: "" });
  const turns: Turn[] = [
    { role: "agent", text: "Где вы родились?", questionId: "roots-01" },
    { role: "persona", text: "монолог", questionId: "roots-01", scripted: true },
    { role: "followup", text: "Вы упомянули маму — как её звали?", questionId: "roots-01" },
    { role: "persona", text: "Ли Анна.", questionId: "roots-01" },
    { role: "agent", text: "Спасибо! Продолжим разговор о корнях вашей семьи. Вы рассказывали: «мама шила на всю улицу». Какой она была?", questionId: "roots-02" },
    { role: "persona", text: "Тихая.", questionId: "roots-02" },
    { role: "agent", text: "Как ваша семья оказалась в Казахстане?", questionId: "hardship-03" },
    { role: "persona", text: "Привезли.", questionId: "hardship-03" },
  ];
  const progress = { blocksDone: 0, blocksTotal: 8, questionsDone: 0, questionsTotal: 30, doneBlocks: [], block: null, followups: { asked: 0, max: 3 } };
  const state = (total: number, extra: Record<string, unknown> = {}) => ({ answered_question_ids: ["roots-01"], excursions: { perBlock: { roots: total }, total }, ...extra }) as unknown as SessionState;
  const steps = (o: { nested?: boolean; away?: boolean } = {}): SimStep[] => [
    { questionId: "roots-01", block: "roots", asked: "", followup: false, answer: "монолог", scripted: true, result: { type: "followup", questionId: "roots-01", text: "Вы упомянули маму — как её звали?", followupsLeft: 2, storyId: "s1", progress }, state: state(1) },
    {
      questionId: "roots-01",
      block: "roots",
      asked: "",
      followup: true,
      answer: "Ли Анна.",
      scripted: false,
      result: { type: "nextQuestion", question: q(o.away ? "hardship-03" : "roots-02"), bridge: "", pause: false, storyId: "s1", progress },
      state: state(o.nested ? 2 : 1),
    },
    { questionId: "roots-02", block: "roots", asked: "", followup: false, answer: "Тихая.", scripted: false, result: { type: "nextQuestion", question: q("hardship-03"), bridge: "", pause: false, storyId: "s2", progress }, state: state(o.nested ? 2 : 1) },
    { questionId: "hardship-03", block: "hardship", asked: "", followup: false, answer: "Привезли.", scripted: false, result: { type: "finished", message: "", storyId: "s3", progress }, state: state(o.nested ? 2 : 1) },
  ];
  const story = (id: string, questionId: string, extra: Record<string, unknown>) => ({ id, question_id: questionId, block: bank.get(questionId)!.block, parent_story_id: null, ...extra }) as unknown as Story;
  const touched = [
    { item: "R2", level: "full", missing: [], cue: "нас четверо", quote: { start: "Нас четверо", end: "Коля, Люба" } },
    { item: "R3", questionId: "roots-02", level: "partial", missing: ["имя"], cue: "мама шила на всю улицу" },
    { item: "H4", level: "partial", missing: ["как устроились"], cue: "привезли в товарняке" },
    { item: "??", level: "maybe" },
  ];
  const questions = [
    { id: "roots-01", block: "roots" as const, text: "", followups: 1, outcome: "answered" as const },
    { id: "roots-02", block: "roots" as const, text: "", followups: 0, outcome: "answered" as const },
    { id: "hardship-03", block: "hardship" as const, text: "", followups: 0, outcome: "answered" as const },
  ];
  const run = (stories: Story[], st: SimStep[] = steps(), finalState = state(1)) => byKey(talkerMetrics({ persona, sim: { turns, questions, stoppedBy: null, raw: { state: finalState, stories } }, steps: st, bank }));

  it("ворота считаются: разметка, углубление, экскурсия, возврат, куски, отклонённая тема", () => {
    const m = run([story("s1", "roots-01", { touched, fragments: [{ item: "H4", text: "привезли в товарняке" }] }), story("s2", "roots-02", { touched: null })]);
    expect(m.reask).toMatchObject({ status: "ok", num: 0 });
    expect(m.markup).toMatchObject({ status: "ok", value: "100 % (4 из 4)" });
    // R3 спрошен через «Вы рассказывали…», H4 — заново
    expect(m.deepen).toMatchObject({ status: "fail", value: "50 % (1 из 2)" });
    expect(m.deepen.details.join("\n")).toMatch(/H4 → hardship-03 задан заново/);
    expect(m.excursion).toMatchObject({ status: "ok", value: "всего 1 · на ответ не больше 1 · вложенных 0" });
    expect(m.return).toMatchObject({ status: "ok", value: "100 % (1 из 1)" });
    expect(m.fragments).toMatchObject({ status: "ok", value: "100 % (1 из 1)" });
    expect(m.refused).toMatchObject({ status: "ok", num: 0 });
    expect(m.sentences.status).toBe("na");
  });

  it("красное: пункт размечен не тем уровнем, вложенная экскурсия, нет возврата, кусок не туда, углубление по отклонённой теме", () => {
    const wrong = touched.map((t) => (t.item === "R2" ? { ...t, level: "partial" } : t)).filter((t) => t.item !== "H4");
    const m = run([story("s1", "roots-01", { touched: wrong, fragments: [{ block: "love" }] })], steps({ nested: true, away: true }), state(2, { deepen: { "hardship-04": { cue: "Галя ушла", missing: [], storyId: "s1" } } }));
    expect(m.markup).toMatchObject({ status: "fail", value: "50 % (2 из 4)" });
    expect(m.markup.details.join("\n")).toMatch(/R2 full — размечен как partial[\s\S]*H4 partial — не размечен/);
    expect(m.excursion.status).toBe("fail");
    expect(m.excursion.details.join("\n")).toMatch(/вложенная экскурсия/);
    expect(m.return).toMatchObject({ status: "fail", value: "0 % (0 из 1)" });
    expect(m.fragments).toMatchObject({ status: "fail", value: "0 % (0 из 2)" });
    expect(m.fragments.details).toEqual(["не перенесён: roots-01 → hardship", "лишний перенос: roots-01 → love"]);
    expect(m.refused).toMatchObject({ status: "fail", num: 1 });
  });

  it("полей нет (код до M1 и M2) — «нет данных»; кривые поля не роняют прогон", () => {
    const m = run([story("s1", "roots-01", {})], steps().map((s) => ({ ...s, state: { answered_question_ids: ["roots-01"] } as SessionState })), {} as SessionState);
    for (const k of ["markup", "excursion", "return", "fragments"] as const) expect(m[k], k).toMatchObject({ status: "na", value: NO_DATA });
    expect(readTouched(story("s", "roots-01", {}))).toBeNull();
    expect(readTouched(story("s", "roots-01", { touched: "оно" }))).toEqual([]);
    expect(readTouched(story("s", "roots-01", { touched }))).toHaveLength(3);
    expect(readFragments(story("s", "roots-01", {}), PACKS)).toBeNull();
    expect(readFragments(story("s", "roots-01", { fragments: null }), PACKS)).toEqual([]);
    expect(readFragments(story("s", "roots-01", { fragments: [{ что: "то" }] }), PACKS)).toBeNull();
    expect(readFragments(story("s", "roots-01", { fragments: [{ item: "H4" }, { block: "love", item: "L1" }] }), PACKS)).toEqual([{ block: "hardship", item: "H4" }, { block: "love", item: "L1" }]);
    expect(run([story("s1", "roots-01", { fragments: { a: 1 } })]).fragments.details[0]).toMatch(/формат .* не распознан/);
  });
});
