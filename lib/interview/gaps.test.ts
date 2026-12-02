// #492 (флаг book_assembler, подфлаг gap_questions): пробелы собранной главы → вопросы интервью.
// Чистые правила (lib/interview/gaps.ts) и движок целиком — в mock, без ключей и базы.
import { describe, expect, it } from "vitest";
import { loadPrompt, promptVariant } from "@/lib/ai/prompts";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import { inputSchemas, type AiInput, type AiOutput, type AiStep } from "@/lib/ai/types";
import { sha256, stableStringify } from "@/lib/ai/util";
import type { LifeBlock } from "@/lib/types";
import { bankForPacks } from "./bank";
import { createInterview, type AnswerResult, type QuestionView } from "./engine";
import { GAPS_PER_SESSION, YEAR_ASK, gapQueue, hasYear, isHeavyItem, isHeavyText, yearFromAnswer, type ChapterGapsRow, type GapSource, type TellerStory } from "./gaps";
import type { SessionState } from "./policy";
import { MemoryInterviewRepo } from "./repo";
import { primaryItem, type SpineState } from "./spine";

const GENERAL = ["general"];
const KZ = ["general", "kz"];
const LONG = "Это длинный подробный рассказ о том, как всё было в нашей семье, с именами, годами и местами, чтобы уточнения не понадобились, и ещё несколько слов для длины рассказа.";

const row = (block: LifeBlock, ...items: [string, string][]): ChapterGapsRow => ({ block, gaps: items.map(([item, q]) => ({ item, title: item, questions: [q] })) });
const story = (id: string, questionId: string, answer: string, status = "ready"): TellerStory => ({ id, questionId, answer, status });

// ---------------- правила без движка ----------------

