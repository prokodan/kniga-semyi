// #677 B (флаг multi_topic): интервью «один ответ — несколько историй». Сценарии #677 E — пять монологов Кима на заглушке
// ИИ, «модель» размечает монологи золотом (lib/interview/multi-topic.fixture.ts). Флаг выключен — multi-topic-off.test.ts.
import { describe, expect, it } from "vitest";
import { spineFor } from "@/content/questions/spine";
import type { AiInput, AiOutput } from "@/lib/ai/types";
import type { StoryTouched } from "@/lib/types";
import { bankForPacks } from "./bank";
import { EXCURSIONS, applyTouched, mergeTouched, pickExcursion, refusedTouch, spineAllInput, storyDigest } from "./multi";
import { KIM_EXCURSION_ANSWER, KIM_MONOLOGUES, KIM_PACKS, KIM_PLAIN, setupKim, walkKim, type Turn } from "./multi-topic.fixture";
import { blockResume, type SessionState } from "./policy";
import { askable, deepMissing, missingQuestion, recallText, type SpineCtx } from "./spine";

const bank = bankForPacks(KIM_PACKS, "ru", { bookAssembler: true });
const find = (id: string) => bank.get(id);
const q = (id: string) => bank.get(id)!;
const ctxOf = (spine: SpineCtx["spine"] = {}): SpineCtx => ({ packs: KIM_PACKS, spine: { multi_on: true, gender: "m", birth_year: 1940, ...spine } });
const touch = (item: string, level: "full" | "partial", o: Partial<StoryTouched> = {}): StoryTouched => ({
  item,
  level,
  missing: level === "partial" ? ["кто готовил"] : [],
  cue: `cue ${item}`,
  quote: { start: `start ${item}`, end: `end ${item}` },
  ...o,
});

/** Вопрос пункта костяка → id вопроса банка. */
const qid = (item: string) => spineFor(KIM_PACKS).find((i) => i.id === item)!.questions[0]!;

describe("#677 A: вход spineAll", () => {
  it("открытые пункты всех глав по порядку костяка, без пункта текущего вопроса, закрытых и пунктов другого пола", () => {
    const state: SessionState = { answered_question_ids: ["roots-06"] };
    const all = spineAllInput(find, state, ctxOf(), q("roots-01"));
    const ids = all.map((i) => i.id);
    expect(ids).not.toContain("R1"); // текущий вопрос
    expect(ids).not.toContain("R2"); // закрыт
    expect(ids).toContain("Y6"); // армия — мужчине
    expect(ids).toContain("H6");
    expect(ids).toEqual(spineFor(KIM_PACKS).map((i) => i.id).filter((id) => ids.includes(id))); // порядок костяка
    for (const i of all) {
      expect(i.minimum.length).toBeLessThanOrEqual(60);
      expect(i.minimum.length).toBeGreaterThan(0);
      expect(i.questionId).toBe(qid(i.id));
    }
    expect(all.find((i) => i.id === "R3")).toMatchObject({ block: "roots", title: "Мама", minimum: "имя, чем занималась, какой была" });
    expect(spineAllInput(find, state, ctxOf({ gender: "f" }), q("roots-01")).map((i) => i.id)).not.toContain("Y6");
    // стабильно: тот же вход — тот же список (ключ кэша)
    expect(spineAllInput(find, state, ctxOf(), q("roots-01"))).toEqual(all);
  });
});

