// #677, раздел E: «рассказчик-говорун» — персонаж с монологами и золотом, прогон в mock (без ключей), метрики и ворота.
// Без флага multi_topic метрики разметки, экскурсий и кусков — «нет данных», а не ошибка; на собранном руками прогоне
// с разметкой (рассказы — из фикстуры сборщика M2) ворота считаются.
import { describe, expect, it } from "vitest";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import type { AiRouter } from "@/lib/ai/router";
import type { SessionState } from "@/lib/interview/policy";
import { primaryItem } from "@/lib/interview/spine";
import { KIM_HARDSHIP, KIM_LOVE, KIM_ROOTS } from "@/lib/book/assemble/multi-topic.fixture";
import type { Story } from "@/lib/types";
import { isMultiTopic, loadPersona, parseGold, replyBehavior, resolveBehavior } from "./persona";
import type { Chapter, SimStep, Turn } from "./run";
import { NO_DATA, TALKERS_MARKER, baselineQuestionsOf, parseTalkerSummary, readTouched, refusalZone, renderTalkersComment, renderTalkersReport, runTalker, summarizeTalkers, talkerMetrics, talkersBank, tellerStories, type TalkerMetric } from "./talkers";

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
    const bio = (md: string) => md.slice(md.indexOf("## Биография по блокам"));
    expect(bio(talker.markdown)).toBe(bio(kim.markdown));
    // манера речи — та же + «вперёд не забегает»: иначе ИИ-персонаж расскажет тему триггера раньше, и монолог не прозвучит
    const manner = (md: string) => md.slice(md.indexOf("## Манера речи"), md.indexOf("## Биография по блокам")).trim();
    expect(manner(talker.markdown).startsWith(manner(kim.markdown))).toBe(true);
    expect(manner(talker.markdown)).toContain("вперёд не забегает");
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
  const mockAi = () => {
    const inner = createRouter({ store: new MemoryStore(), mode: () => "mock" });
    const replies: { behavior?: string; persona: string }[] = [];
    const ai = {
      run: ((step, input, opts) => {
        if (step === "persona_reply") replies.push(input as { behavior?: string; persona: string });
        return inner.run(step, input, opts);
      }) as AiRouter["run"],
    };
    return { ai, replies };
  };

  it("без multi_topic (замер «до»): монологи дословно и без ИИ; разметка, экскурсии, куски — «нет данных»", async () => {
    const { ai, replies } = mockAi();
    const r = await runTalker({ persona: talker, ai, mode: "mock", multiTopic: false });
    expect(r.sim.stoppedBy).toBeNull();
    const said = r.sim.turns.filter((t) => t.role === "persona");
    const scripted = said.filter((t) => t.scripted);
    expect(scripted.map((t) => t.questionId)).toEqual(talker.monologues.map((m) => m.questionId));
    expect(scripted.map((t) => t.text)).toEqual(talker.monologues.map((m) => m.answer));
    // на монолог ИИ-персонаж не вызывается; на остальные — профиль long и markdown без служебных разделов
    expect(replies).toHaveLength(said.length - scripted.length);
    expect(new Set(replies.map((x) => x.behavior))).toEqual(new Set(["long"]));
    expect(replies[0]!.persona).toBe(talker.markdown);
    // разметки нет — редактор не зовётся: весь лимит — на разговор
    expect(r.sim.chapters).toEqual([]);
    expect(r.sim.aiCalls.byStep.edit).toBeUndefined();
    expect(r.sim.aiCalls.byStep.translate).toBeUndefined();
    expect(r.steps).toHaveLength(said.length);

    const m = byKey(r.metrics);
    expect(r.metrics.map((x) => x.key)).toEqual(["reask", "markup", "deepen", "excursion", "return", "fragments", "sentences", "refused", "otk", "questions"]);
    for (const k of ["markup", "excursion", "return", "fragments", "sentences", "otk"] as const) expect(m[k], k).toMatchObject({ status: "na", value: NO_DATA });
    // код без multi_topic переспрашивает рассказанное: R8 (история старших) после монолога roots-01, C5 (помощь по дому) после childhood-01
    expect(m.reask.status).toBe("fail");
    expect(m.reask.details.join("\n")).toMatch(/roots-05 \(R8, рассказано в ответе на roots-01\)/);
    expect(m.reask.details.join("\n")).toMatch(/childhood-03 \(C5, рассказано в ответе на childhood-01\)/);
    // золото по правилу «full = весь минимум пункта» (#718, #732): вопросы пунктов partial — не переспрос, а несделанное углубление
    expect(m.reask.details.join("\n")).not.toMatch(/roots-03|childhood-04|roots-06|childhood-05|legacy-05/);
    const level = (item: string, trigger: string) => talker.gold.find((g) => g.item === item && g.trigger === trigger)?.level;
    for (const [item, trigger] of [["R2", "roots-01"], ["R4", "roots-01"], ["C2", "childhood-01"], ["C3", "childhood-01"], ["G6", "traditions-01"]] as const) expect(level(item, trigger), item).toBe("partial");
    for (const [item, trigger] of [["R8", "roots-01"], ["H4", "roots-01"], ["C5", "childhood-01"], ["L1", "youth-01"], ["H7", "work-05"]] as const) expect(level(item, trigger), item).toBe("full");
    expect(m.questions).toMatchObject({ status: "info", num: r.asks.length + r.asks.reduce((n, a) => n + a.followups.length, 0) });

    const o = { label: "тест", mode: "mock" };
    const comment = renderTalkersComment([r], o);
    expect(comment.startsWith(TALKERS_MARKER)).toBe(true);
    expect(comment).toContain("`multi_topic`: **выключен**");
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
    const again = await runTalker({ persona: talker, ai, mode: "mock", multiTopic: false, baselineQuestions: m.questions.num! + 1 });
    expect(byKey(again.metrics).questions.status).toBe("ok");
  });

  it("с multi_topic (по умолчанию): интервью идёт с флагом; пустая разметка заглушки — проценты, а не «нет данных»", async () => {
    const { ai } = mockAi();
    const r = await runTalker({ persona: talker, ai, mode: "mock" });
    expect(r.multiTopic).toBe(true);
    expect(r.sim.stoppedBy).toBeNull();
    expect(r.sim.raw?.state.spine).toBeDefined(); // интервью по костяку
    expect(r.sim.turns.filter((t) => t.scripted)).toHaveLength(5);
    const m = byKey(r.metrics);
    // заглушка ничего вне вопроса не размечает: засчитаны только пункты самих триггеров, кусков нет
    expect(m.markup).toMatchObject({ status: "fail", value: "20 % (5 из 25)" });
    expect(m.fragments).toMatchObject({ status: "fail", value: "0 % (0 из 7)" });
    expect(m.sentences).toMatchObject({ status: "ok", value: "0 / 0" });
    expect(m.excursion).toMatchObject({ status: "ok", num: 0 });
    expect(m.return).toMatchObject({ status: "na", details: ["экскурсий в прогоне не было"] });
    expect(renderTalkersComment([r], { label: "тест", mode: "mock" })).toContain("`multi_topic`: **включён**");
  });

  it("запасной путь: интервью закрыло вопрос-триггер, не задав, — монолог звучит на первый вопрос того же раздела", async () => {
    const inner = createRouter({ store: new MemoryStore(), mode: () => "mock" });
    let first = true;
    // проверка полноты первого же ответа размечает «Блюда дома» (T1) рассказанными полностью → traditions-01 не зададут
    const ai = {
      run: (async (step, input, opts) => {
        const out = await inner.run(step, input, opts);
        if (step !== "completeness" || !first || !(input as { spineAll?: unknown }).spineAll) return out;
        first = false;
        return { ...out, touched: [{ item: "T1", level: "full", missing: [], cue: "на стоянках рис варили", quote: { start: "месяц ехали", end: "на стоянках рис варили" } }] };
      }) as AiRouter["run"],
    };
    const r = await runTalker({ persona: talker, ai, mode: "mock" });
    expect(r.sim.questions.map((q) => q.id)).not.toContain("traditions-01");
    const turn = r.sim.turns.find((t) => t.monologue === "traditions-01")!;
    expect(turn).toMatchObject({ scripted: true, text: talker.monologues[4]!.answer });
    expect(turn.questionId).not.toBe("traditions-01");
    expect(r.asks.find((a) => a.id === turn.questionId)!.block).toBe("traditions");
    expect(r.sim.turns.filter((t) => t.scripted)).toHaveLength(5);
    const m = byKey(r.metrics);
    expect(m.reask.details.join("\n")).toContain(`вопрос-триггер traditions-01 интервью не задало (тема уже рассказана) — монолог прозвучал в ответ на ${turn.questionId}`);
    // золото монолога в счёте: отклонённая тема измерена, пункт триггера T1 засчитан (вопрос закрыт разметкой)
    expect(m.refused.status).not.toBe("na");
    expect(m.markup.details.join("\n")).not.toMatch(/traditions-01: T1/);
    expect(renderTalkersReport([r], { label: "тест", mode: "mock" })).toContain(`| traditions-01 | прозвучал в ответ на ${turn.questionId} | вопрос не задан |`);
  });

  it("не «говорун» — понятная ошибка", async () => {
    await expect(runTalker({ persona: kim, ai: createRouter({ store: new MemoryStore(), mode: () => "mock" }) })).rejects.toThrow(/не «говорун»/);
  });
});