describe("#492 очередь пробелов — что можно спросить", () => {
  const bank = bankForPacks(GENERAL, "ru", { bookAssembler: true });
  const find = (id: string) => bank.get(id);
  const queue = (source: GapSource, state: SessionState = {}, spine: SpineState = {}) =>
    gapQueue({ source, state, ctx: { packs: GENERAL, spine: { gender: "f", ...spine } }, find, inSession: (id) => Boolean(bank.get(id)) });
  const closed = (...ids: string[]): SessionState => ({ covered_question_ids: ids });

  it("пустой обязательный пункт собранной главы — вопрос банка этого пункта", () => {
    const q = queue({ chapters: [row("roots", ["R5", "roots-04"])], stories: [] }, closed("roots-04"));
    expect(q.map((g) => [g.key, g.kind, g.question.id])).toEqual([["R5:empty", "empty", "roots-04"]]);
  });

  it("только по разделам с собранной главой; открытый вопрос интервью задаст само", () => {
    expect(queue({ chapters: [], stories: [] }, closed("roots-04"))).toEqual([]);
    // вопрос ещё открыт (или отложен «позже») — своим чередом, не через очередь пробелов
    expect(queue({ chapters: [row("roots", ["R5", "roots-04"])], stories: [] })).toEqual([]);
    expect(queue({ chapters: [row("roots", ["R5", "roots-04"])], stories: [] }, { later_question_ids: ["roots-04"] })).toEqual([]);
  });

  it("запись сборщика устарела — рассказ уже есть (хоть и в конвейере): не спрашиваем", () => {
    const chapters = [row("roots", ["R5", "roots-04"])];
    expect(queue({ chapters, stories: [story("s1", "roots-04", "", "transcribing")] }, closed("roots-04"))).toEqual([]);
    // упавший рассказ пробел не закрывает
    expect(queue({ chapters, stories: [story("s1", "roots-04", "", "failed")] }, closed("roots-04"))).toHaveLength(1);
  });

  it("от чего отказались — не спрашиваем: пропуск в этой сессии и запись-отказ прошлой", () => {
    const chapters = [row("roots", ["R5", "roots-04"])];
    expect(queue({ chapters, stories: [] }, { skipped_question_ids: ["roots-04"] })).toEqual([]);
    expect(queue({ chapters, stories: [story("s1", "roots-04", "не хочу об этом", "skipped")] }, closed("roots-04"))).toEqual([]);
  });

  it("уже спрошенное (spine.asked) — второй раз не спрашиваем", () => {
    const source = { chapters: [row("roots", ["R4", "roots-03"], ["R5", "roots-04"])], stories: [] };
    const state = closed("roots-03", "roots-04");
    expect(queue(source, state).map((g) => g.key)).toEqual(["R4:empty", "R5:empty"]);
    expect(queue(source, state, { asked: ["R4:empty"] }).map((g) => g.key)).toEqual(["R5:empty"]);
  });

  it("тяжёлые темы — никогда: «Трудные времена», исторические темы, вопросы о супруге", () => {
    const source = { chapters: [row("hardship", ["H1", "hardship-05"]), row("love", ["L1", "love-01"], ["L2", "love-06"])], stories: [] };
    const q = queue(source, closed("hardship-05", "love-01", "love-06"));
    expect(q.map((g) => g.key)).toEqual(["L2:empty"]);
    expect(isHeavyItem(primaryItem("hardship-05", GENERAL)!)).toBe(true);
    expect(isHeavyItem(primaryItem("hardship-02", GENERAL)!)).toBe(true);
    expect(isHeavyItem(primaryItem("love-01", GENERAL)!)).toBe(true);
    expect(isHeavyItem(primaryItem("roots-02", GENERAL)!)).toBe(false);
  });

  it("«детей нет» — о детях не спрашиваем; чужой пункт (не для этой семьи) — тоже", () => {
    const source = { chapters: [row("love", ["L2", "love-06"]), row("roots", ["R6", "roots-kz-01"])], stories: [] };
    expect(queue(source, closed("love-06"), { children: "none" })).toEqual([]);
  });

  it("рассказ о маме без имени — один вопрос об имени к этому рассказу; имя есть или уже спрашивали — нет", () => {
    const chapters = [row("roots")];
    const stories = [story("s1", "roots-02", "Мама была строгая, но добрая. Работала в колхозе дояркой, вставала затемно.")];
    const q = queue({ chapters, stories }, closed("roots-02"));
    expect(q).toHaveLength(1);
    expect(q[0]).toMatchObject({ key: "R3:name", kind: "name", storyId: "s1", text: "А как звали вашу маму?" });
    // домашнее обращение известно — спрашиваем через него
    expect(queue({ chapters, stories }, closed("roots-02"), { slots: { "R3.home_name": { value: "апа", sure: true } } })[0]!.text).toBe("Вы называли её апа, а как её звали по имени?");
    expect(queue({ chapters, stories }, closed("roots-02"), { slots: { "R3.name": { value: "Күләш", sure: true } } })).toEqual([]);
    expect(queue({ chapters, stories }, closed("roots-02"), { name_asked: ["R3"] })).toEqual([]);
    expect(queue({ chapters, stories: [story("s1", "roots-02", "Маму звали Күләш, она работала дояркой.")] }, closed("roots-02"))).toEqual([]);
  });

  it("рассказ, где звучит утрата или война, не уточняем", () => {
    const chapters = [row("roots")];
    for (const text of [
      "Мама умерла рано, мне было три года, я её почти не помню.",
      "Маму в тридцать седьмом забрали ночью, больше мы её не видели.",
      "Мама всю войну работала в тылу, на заводе.",
      "Мамы не стало, когда я в армии был.",
    ]) {
      expect(queue({ chapters, stories: [story("s1", "roots-02", text)] }, closed("roots-02")), text).toEqual([]);
    }
  });

  it("рассказ без года — один вопрос о годе; год назван цифрами или словами, или известен год рождения — нет", () => {
    const chapters = [row("childhood"), row("roots")];
    const house = story("s2", "childhood-01", "Дом у нас был саманный, на краю села, с большим двором и яблоней.");
    const q = queue({ chapters, stories: [house] }, closed("childhood-01"));
    expect(q.map((g) => [g.key, g.text])).toEqual([["C1:year", YEAR_ASK.C1!.text]]);
    expect(queue({ chapters, stories: [{ ...house, answer: `${house.answer} Жили мы там с 1956 года.` }] }, closed("childhood-01"))).toEqual([]);
    expect(queue({ chapters, stories: [{ ...house, answer: `${house.answer} Переехали туда в пятьдесят шестом году.` }] }, closed("childhood-01"))).toEqual([]);
    expect(queue({ chapters, stories: [house] }, closed("childhood-01"), { slots: { "C1.years": { value: "1956–1963", sure: true } } })).toEqual([]);
    const born = story("s1", "roots-01", "Родилась я в Уштобе, в большой семье, нас было шестеро.");
    expect(queue({ chapters, stories: [born] }, closed("roots-01")).map((g) => g.key)).toEqual(["R1:year"]);
    expect(queue({ chapters, stories: [born] }, closed("roots-01"), { birth_year: 1949 })).toEqual([]);
  });

  it("порядок: пустые пункты, потом имена, потом годы; внутри — по костяку", () => {
    const source = {
      chapters: [row("roots", ["R5", "roots-04"]), row("childhood")],
      stories: [story("s1", "roots-02", "Мама была строгая, но добрая, работала дояркой."), story("s2", "childhood-01", "Дом был саманный, с большим двором.")],
    };
    expect(queue(source, closed("roots-04", "roots-02", "childhood-01")).map((g) => g.key)).toEqual(["R5:empty", "R3:name", "C1:year"]);
  });

  it("слова: тяжёлое и год", () => {
    expect(isHeavyText("Папа погиб под Сталинградом")).toBe(true);
    expect(isHeavyText("Деда раскулачили и сослали")).toBe(true);
    expect(isHeavyText("Овдовела она рано")).toBe(true);
    expect(isHeavyText("Мама работала дояркой, вставала затемно")).toBe(false);
    expect(isHeavyText("Умеренный был человек, спокойный")).toBe(false);
    expect(hasYear("в 1956 году")).toBe(true);
    expect(hasYear("в сорок девятом")).toBe(true);
    expect(hasYear("мне было шесть лет")).toBe(false);
    expect(yearFromAnswer("R1", "В сорок девятом году")).toEqual({ slot: "R1.year", year: 1949 });
    expect(yearFromAnswer("C1", "Где-то с 1956-го")).toEqual({ slot: "C1.years", year: 1956 });
    expect(yearFromAnswer("C1", "Не помню уже")).toBeNull();
  });
});