describe("#677 B1: разметка ответа", () => {
  it("full → вопрос пункта закрыт (и пробелом не спрашиваем), partial → углубление, пункт своего вопроса — пропуск", () => {
    const state: SessionState = {};
    const sp = ctxOf();
    const r = applyTouched(state, sp, [touch("R2", "full"), touch("T1", "partial"), touch("R1", "full"), touch("ZZ", "full")], { find, question: q("roots-01"), answer: "", storyId: "s1" });
    expect(state.covered_question_ids).toEqual([qid("R2")]);
    expect(sp.spine.deepen?.[qid("T1")]).toEqual({ cue: "cue T1", missing: ["кто готовил"], storyId: "s1" });
    expect(sp.spine.asked).toContain("R2:told");
    expect(r.entries.map((e) => e.item)).toEqual(["R2", "T1"]);
    expect(r.entries[0]!.questionId).toBe(qid("R2"));
  });

  it("отказ рядом с куском (H6 «…не хочу об этом») — тема пропущена, без углубления", () => {
    const m = KIM_MONOLOGUES.find((x) => x.trigger === "traditions-01")!;
    const h6 = m.gold.find((g) => g.item === "H6")!;
    expect(refusedTouch(h6, m.text)).toBe(true);
    expect(refusedTouch(m.gold.find((g) => g.item === "T2")!, m.text)).toBe(false);
    const state: SessionState = {};
    const sp = ctxOf();
    const r = applyTouched(state, sp, m.gold, { find, question: q("traditions-01"), answer: m.text, storyId: "s1" });
    expect(r.refused).toEqual([qid("H6")]);
    expect(state.skipped_question_ids).toContain(qid("H6"));
    expect(sp.spine.deepen?.[qid("H6")]).toBeUndefined();
    expect(sp.spine.deepen?.[qid("T2")]).toBeDefined();
  });

  it("слияние разметки истории: full сильнее partial", () => {
    const merged = mergeTouched([touch("T1", "full")], [touch("T1", "partial"), touch("R3", "partial")]);
    expect(merged.map((t) => `${t.item}:${t.level}`)).toEqual(["T1:full", "R3:partial"]);
  });

  it("углубление: «Вы рассказывали: «…». <о недостающем>», бережность и окна остаются; имя мамы спрашивает правило имён", () => {
    const sp = ctxOf({ deepen: { "traditions-01": { cue: "Галя пигоди продавала", missing: ["кто готовил"], storyId: "s" } } });
    const ask = askable(q("traditions-01"), sp)!;
    expect(recallText(ask)).toBe("Вы рассказывали: «Галя пигоди продавала». А кто готовил?");
    expect(ask.note).toContain("углубление");
    // без флага — deepen не читается (как до #677)
    expect(askable(q("traditions-01"), { ...sp, spine: { ...sp.spine, multi_on: false } })!.recall).toBeUndefined();
    const r3 = spineFor(KIM_PACKS).find((i) => i.id === "R3")!;
    expect(deepMissing(r3, ["имя мамы", "одна черта или привычка"])).toBe("одна черта или привычка");
    expect(missingQuestion("примерно какие годы")).toBe("А примерно когда это было?");
    expect(missingQuestion(null)).toMatch(/подробнее/);
    // бережный пункт: бережная фраза в конце
    const l1 = askable(q("love-01"), ctxOf({ deepen: { "love-01": { cue: "на танцах увидел Галю", missing: ["когда"], storyId: "s" } } }))!;
    expect(recallText(l1)).toBe("Вы рассказывали: «на танцах увидел Галю». А примерно когда это было?");
    expect(l1.gentle).toBeTruthy();
  });
});

describe("#677 B2: кандидат экскурсии", () => {
  const home = q("work-05");
  const withDeepen = (state: SessionState, sp: SpineCtx, t: StoryTouched[]) => applyTouched(state, sp, t, { find, question: home, answer: "", storyId: "s" });

  it("must другой главы, partial, не тяжёлый; тяжёлое, nice и своя глава — нет", () => {
    const state: SessionState = {};
    const sp = ctxOf();
    const t = [touch("H4", "partial"), touch("L1", "partial"), touch("W4", "partial"), touch("R8", "partial"), touch("T1", "partial")];
    withDeepen(state, sp, t);
    expect(pickExcursion(state, sp, home, t, find)?.item.id).toBe("T1");
    expect(pickExcursion(state, sp, home, t.slice(0, 4), find)).toBeNull(); // H4 тяжёлый, L1 бережный, W4 своя глава, R8 nice
  });

  it("лимиты: 3 на главу, 6 на сессию; трудная пауза; отложенная тема", () => {
    const t = [touch("T1", "partial")];
    for (const [spine, state, ok] of [
      [{ excursions: { perBlock: { work: EXCURSIONS.perBlock }, total: 3 } }, {}, false],
      [{ excursions: { perBlock: {}, total: EXCURSIONS.perSession } }, {}, false],
      [{ excursions: { perBlock: { work: 2 }, total: 5 } }, {}, true],
      [{}, { emotional_pause: true }, false],
      [{}, { later_question_ids: [qid("T1")] }, false],
      [{ asked: ["T1:deepen"] }, {}, false],
    ] as [SpineCtx["spine"], SessionState, boolean][]) {
      const sp = ctxOf(spine);
      withDeepen(state, sp, t);
      expect(Boolean(pickExcursion(state, sp, home, t, find))).toBe(ok);
    }
  });
});