describe("#677 метрики на прогоне с разметкой (рассказы — фикстура сборщика M2)", () => {
  // Собранный руками прогон: монолог roots-01 → экскурсия → возврат в «Корни» → углубление R3 → H4 задан заново.
  const persona = {
    packs: PACKS,
    monologues: [{ questionId: "roots-01", question: "", answer: KIM_ROOTS.transcript, followups: [] }],
    gold: parseGold("- roots-01: R1 full, R2 full, R4 full, R3 partial, H4 partial, H6 refused"),
  };
  const bank = talkersBank(persona);
  const q = (id: string) => ({ id, block: bank.get(id)!.block, blockTitle: { ru: "", ko: "" }, ru: bank.get(id)!.ru, ko: "" });
  const turns: Turn[] = [
    { role: "agent", text: "Где вы родились?", questionId: "roots-01" },
    { role: "persona", text: KIM_ROOTS.transcript, questionId: "roots-01", scripted: true },
    { role: "followup", text: "Вы рассказывали: «мама шила на всю улицу». Как её звали?", questionId: "roots-01" },
    { role: "persona", text: "Ли Анна.", questionId: "roots-01" },
    { role: "agent", text: "Спасибо! Продолжим разговор о корнях вашей семьи. Вы рассказывали: «мама шила на всю улицу». Какой она была?", questionId: "roots-02" },
    { role: "persona", text: "Тихая.", questionId: "roots-02" },
    { role: "agent", text: "Как ваша семья оказалась в Казахстане?", questionId: "hardship-03" },
    { role: "persona", text: "Привезли.", questionId: "hardship-03" },
  ];
  const progress = { blocksDone: 0, blocksTotal: 8, questionsDone: 0, questionsTotal: 30, doneBlocks: [], block: null, followups: { asked: 0, max: 3 } };
  // состояние как у M1: углубления и экскурсии — в state.spine
  const state = (total: number, o: { open?: boolean; deepen?: Record<string, unknown> } = {}) =>
    ({
      answered_question_ids: ["roots-01"],
      spine: { multi_on: true, excursions: { perBlock: { roots: total }, total }, excursion: o.open ? { questionId: "roots-02", item: "R3", home: "roots", storyId: "s1", cue: "" } : null, ...(o.deepen ? { deepen: o.deepen } : {}) },
    }) as unknown as SessionState;
  const steps = (o: { nested?: boolean; away?: boolean } = {}): SimStep[] => [
    { questionId: "roots-01", block: "roots", asked: "", followup: false, answer: "монолог", scripted: true, result: { type: "followup", questionId: "roots-01", text: "Вы рассказывали…", followupsLeft: 2, storyId: "s1", progress }, state: state(1, { open: true }) },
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
  type Fx = typeof KIM_ROOTS;
  const story = (f: Fx, extra: Record<string, unknown> = {}) =>
    ({ id: f.id, question_id: f.question_id, block: f.block, parent_story_id: null, transcript: f.transcript, followups: [], status: "ready", created_at: "2026-01-01T00:00:00Z", touched: f.touched, ...extra }) as unknown as Story;
  const chapter = (f: Fx): Chapter => ({ storyId: f.id, questionId: f.question_id, block: f.block as Chapter["block"], transcript: f.transcript, text_ru: f.text_ru });
  // разметка фикстуры (R4 full, H4 partial → «Трудные времена») + пункты своей главы (их не переносят)
  const touched = [
    ...KIM_ROOTS.touched!,
    { item: "R2", level: "full", missing: [], cue: "нас четверо", quote: { start: "Нас четверо: Валя старшая", end: "я, Коля, Люба" } },
    { item: "R3", questionId: "roots-02", level: "partial", missing: ["имя"], cue: "мама шила на всю улицу", quote: { start: "Мама шила на всю улицу", end: "машинка до ночи стучала" } },
    { item: "??", level: "maybe" },
  ];
  const questions = [
    { id: "roots-01", block: "roots" as const, text: "", followups: 1, outcome: "answered" as const },
    { id: "roots-02", block: "roots" as const, text: "", followups: 0, outcome: "answered" as const },
    { id: "hardship-03", block: "hardship" as const, text: "", followups: 0, outcome: "answered" as const },
  ];
  const run = (stories: Story[], o: { steps?: SimStep[]; state?: SessionState; multiTopic?: boolean; chapters?: Chapter[] } = {}) =>
    byKey(talkerMetrics({ persona, sim: { turns, questions, stoppedBy: null, chapters: o.chapters ?? [chapter(KIM_ROOTS)], raw: { state: o.state ?? state(1), stories } }, steps: o.steps ?? steps(), bank, multiTopic: o.multiTopic ?? true }));

  it("ворота считаются: разметка, углубление, экскурсия, возврат, куски по раскладке сборщика, предложения", () => {
    const stories = [story(KIM_ROOTS, { touched }), story(KIM_HARDSHIP)];
    const m = run(stories);
    expect(m.reask).toMatchObject({ status: "ok", num: 0 });
    expect(m.markup).toMatchObject({ status: "ok", value: "100 % (5 из 5)" });
    // R3 спрошен через «Вы рассказывали…», H4 — заново
    expect(m.deepen).toMatchObject({ status: "fail", value: "50 % (1 из 2)" });
    expect(m.deepen.details.join("\n")).toMatch(/H4 → hardship-03 задан заново/);
    expect(m.excursion).toMatchObject({ status: "ok", value: "всего 1 · на ответ не больше 1 · вложенных 0" });
    expect(m.return).toMatchObject({ status: "ok", value: "100 % (1 из 1)" });
    // кусок о переселении ушёл в «Трудные времена» — как в тесте сборщика; ни одно предложение не потеряно и не удвоено
    expect(m.fragments).toMatchObject({ status: "ok", value: "100 % (1 из 1)" });
    expect(m.sentences).toMatchObject({ status: "ok", value: "0 / 0" });
    expect(m.refused).toMatchObject({ status: "ok", num: 0 });
    // рассказы для раскладки — как у сервера: текст после редактора, разметка без кривых записей
    const teller = tellerStories({ chapters: [chapter(KIM_ROOTS)], raw: { state: state(1), stories } }, bank);
    expect(teller.map((t) => [t.block, t.touched.map((x) => x.item).join(" ")])).toEqual([["roots", "R4 H4 R2 R3"], ["hardship", ""]]);
    expect(teller[0]!.text).toBe(KIM_ROOTS.text_ru);
  });

  it("красное: не тот уровень, вложенная экскурсия, нет возврата, кусок не туда, углубление по отклонённой теме", () => {
    const wrong = [
      { item: "R2", level: "partial", missing: [], cue: "", quote: { start: "Нас четверо: Валя старшая", end: "я, Коля, Люба" } },
      { item: "R3", level: "partial", missing: ["имя"], cue: "", quote: { start: "Мама шила на всю улицу", end: "машинка до ночи стучала" } },
      // кусок об отце размечен как «Любовь и семья» — не туда; #2012: без соседей его не понять, и он остаётся в «Корнях».
      // О переселении (H4) разметки нет
      { item: "L1", level: "partial", missing: [], cue: "", quote: KIM_ROOTS.touched![0]!.quote },
    ];
    const m = run([story(KIM_ROOTS, { touched: wrong }), story(KIM_HARDSHIP), story(KIM_LOVE)], {
      steps: steps({ nested: true, away: true }),
      state: state(2, { deepen: { "hardship-04": { cue: "Галя ушла", missing: [], storyId: "s1" } } }),
    });
    expect(m.markup).toMatchObject({ status: "fail", value: "40 % (2 из 5)" });
    expect(m.markup.details.join("\n")).toMatch(/R2 full — размечен как partial[\s\S]*R4 full — не размечен[\s\S]*H4 partial — не размечен/);
    expect(m.excursion.status).toBe("fail");
    expect(m.excursion.details.join("\n")).toMatch(/вложенная экскурсия/);
    expect(m.return).toMatchObject({ status: "fail", value: "0 % (0 из 1)" });
    expect(m.fragments).toMatchObject({ status: "fail", value: "0 % (0 из 1)" });
    expect(m.fragments.details.slice(0, 2)).toEqual(["не перенесён: roots-01 → hardship", expect.stringMatching(/^остался в своей главе: roots-01 · L1 — .*#2012/)]);
    expect(m.refused).toMatchObject({ status: "fail", num: 1 });
  });

  it("кусок не нашёлся в тексте — остаётся в своей главе с причиной, предложения целы", () => {
    const lost = [{ item: "H4", level: "partial", missing: [], cue: "", quote: { start: "этих слов в рассказе нет совсем", end: "и этих тоже нет" } }];
    const m = run([story(KIM_ROOTS, { touched: lost }), story(KIM_HARDSHIP)]);
    expect(m.fragments).toMatchObject({ status: "fail", value: "0 % (0 из 1)" });
    expect(m.fragments.details.join("\n")).toMatch(/не перенесён: roots-01 → hardship[\s\S]*остался в своей главе: roots-01 · H4 — /);
    expect(m.sentences).toMatchObject({ status: "ok", value: "0 / 0" });
  });

  it("пункт, закрытый до монолога, в счёт разметки и кусков не идёт; вопрос, цитирующий фразу с отказом, — нарушение", () => {
    // до монолога roots-01 уже был ход, после которого вопрос о переселении (H4, hardship-03) закрыт
    const before: SimStep = { questionId: "roots-04", block: "roots", asked: "", followup: false, answer: "…", scripted: false, result: { type: "nextQuestion", question: q("roots-01"), bridge: "", pause: false, storyId: "s0", progress }, state: { covered_question_ids: ["hardship-03"] } as SessionState };
    const st = [before, ...steps()];
    const m = run([story(KIM_ROOTS, { touched: touched.filter((t) => t.item !== "H4") }), story(KIM_HARDSHIP)], { steps: st });
    expect(m.markup).toMatchObject({ status: "ok", value: "100 % (4 из 4)" });
    expect(m.markup.details.join("\n")).toMatch(/roots-01: H4 partial — вопрос пункта закрыт ещё до монолога, в счёт не идёт/);
    expect(m.fragments).toMatchObject({ status: "na", value: NO_DATA });

    expect(refusalZone(talker.monologues[4]!.answer)).toBe("галя чимчи лучше всех солила галя ушла в пятнадцатом не хочу об этом");
    expect(refusalZone("Просто рассказ. Без отказа.")).toBe("");
    const told = { ...persona, monologues: [{ ...persona.monologues[0]!, answer: `${KIM_ROOTS.transcript} Галя чимчи лучше всех солила… Галя ушла в пятнадцатом… не хочу об этом.` }] };
    const quoting: Turn[] = [...turns.slice(0, 6), { role: "agent", text: "Хорошо, не будем об этом. Вы рассказывали: «Галя чимчи лучше всех солила». Расскажите об этом подробнее.", questionId: "roots-05" }, { role: "persona", text: "…", questionId: "roots-05" }];
    const r = byKey(talkerMetrics({ persona: told, sim: { turns: quoting, questions, stoppedBy: null, chapters: [], raw: { state: state(1), stories: [] } }, steps: steps(), bank, multiTopic: true }));
    expect(r.refused).toMatchObject({ status: "fail", num: 1 });
    expect(r.refused.details[0]).toMatch(/вопрос цитирует фразу с отказом \(roots-05/);
  });

  it("без флага и без разметки — «нет данных»; кривая разметка не роняет прогон", () => {
    const plain = steps().map((s) => ({ ...s, state: { answered_question_ids: ["roots-01"] } as SessionState }));
    const m = run([story(KIM_ROOTS, { touched: undefined })], { steps: plain, state: {} as SessionState, multiTopic: false, chapters: [] });
    for (const k of ["markup", "excursion", "return", "fragments", "sentences"] as const) expect(m[k], k).toMatchObject({ status: "na", value: NO_DATA });
    expect(readTouched(story(KIM_ROOTS, { touched: undefined }))).toBeNull();
    expect(readTouched(story(KIM_ROOTS, { touched: null }))).toEqual([]);
    expect(readTouched(story(KIM_ROOTS, { touched: "оно" }))).toEqual([]);
    expect(readTouched(story(KIM_ROOTS, { touched }))).toHaveLength(4);
    expect(run([story(KIM_ROOTS, { touched: "оно" })], { multiTopic: false, chapters: [] }).fragments.status).toBe("na");
  });
});