// ---------------- движок ----------------

type Override = { [S in AiStep]?: (input: AiInput<S>) => AiOutput<S> | Promise<AiOutput<S>> };

function setup(o: { gaps?: boolean; flag?: boolean; packs?: string[]; override?: Override; paywall?: boolean; birthYear?: number | null } = {}) {
  const router = createRouter({ store: new MemoryStore(), mode: () => "mock" });
  const calls: { step: AiStep; input: unknown }[] = [];
  const ai = {
    async run<S extends AiStep>(step: S, input: AiInput<S>, opts?: Parameters<typeof router.run>[2]): Promise<AiOutput<S>> {
      calls.push({ step, input });
      const fn = o.override?.[step] as ((i: AiInput<S>) => AiOutput<S>) | undefined;
      return fn ? fn(input) : router.run(step, input, opts);
    },
  };
  const repo = new MemoryInterviewRepo();
  repo.addFamily("fam", "tok", ["st"]);
  repo.names.set("st", "Байжанова Сәуле Ахметқызы");
  const packs = o.packs ?? GENERAL;
  repo.packs.set("fam", packs);
  repo.cards.set("st", { gender: "f", birthYear: o.birthYear === undefined ? 1949 : o.birthYear });
  repo.paywall = Boolean(o.paywall);
  const flag = o.flag ?? true;
  const interview = createInterview({
    ai,
    repo,
    bank: bankForPacks(packs, "ru", { bookAssembler: flag }),
    bookAssembler: async () => flag,
    ...(o.gaps === false ? {} : { gapQuestions: async () => true }),
  });
  const start = () => interview.startSession({ familyId: "fam", storytellerId: "st", mode: "family", token: "tok" });
  const answer = (id: string, text: string) => interview.submitAnswer(id, { text }, { token: "tok" });
  const state = async (id: string) => (await repo.getSession(id))!.state as SessionState;
  return { interview, repo, calls, start, answer, state };
}