describe("#677 B4: дайджест вместо обрезки до 300 знаков", () => {
  it("начало ответа + cue всех touched + известное из этого ответа", () => {
    const long = "Начало рассказа про Уштобе. " + "Очень длинная середина. ".repeat(40);
    const d = storyDigest(long, [touch("T1", "partial", { cue: "Галя пигоди продавала" })], ["имя мамы · Мама: Мария", "место рождения · Место: Уштобе"]);
    expect(d.startsWith("Начало рассказа про Уштобе.")).toBe(true);
    expect(d).toContain("ещё о: «Галя пигоди продавала»");
    expect(d).toContain("известно: место рождения · Место: Уштобе");
    expect(d).not.toContain("Мария");
  });
});

// ---------------- Сценарии #677 E: пять монологов Кима ----------------

/** Пункты из золота: full / partial / отказ — после какого вопроса-триггера стали известны. */
function goldBy(level: "full" | "partial") {
  return KIM_MONOLOGUES.flatMap((m) => m.gold.filter((g) => g.level === level && !(g.item === "H6")).map((g) => ({ item: g.item, q: qid(g.item), after: m.trigger })));
}
const asked = (turns: Turn[]) => turns.filter((t) => t.kind === "q");
const askedAfter = (turns: Turn[], trigger: string) => asked(turns).slice(asked(turns).findIndex((t) => t.questionId === trigger) + 1);

/** Метрики #677 E по разговору (то, что видно интервью: разметка — золото, куски — у сборщика, M2). */
function metrics(turns: Turn[]) {
  const qs = asked(turns);
  const reasks = goldBy("full").filter((g) => qs.some((t) => t.questionId === g.q) && askedAfter(turns, g.after).some((t) => t.questionId === g.q));
  const partial = goldBy("partial").filter((g) => askedAfter(turns, g.after).some((t) => t.questionId === g.q));
  const deepened = partial.filter((g) => askedAfter(turns, g.after).find((t) => t.questionId === g.q)!.text.startsWith("Вы рассказывали"));
  // экскурсия — уточнение «Вы рассказывали…» к основному ответу (не углубление-вопрос)
  const excursions = turns.map((t, i) => ({ t, i })).filter(({ t }) => t.kind === "f" && t.text.startsWith("Вы рассказывали"));
  const nested = excursions.filter(({ i }) => turns[i + 1]?.kind === "f" && turns[i + 1]!.text.startsWith("Вы рассказывали")).length;
  const returned = excursions.filter(({ t, i }) => {
    const next = turns.slice(i + 1).find((x) => x.kind === "q");
    return next && (next.block === t.block ? next.bridge?.includes(blockResume(t.block as never)) : true);
  }).length;
  const h6 = turns.filter((t) => t.questionId === qid("H6"));
  return {
    questions: qs.length,
    reasks: reasks.length,
    deepened: `${deepened.length}/${partial.length}`,
    excursions: excursions.length,
    nested,
    returned: `${returned}/${excursions.length}`,
    h6Followups: h6.filter((t) => t.kind === "f").length,
    h6Deepened: h6.filter((t) => t.text.startsWith("Вы рассказывали")).length,
  };
}