const nextOf = (r: AnswerResult) => (r.type === "nextQuestion" ? r.question : r.type === "blockDone" ? r.nextQuestion : null);
const bridgeOf = (r: AnswerResult) => (r.type === "nextQuestion" || r.type === "blockDone" ? r.bridge : "");

interface Step {
  q: QuestionView;
  bridge: string;
}

/** Пройти интервью, пока `stop` не скажет «хватит»: вопросы по порядку вместе с мостами. */
async function walk(t: ReturnType<typeof setup>, stop: (steps: Step[]) => boolean, reply: (q: QuestionView) => string = () => LONG, max = 60) {
  const s = await t.start();
  const steps: Step[] = [{ q: s.question, bridge: "" }];
  while (!stop(steps) && steps.length < max) {
    const cur = steps.at(-1)!.q;
    let r = await t.answer(s.sessionId, reply(cur));
    for (let i = 0; r.type === "followup" && i < 6; i++) r = await t.answer(s.sessionId, LONG);
    const q = nextOf(r);
    if (!q) break;
    steps.push({ q, bridge: bridgeOf(r) });
  }
  return { steps, sessionId: s.sessionId };
}

/** Модель считает roots-04 (бабушки и дедушки) «уже рассказанным» — вопрос закрыт, а рассказа на него нет. */
const coversGrandparents: Override = {
  next_question: (i) => ({
    questionId: (i.candidateQuestions.find((q) => q.id !== "roots-04") ?? i.candidateQuestions[0]!).id,
    bridge: "",
    alreadyAnswered: ["roots-04"],
  }),
};
const gapOf = (steps: Step[]) => steps.filter((s) => s.q.gap);
const rootsMust = ["roots-01", "roots-06", "roots-02", "roots-03"];