describe("#677 E: пять монологов Кима (флаг включён)", () => {
  it("рассказанное полностью не спрашиваем; частичное — углублением; ровно одна экскурсия; возврат в домашнюю главу; H6 без уточнений", async () => {
    const t = setupKim({ multi: true });
    const { turns, sessionId } = await walkKim(t);
    const m = metrics(turns);
    expect(m.reasks).toBe(0);
    const [d, p] = m.deepened.split("/").map(Number);
    expect(d! / p!).toBeGreaterThanOrEqual(0.8);
    expect(m.excursions).toBe(1);
    expect(m.nested).toBe(0);
    expect(m.returned).toBe("1/1");
    expect(m.h6Followups).toBe(0);
    expect(m.h6Deepened).toBe(0);

    // экскурсия — после «Чем гордитесь в работе» про блюда дома (T1), затем «Спасибо! Продолжим разговор о работе и деле.»
    const i = turns.findIndex((x) => x.kind === "f" && x.text.startsWith("Вы рассказывали"));
    expect(turns[i]).toMatchObject({ questionId: "work-05", block: "work", reply: KIM_EXCURSION_ANSWER });
    expect(turns[i]!.text).toContain("Галя пигоди на базаре продавала");
    expect(turns[i + 1]).toMatchObject({ kind: "q", block: "work", bridge: blockResume("work") });

    // full: R2, Y2, W1, H7, T3 — их вопросы не звучат вовсе
    for (const id of ["roots-06", "youth-04", "work-01", "hardship-06", "traditions-02"]) {
      expect(asked(turns).map((x) => x.questionId)).not.toContain(id);
    }
    // #721: R4, C2, C3, G6 — partial (как у персонажа kim-talker): их вопросы звучат углублением, а не закрыты
    for (const id of ["roots-03", "childhood-04", "childhood-05", "legacy-05"]) {
      expect(asked(turns).find((x) => x.questionId === id)?.text, id).toMatch(/^Вы рассказывали: «/);
    }
    // T1 после экскурсии остался частичным — в своей главе снова углубление, с тем, чего не хватает
    expect(asked(turns).find((x) => x.questionId === "traditions-01")!.text).toMatch(/^Вы рассказывали: «Галя пигоди.*вкус или запах/);

    // экскурсия не в лимите уточнений; лимиты сессии посчитаны
    const st = await t.state(sessionId);
    expect(st.spine?.excursions).toEqual({ perBlock: { work: 1 }, total: 1 });
    expect(st.spine?.asked).toEqual(expect.arrayContaining(["T1:deepen", "R3:deepen", "R4:deepen", "C2:deepen", "C3:deepen", "G6:deepen", "R2:told", "T3:told"]));

    // разметка записана в stories.touched истории-триггера (с вопросом пункта); ответ на экскурсию — уточнение той же истории
    const stories = [...t.repo.stories.values()];
    const work = stories.find((s) => s.question_id === "work-05" && !s.parent_story_id)!;
    expect(work.touched?.map((x) => `${x.item}:${x.level}:${x.questionId}`)).toEqual(["H7:full:hardship-06", "T1:partial:traditions-01"]);
    expect(work.followups.map((f) => f.answer)).toEqual([KIM_EXCURSION_ANSWER]);
    // ни одна история не переехала в другую главу
    for (const s of stories) expect(s.block).toBe(bank.get(s.question_id!)?.block ?? s.block);
  });

  it("вопросов меньше, чем без флага; в каждом входе полноты — spineAll", async () => {
    const off = await walkKim(setupKim({ multi: false }));
    const on = setupKim({ multi: true });
    const res = await walkKim(on);
    expect(metrics(res.turns).questions).toBeLessThan(metrics(off.turns).questions);
    const comp = on.calls.filter((c) => c.step === "completeness");
    expect(comp.length).toBeGreaterThan(0);
    for (const c of comp) expect((c.input as AiInput<"completeness">).spineAll).toBeDefined();
  });

  it("память: прошлые рассказы — дайджестом с cue задетых пунктов (вместо первых 300 знаков)", async () => {
    const t = setupKim({ multi: true });
    await walkKim(t, 6);
    const last = t.calls.filter((c) => c.step === "completeness").at(-1)!.input as AiInput<"completeness">;
    const digest = (last.earlierAnswers ?? []).find((a) => a.includes("Ну, значит, родился я в Уштобе"));
    expect(digest).toContain("ещё о: «Нас четверо");
  });

  it("ответ на экскурсию задел ещё одну «чужую» тему — только размечаем: второй экскурсии нет", async () => {
    const t = setupKim({
      multi: true,
      override: {
        completeness: async (input, base) => {
          const res = await base();
          if (!input.spineAll) return res;
          if (input.answer.trim().endsWith(KIM_EXCURSION_ANSWER)) {
            // экскурсия задела «Праздники» (T2, must, другая глава) — кандидат был бы, но вложенных экскурсий нет
            return { ...res, done: false, missing: ["вкус, запах или чувство"], touched: [touch("T2", "partial", { cue: "по праздникам лепили" })] };
          }
          const m = KIM_MONOLOGUES.find((x) => input.answer.includes(x.text.slice(0, 40)));
          const open = new Set(input.spineAll.map((i) => i.id));
          return { ...res, touched: (m?.gold ?? []).filter((g) => open.has(g.item)) } as AiOutput<"completeness">;
        },
      },
    });
    const { turns, sessionId } = await walkKim(t);
    expect(metrics(turns).excursions).toBe(1);
    expect(metrics(turns).nested).toBe(0);
    expect((await t.state(sessionId)).spine?.deepen?.["traditions-03"]?.cue).toBe("по праздникам лепили");
  });

  it("ИИ недоступен на формулировке экскурсии — текст без ИИ: «Вы рассказывали: «…». …?»", async () => {
    const { AiUnavailableError } = await import("@/lib/ai/types");
    const t = setupKim({
      multi: true,
      override: {
        next_question: async (input, base) => {
          if (input.candidateQuestions.length === 1 && input.candidateQuestions[0]!.id === "traditions-01") throw new AiUnavailableError("next_question", []);
          return base();
        },
      },
    });
    const { turns } = await walkKim(t);
    const ex = turns.find((x) => x.kind === "f" && x.text.startsWith("Вы рассказывали"))!;
    expect(ex.text).toBe("Вы рассказывали: «Галя пигоди на базаре продавала, хальмони её тесто ставить учила». А кто готовил?");
  });
});