describe("#492 движок: вопрос по пробелу собранной главы", () => {
  it("после обязательных пунктов раздела — вопрос о пустом пункте; «уже отвечено» модели для него не слушаем", async () => {
    const t = setup({ override: coversGrandparents });
    t.repo.chapters.set("st", [row("roots", ["R5", "roots-04"])]);
    const { steps, sessionId } = await walk(t, (s) => s.length >= 7);
    const ids = steps.map((s) => s.q.id);
    // обязательные пункты «Корней» — раньше пробела; пробел — раньше желательных
    expect(ids.slice(0, 4)).toEqual(rootsMust);
    expect(ids[4]).toBe("roots-04");
    expect(steps[4]!.q.gap).toBe("empty");
    expect(steps[4]!.bridge).toContain("вернёмся к главе «Корни»");
    expect(ids[5]).toBe("roots-05");
    expect(steps[5]!.q.gap).toBeUndefined();
    // модель видела пометку «пробел главы» в существующем поле note и единственного кандидата
    const gapCall = t.calls.filter((c) => c.step === "next_question").map((c) => c.input as AiInput<"next_question">).find((i) => i.candidateQuestions.length === 1 && i.candidateQuestions[0]!.id === "roots-04");
    expect(gapCall?.spine?.questions[0]?.note).toContain("пробел главы «Корни»");
    // рассказ записан на вопрос пункта; пробел помечен спрошенным
    const st = await t.state(sessionId);
    expect(st.spine?.asked).toEqual(["R5:empty"]);
    expect(st.spine?.gap_count).toBe(1);
    expect(st.spine?.gap ?? null).toBeNull();
    expect([...t.repo.stories.values()].some((s) => s.question_id === "roots-04" && !s.parent_story_id)).toBe(true);
    expect(st.answered_question_ids).toContain("roots-04");
  });

  it("подфлаг выключен — вопросов по пробелам нет, входы ИИ те же, что без пробелов", async () => {
    const run = async (chapters: boolean) => {
      const t = setup({ gaps: false, override: coversGrandparents });
      if (chapters) t.repo.chapters.set("st", [row("roots", ["R5", "roots-04"])]);
      const { steps, sessionId } = await walk(t, (s) => s.length >= 7);
      return { ids: steps.map((s) => s.q.id), gaps: gapOf(steps).length, inputs: JSON.stringify(t.calls), state: await t.state(sessionId) };
    };
    const a = await run(true);
    const b = await run(false);
    expect(a.gaps).toBe(0);
    expect(a.ids).not.toContain("roots-04");
    expect(a.ids).toEqual(b.ids);
    expect(a.inputs).toBe(b.inputs);
    expect(a.state.spine?.gap_on).toBeUndefined();
    expect(a.state.spine?.asked).toBeUndefined();
  });

  it("глава не собрана — вопроса нет; пока впереди обязательные пункты раздела — тоже", async () => {
    const t = setup({ override: coversGrandparents });
    const none = await walk(t, (s) => s.length >= 7);
    expect(gapOf(none.steps)).toEqual([]);
    const t2 = setup({ override: coversGrandparents });
    t2.repo.chapters.set("st", [row("roots", ["R5", "roots-04"])]);
    const early = await walk(t2, (s) => s.length >= 4);
    expect(early.steps.map((s) => s.q.id)).toEqual(rootsMust);
    expect(gapOf(early.steps)).toEqual([]);
  });

  it(`не больше ${GAPS_PER_SESSION} за сессию; следующая сессия спрашивает остальное и не повторяет заданное`, async () => {
    // kz: обязательных в «Корнях» шесть; модель закрывает три как «уже рассказанные»
    const covered = ["roots-03", "roots-04", "roots-kz-01"];
    const override: Override = {
      next_question: (i) => ({ questionId: (i.candidateQuestions.find((q) => !covered.includes(q.id)) ?? i.candidateQuestions[0]!).id, bridge: "", alreadyAnswered: covered }),
    };
    const t = setup({ packs: KZ, override });
    t.repo.chapters.set("st", [row("roots", ["R4", "roots-03"], ["R5", "roots-04"], ["R6", "roots-kz-01"])]);
    const first = await walk(t, (s) => s.length >= 9);
    expect(gapOf(first.steps).map((s) => s.q.id)).toEqual(["roots-03", "roots-04"]);
    expect((await t.state(first.sessionId)).spine?.gap_count).toBe(2);
    // Сборщик ещё не пересобрал главу — пробелы в базе прежние. Новая сессия о двух заданных не спрашивает; третий пункт
    // в ней снова открыт («уже рассказано» живёт одну сессию) — его задаёт само интервью, первым обязательным вопросом.
    const second = await walk(t, (s) => s.length >= 6);
    expect(second.steps[0]!.q).toMatchObject({ id: "roots-kz-01" });
    expect(second.steps[0]!.q.gap).toBeUndefined();
    expect(gapOf(second.steps)).toEqual([]);
    const ids = second.steps.map((s) => s.q.id);
    expect(ids).not.toContain("roots-03");
    expect(ids).not.toContain("roots-04");
    expect((await t.state(second.sessionId)).spine?.asked).toEqual(["R4:empty", "R5:empty"]);
  });

  it("пробел другой главы: спрашиваем после обязательных пунктов текущей и возвращаемся в неё", async () => {
    const t = setup({ override: coversGrandparents });
    // «Корни» собраны, пока рассказчик уже в «Детстве»
    let assembled = false;
    t.repo.chaptersResolver = () => (assembled ? [row("roots", ["R5", "roots-04"])] : []);
    const { steps } = await walk(t, (s) => {
      if (s.at(-1)!.q.block === "childhood") assembled = true;
      return s.filter((x) => x.q.block === "childhood").length >= 3 && Boolean(gapOf(s).length);
    });
    const i = steps.findIndex((s) => s.q.gap);
    expect(steps[i]!.q.id).toBe("roots-04");
    // до пробела — оба обязательных пункта «Детства»
    const before = steps.slice(0, i).filter((s) => s.q.block === "childhood").map((s) => s.q.id);
    expect(before).toEqual(["childhood-01", "childhood-04"]);
    // после — желательный пункт «Детства» и мост «Продолжим…», а не «Теперь давайте…»
    expect(steps[i + 1]!.q.block).toBe("childhood");
    expect(steps[i + 1]!.bridge).toContain("Продолжим разговор о вашем детстве");
    expect(steps[i + 1]!.bridge).not.toContain("Теперь давайте");
  });

  it("на вопрос по пробелу ответили «потом» или отказом — больше к нему не возвращаемся", async () => {
    const t = setup({ override: coversGrandparents });
    t.repo.chapters.set("st", [row("roots", ["R5", "roots-04"])]);
    const s = await t.start();
    let r: AnswerResult = await t.answer(s.sessionId, LONG);
    const seen: string[] = [s.question.id];
    for (let n = 0; n < 40; n++) {
      for (let i = 0; r.type === "followup" && i < 6; i++) r = await t.answer(s.sessionId, LONG);
      const q = nextOf(r);
      if (!q) break;
      seen.push(q.id);
      r = q.gap ? await t.interview.skip(s.sessionId, "later", { token: "tok" }) : await t.answer(s.sessionId, LONG);
    }
    expect(seen.filter((id) => id === "roots-04")).toHaveLength(1);
    const st = await t.state(s.sessionId);
    expect(st.later_question_ids ?? []).not.toContain("roots-04");
    expect(st.spine?.asked).toEqual(["R5:empty"]);
  });

  it("рассказ о маме без имени (записан раньше) — вопрос об имени, ответ дописан к тому же рассказу, имя в слоте", async () => {
    const t = setup();
    const mom = await t.repo.createStory({ family_id: "fam", storyteller_id: "st", session_id: null, question_id: "roots-02", block: "roots", transcript: "Мама была строгая, но добрая. Работала в колхозе дояркой, вставала затемно." });
    await t.repo.updateStory(mom.id, { status: "ready" });
    t.repo.chapters.set("st", [row("roots")]);
    const { steps, sessionId } = await walk(t, (s) => Boolean(gapOf(s).length) && s.length >= 2 && !s.at(-1)!.q.gap, (q) => (q.gap === "name" ? "Күләш её звали." : LONG));
    const g = gapOf(steps)[0]!;
    expect(g.q).toMatchObject({ id: "roots-02", gap: "name", ru: "А как звали вашу маму?" });
    expect(g.bridge).toContain("уточнить одну деталь");
    // вопрос об имени — после обязательных пунктов «Корней»
    expect(steps.slice(0, steps.indexOf(g)).map((s) => s.q.id)).toEqual(["roots-01", "roots-06", "roots-03", "roots-04"]);
    const saved = (await t.repo.getStory(mom.id))!;
    expect(saved.followups).toEqual([{ question: "А как звали вашу маму?", answer: "Күләш её звали." }]);
    const st = await t.state(sessionId);
    expect(st.spine?.slots?.["R3.name"]).toEqual({ value: "Күләш", sure: true });
    expect(st.spine?.name_asked).toContain("R3");
    expect(st.spine?.asked).toEqual(["R3:name"]);
    // новых рассказов на вопрос о маме не появилось
    expect([...t.repo.stories.values()].filter((s) => s.question_id === "roots-02" && !s.parent_story_id)).toHaveLength(1);
  });

  it("год рождения не назван — вопрос о годе; ответ словами становится годом рождения", async () => {
    const t = setup({ birthYear: null });
    const born = await t.repo.createStory({ family_id: "fam", storyteller_id: "st", session_id: null, question_id: "roots-01", block: "roots", transcript: "Родилась я в Уштобе, в большой семье, нас было шестеро детей." });
    await t.repo.updateStory(born.id, { status: "ready" });
    t.repo.chapters.set("st", [row("roots")]);
    const { steps, sessionId } = await walk(t, (s) => Boolean(gapOf(s).length) && !s.at(-1)!.q.gap, (q) => (q.gap === "year" ? "В сорок девятом году." : LONG));
    expect(gapOf(steps)[0]!.q).toMatchObject({ id: "roots-01", gap: "year", ru: YEAR_ASK.R1!.text });
    const st = await t.state(sessionId);
    expect(st.spine?.birth_year).toBe(1949);
    expect(st.spine?.slots?.["R1.year"]).toEqual({ value: "1949", sure: true });
    expect((await t.repo.getStory(born.id))!.followups?.[0]?.answer).toBe("В сорок девятом году.");
  });

  it("тяжёлые темы не спрашиваем, даже если это единственные пробелы", async () => {
    const t = setup({ override: { next_question: (i) => ({ questionId: i.candidateQuestions[0]!.id, bridge: "" }) } });
    const mom = await t.repo.createStory({ family_id: "fam", storyteller_id: "st", session_id: null, question_id: "roots-02", block: "roots", transcript: "Мама умерла рано, я её почти не помню, растила нас бабушка." });
    await t.repo.updateStory(mom.id, { status: "ready" });
    t.repo.chapters.set("st", [row("roots"), row("hardship", ["H1", "hardship-05"]), row("love", ["L1", "love-01"])]);
    const { steps } = await walk(t, (s) => s.length >= 8);
    expect(gapOf(steps)).toEqual([]);
  });

  it("книга не оплачена — вопросы по пробелам только о бесплатной главе", async () => {
    const t = setup({ paywall: true, override: coversGrandparents });
    t.repo.chapters.set("st", [row("childhood", ["C2", "childhood-04"]), row("roots", ["R5", "roots-04"])]);
    const { steps } = await walk(t, (s) => s.length >= 6);
    expect(gapOf(steps).map((s) => s.q.id)).toEqual(["roots-04"]);
  });
});