describe("#677 B5: offTopicBlock под флагом — история не переезжает", () => {
  const offTopic = (covered: string[]) =>
    setupKim({
      multi: true,
      override: {
        completeness: async (input, base) => {
          const res = await base();
          return input.questionText.startsWith("Где вы родились") && !input.answer.includes(KIM_PLAIN) ? { ...res, offTopicBlock: "work", covered, done: covered.length > 0 } : res;
        },
      },
    });
  const ARMY = "А в армии я служил на Дальнем Востоке, в шестидесятом, в стройбате, там и научился всему, что потом в совхозе пригодилось, честное слово.";

  it("на вопрос не ответили совсем — «А если вернуться к вопросу…», рассказ остаётся в своей главе; ответ — к той же истории", async () => {
    const t = offTopic([]);
    const s = await t.start();
    const r = await t.answer(s.sessionId, ARMY);
    expect(r.type).toBe("followup");
    if (r.type !== "followup") return;
    expect(r.text).toMatch(/А если вернуться к вопросу/);
    const story = (await t.repo.getStory(r.storyId!))!;
    expect(story).toMatchObject({ block: "roots", question_id: "roots-01" });
    await t.answer(s.sessionId, KIM_PLAIN);
    expect((await t.repo.getStory(r.storyId!))!.followups.map((f) => f.answer)).toEqual([KIM_PLAIN]);
  });

  it("на вопрос хоть что-то ответили — ответ принят, без переноса и без «вернуться к вопросу»", async () => {
    const t = offTopic(["где родился"]);
    const s = await t.start();
    const r = await t.answer(s.sessionId, ARMY);
    expect(r.type).not.toBe("followup");
    const story = [...t.repo.stories.values()][0]!;
    expect(story).toMatchObject({ block: "roots", question_id: "roots-01" });
  });
});