/** Ключ ai_cache — ровно как в lib/ai/router.ts: sha256(шаг | версия промпта | вход после схемы). */
async function cacheKey<S extends "next_question" | "completeness">(step: S, input: AiInput<S>): Promise<string> {
  const parsed = inputSchemas[step].parse(input);
  const prompt = await loadPrompt(step, promptVariant(step, parsed as never));
  return sha256(`${step}|${prompt.version}|${stableStringify(parsed)}`);
}

describe("#492 без флага book_assembler — как раньше", () => {
  it("ключи ai_cache next_question и completeness прежние: собранные главы с пробелами и подфлаг ничего не меняют", async () => {
    const run = async (withGaps: boolean) => {
      const t = setup({ flag: false, gaps: withGaps, packs: ["general", "koryo"] });
      if (withGaps) t.repo.chapters.set("st", [row("roots", ["R4", "roots-03"], ["R5", "roots-04"])]);
      const { steps, sessionId } = await walk(t, (s) => s.length >= 6);
      const keys: string[] = [];
      for (const c of t.calls) {
        if (c.step !== "next_question" && c.step !== "completeness") continue;
        // старый промпт (без варианта v2) и ни одного нового поля во входе
        expect(promptVariant(c.step, inputSchemas[c.step].parse(c.input) as never)).toBeUndefined();
        expect(JSON.stringify(c.input)).not.toMatch(/spine|пробел/);
        keys.push(await cacheKey(c.step, c.input as never));
      }
      return { keys, steps, state: await t.state(sessionId) };
    };
    const before = await run(false);
    const after = await run(true);
    expect(after.keys.length).toBeGreaterThan(4);
    expect(after.keys).toEqual(before.keys);
    expect(after.state.spine).toBeUndefined();
    expect(gapOf(after.steps)).toEqual([]);
    // у вопроса нет ни одного нового поля — экран без флага получает то же, что раньше
    for (const s of after.steps) expect(Object.keys(s.q).filter((k) => !["id", "block", "blockTitle", "ru", "ko"].includes(k))).toEqual([]);
    // вход next_question после схемы — тот же набор полей, что до #446 / #492
    const nq = { storytellerName: "А", coveredBlocks: [], recentAnswers: ["x"], candidateQuestions: [{ id: "roots-02", block: "roots" as const, text: "?" }], sameBlock: true };
    expect(Object.keys(inputSchemas.next_question.parse(nq)).sort()).toEqual(["candidateQuestions", "coveredBlocks", "recentAnswers", "sameBlock", "storytellerName"]);
  });
});
