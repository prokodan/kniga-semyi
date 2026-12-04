// #446 (флаг book_assembler): интервью по костяку — логика lib/interview/spine.ts и движок со state.spine.
// Всё в mock (createRouter + MemoryStore) с точечной подменой ответов модели; ключи и база не нужны.
// Главное обещание: флаг выключен — банк v1, входы ИИ и промпты байт в байт как до #446.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { spineFor } from "@/content/questions/spine";
import { promptPath, promptVariant } from "@/lib/ai/prompts";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import { AiUnavailableError, inputSchemas, outputSchemas, type AiInput, type AiOutput, type AiStep } from "@/lib/ai/types";
import { bankForPacks, getQuestionBank } from "./bank";
import { createInterview, type AnswerResult } from "./engine";
import { confirmText, soundUncertain } from "./names";
import type { SessionState } from "./policy";
import { MemoryInterviewRepo } from "./repo";
import {
  FREE_BLOCK,
  absorbAnswer,
  applySlots,
  askable,
  childrenFrom,
  detectHomeWord,
  detectName,
  nameStep,
  noFollowups,
  openSlots,
  parseYear,
  primaryItem,
  questionText,
  recallText,
  spineCandidates,
  topicCues,
  spineGaps,
  type SpineState,
} from "./spine";

type Override = { [S in AiStep]?: (input: AiInput<S>) => AiOutput<S> | Promise<AiOutput<S>> };

const KZ = ["general", "kz"];
const GENERAL = ["general"];
const KORYO = ["general", "koryo"];

function setup(o: { flag?: boolean; packs?: string[]; gender?: "f" | "m" | null; birthYear?: number | null; override?: Override; paywall?: boolean; fewerCalls?: boolean; mode?: "family" | "kiosk" } = {}) {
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
  const packs = o.packs ?? KZ;
  repo.packs.set("fam", packs);
  repo.cards.set("st", { gender: o.gender === undefined ? "f" : o.gender, birthYear: o.birthYear === undefined ? 1949 : o.birthYear });
  repo.paywall = Boolean(o.paywall);
  const flag = o.flag ?? true;
  const interview = createInterview({
    ai,
    repo,
    bank: bankForPacks(packs, "ru", { bookAssembler: flag }),
    bookAssembler: async () => flag,
    ...(o.fewerCalls ? { fewerCalls: async () => true } : {}),
  });
  const start = () => interview.startSession({ familyId: "fam", storytellerId: "st", mode: o.mode ?? "family", token: "tok" });
  const answer = (id: string, text: string) => interview.submitAnswer(id, { text }, { token: "tok" });
  const state = async (id: string) => (await repo.getSession(id))!.state as SessionState;
  return { interview, repo, calls, start, answer, state };
}

const LONG = "Это длинный подробный рассказ о том, как всё было в нашей семье, с именами, годами и местами, чтобы уточнения не понадобились, и ещё несколько слов для длины рассказа.";
const nextOf = (r: AnswerResult) => (r.type === "nextQuestion" ? r.question : r.type === "blockDone" ? r.nextQuestion : null);

/** Пройти интервью длинными ответами, пока не кончится или не выйдет лимит; вернуть id вопросов по порядку. */
async function walk(t: ReturnType<typeof setup>, max = 80, reply: (id: string) => string = () => LONG) {
  const s = await t.start();
  const order: string[] = [];
  let q: { id: string; block: string; ru: string } | null = s.question;
  const texts: Record<string, string> = {};
  while (q && order.length < max) {
    order.push(q.id);
    texts[q.id] = q.ru;
    let r = await t.answer(s.sessionId, reply(q.id));
    for (let i = 0; r.type === "followup" && i < 6; i++) r = await t.answer(s.sessionId, LONG);
    q = nextOf(r);
  }
  return { order, texts, sessionId: s.sessionId };
}

describe("#446 флаг выключен — как до костяка", () => {
  it("банк v1 (тот же объект), в состоянии сессии нет spine, во входах ИИ нет spine, промпты прежние", async () => {
    expect(bankForPacks(null)).toBe(getQuestionBank());
    expect(bankForPacks(KORYO)).toBe(getQuestionBank());
    const t = setup({ flag: false, packs: KZ });
    const s = await t.start();
    expect((await t.state(s.sessionId)).spine).toBeUndefined();
    await t.answer(s.sessionId, LONG);
    expect(t.calls.length).toBeGreaterThan(0);
    for (const c of t.calls) {
      expect(JSON.stringify(c.input)).not.toContain("spine");
      expect(promptVariant(c.step, inputSchemas[c.step].parse(c.input))).toBeUndefined();
    }
    const ids = getQuestionBank().all().map((q) => q.id);
    expect(ids).not.toContain("roots-06");
  });

  it("без spine вход next_question / completeness после схемы — те же ключи, что до #446 (ключ ai_cache не меняется)", () => {
    const nq = { storytellerName: "А", coveredBlocks: [], recentAnswers: ["x"], candidateQuestions: [{ id: "roots-02", block: "roots" as const, text: "?" }], sameBlock: true };
    expect(Object.keys(inputSchemas.next_question.parse(nq)).sort()).toEqual(["candidateQuestions", "coveredBlocks", "recentAnswers", "sameBlock", "storytellerName"]);
    const c = { questionText: "?", block: "roots" as const, minimum: ["кто"], answer: "а", followupsAsked: 0, maxFollowups: 3 };
    expect(Object.keys(inputSchemas.completeness.parse(c)).sort()).toEqual(["answer", "block", "followupsAsked", "maxFollowups", "minimum", "questionText"]);
    expect(promptVariant("completeness", { ...c, next: nq })).toBe("next");
  });

  it("со spine — свои промпты: next_question.v2, completeness.v2, completeness.nextv2 (файлы есть)", () => {
    const spine = { questions: [] };
    expect(promptVariant("next_question", { spine })).toBe("v2");
    expect(promptVariant("completeness", { spine: { slots: [] } })).toBe("v2");
    expect(promptVariant("completeness", { spine: { slots: [] }, next: { spine } })).toBe("nextv2");
    for (const [step, v] of [["next_question", "v2"], ["completeness", "v2"], ["completeness", "nextv2"]] as const) {
      const file = promptPath(step, process.cwd(), v);
      expect(path.basename(file)).toBe(`${step}.${v}.md`);
      expect(readFileSync(file, "utf8")).toContain("spine");
    }
  });

  it("ответ модели без новых полей и с кривыми полями проходит схему", () => {
    const base = { covered: [], missing: [], followup: null, done: true };
    expect(outputSchemas.completeness.parse(base).slots).toBeUndefined();
    expect(outputSchemas.completeness.parse({ ...base, slots: "нет", unsure: { heard: "", guess: "" } })).toMatchObject({ done: true });
    expect(outputSchemas.next_question.parse({ questionId: "a", text: 5 }).text).toBeUndefined();
  });
});

describe("#446 порядок: must → nice, кому какой пункт", () => {
  it("«Корни» у kz: R1, R2 (roots-06), мама, папа, бабушки и дедушки, жеті ата — потом nice", async () => {
    const t = setup({ packs: KZ });
    const { order } = await walk(t, 8);
    expect(order.slice(0, 6)).toEqual(["roots-01", "roots-06", "roots-02", "roots-03", "roots-04", "roots-kz-01"]);
    expect(order.slice(6)).toEqual(["roots-kz-02", "roots-05"]);
  });

  it("в каждой главе все must раньше nice; «Наказ внукам» (must) не теряется за желательными", async () => {
    const t = setup({ packs: GENERAL, gender: "m", birthYear: 1951 });
    const { order } = await walk(t);
    const level = (id: string) => primaryItem(id, GENERAL)?.level ?? "nice";
    const byBlock = new Map<string, string[]>();
    for (const id of order) {
      const b = t.interview.bank.get(id)!.block;
      byBlock.set(b, [...(byBlock.get(b) ?? []), id]);
    }
    for (const ids of byBlock.values()) {
      const firstNice = ids.findIndex((id) => level(id) === "nice");
      if (firstNice >= 0) expect(ids.slice(firstNice).filter((id) => level(id) === "must")).toEqual([]);
    }
    expect(byBlock.get("legacy")!.slice(0, 2)).toEqual(["legacy-06", "legacy-05"]);
    // все must общего банка заданы
    const must = spineFor(GENERAL).filter((i) => i.level === "must").map((i) => i.questions[0]!);
    for (const id of must) expect(order).toContain(id);
  });

  it("армия: мужчине — да; женщине и при неизвестном поле — нет; женщине, которая сама заговорила, — да", () => {
    const bank = bankForPacks(GENERAL, "ru", { bookAssembler: true });
    const army = bank.get("youth-06")!;
    const ctx = (spine: SpineState) => ({ packs: GENERAL, spine });
    expect(askable(army, ctx({ gender: "m" }))).not.toBeNull();
    expect(askable(army, ctx({ gender: "f" }))).toBeNull();
    expect(askable(army, ctx({ gender: null }))).toBeNull();
    expect(askable(army, ctx({ gender: "f", heard: ["army"] }))).not.toBeNull();
    // «если в „Юности“ ещё есть место»: в главе уже 5 историй — не задаём, даже если заговорил сам (#484, решение 01.12)
    expect(askable(army, ctx({ gender: "m" }), 5)).toBeNull();
    expect(askable(army, ctx({ gender: "m", heard: ["army"] }), 4)).not.toBeNull();
    expect(askable(army, ctx({ gender: "m", heard: ["army"] }), 5)).toBeNull();
  });

  it("армия: «после армии…» в рассказе мужчины — вопрос об армии первым из желательных", async () => {
    const t = setup({ packs: GENERAL, gender: "m", birthYear: 1951 });
    const { order } = await walk(t, 30, (id) => (id === "youth-04" ? `После армии поехал в Караганду, на шахту. ${LONG}` : LONG));
    const youth = order.filter((id) => id.startsWith("youth"));
    expect(youth.slice(0, 3)).toEqual(["youth-01", "youth-04", "youth-06"]);
  });

  it("женщине армию не задаём: вопрос засчитан пройденным, глава «Юность» закрывается", async () => {
    const t = setup({ packs: GENERAL, gender: "f" });
    const { order, sessionId } = await walk(t, 20);
    expect(order).not.toContain("youth-06");
    expect((await t.state(sessionId)).covered_question_ids).toContain("youth-06");
  });

  it("ветка «детей нет»: love-04 и внуки не задаём, по детям — без уточнений", async () => {
    const t = setup({ packs: GENERAL });
    const { order, sessionId } = await walk(t, 80, (id) => (id === "love-06" ? "Детей у нас не было." : LONG));
    const st = await t.state(sessionId);
    expect(st.spine!.children).toBe("none");
    expect(order).not.toContain("love-04");
    expect(order).not.toContain("legacy-06");
    // «Детей у нас не было.» — короткий ответ, но уточнения нет
    const story = [...t.repo.stories.values()].find((s) => s.question_id === "love-06")!;
    expect(story.followups).toEqual([]);
    // legacy-03 «по детям» текстом банка не задаём — только в формулировке модели (заглушка её не пишет)
    expect(order).not.toContain("legacy-03");
  });

  it("«детей нет»: legacy-03 задаётся в формулировке модели, без слов про детей в note → без текста банка", () => {
    const bank = bankForPacks(GENERAL, "ru", { bookAssembler: true });
    const ask = askable(bank.get("legacy-03")!, { packs: GENERAL, spine: { children: "none" } })!;
    expect(ask.reword).toBe(true);
    expect(ask.note).toContain("детей нет");
    expect(questionText(ask, null)).toBeNull();
    expect(questionText(ask, "Кем из близких вы гордитесь больше всего?")).toBe("Кем из близких вы гордитесь больше всего?");
    const one = askable(bank.get("love-04")!, { packs: GENERAL, spine: { children: "one" } })!;
    expect(one.note).toContain("единственном числе");
  });

  // #654: сценарий из issue — «детей нет» известно ДО вопроса о детях (из другого ответа), а love-06 всё равно задавался
  it("#654 «детей нет» известно заранее: love-06, love-04, legacy-06 не задаются, уточнений по детям нет", async () => {
    const bank = bankForPacks(GENERAL, "ru", { bookAssembler: true });
    const none = { packs: GENERAL, spine: { children: "none" } as SpineState };
    for (const id of ["love-06", "love-04", "legacy-06"]) {
      expect(bank.get(id), id).toBeDefined();
      expect(askable(bank.get(id)!, none), id).toBeNull();
      expect(askable(bank.get(id)!, { packs: GENERAL, spine: {} }), id).not.toBeNull(); // неизвестно — спрашиваем
      expect(noFollowups(id, none.spine), id).toBe(true);
    }
    // очередь: при любой открытой главе этих вопросов среди кандидатов нет
    for (const block of ["love", "legacy"] as const) {
      const { asks } = spineCandidates(bank, {} as SessionState, none, undefined, block);
      expect(asks.map((a) => a.question.id)).not.toEqual(expect.arrayContaining(["love-06"]));
      for (const id of ["love-06", "love-04", "legacy-06"]) expect(asks.map((a) => a.question.id)).not.toContain(id);
    }
    // пробелы и очередь согласны: L2 и G1 — не пробел
    expect(spineGaps({ packs: GENERAL, spine: none.spine, answered: [] }).map((g) => g.item)).not.toEqual(expect.arrayContaining(["L2"]));
    expect(spineGaps({ packs: GENERAL, spine: none.spine, answered: [] }).map((g) => g.item)).not.toContain("G1");
    // уточнения по слотам детей и внуков проверке полноты не предлагаем — ни в своей главе, ни из других глав
    for (const block of ["roots", "love", "legacy"] as const) {
      const ids = openSlots(GENERAL, block, none.spine).map((x) => x.id);
      expect(ids.filter((x) => /^(L2|L4|G1)\./.test(x)), block).toEqual([]);
    }
    expect(openSlots(GENERAL, "roots", {}).map((x) => x.id)).toContain("L2.names"); // без «детей нет» — как было

    // сквозной проход: «детей у нас не было» сказано в ответе на вопрос о супруге — до вопроса о детях
    const t = setup({ packs: GENERAL });
    const { order } = await walk(t, 60, (id) => (id === "love-01" ? `${LONG} Детей у нас не было.` : LONG));
    expect(order).toContain("love-01");
    expect(order).not.toContain("love-06");
    expect(order).not.toContain("love-04");
    expect(order).not.toContain("legacy-06");
  });

  it("супруг (L1, L5) — бережно: фраза «можно пропустить» в вопросе; отказ — дальше без уточнений", async () => {
    const t = setup({ packs: GENERAL });
    const bank = t.interview.bank;
    const ask = askable(bank.get("love-01")!, { packs: GENERAL, spine: {} })!;
    // #555: пол не указан — нейтрально, без «мужем или женой»
    expect(questionText(ask, null)).toBe("Как вы встретили свою вторую половину? Если не хочется — можно пропустить.");
    expect(questionText(ask, "Как вы встретили Серіка?")).toBe("Как вы встретили Серіка? Если не хочется — можно пропустить.");
    const { texts, order } = await walk(t, 30, (id) => (id === "love-01" ? "Не хочу об этом говорить." : LONG));
    expect(texts["love-01"]).toContain("можно пропустить");
    expect(order).toContain("love-01");
    expect([...t.repo.stories.values()].filter((s) => s.question_id === "love-01" && s.status !== "skipped")).toEqual([]);
  });
});

describe("#446 окна по году рождения", () => {
  const ids = (packs: string[], spine: SpineState) => {
    const bank = bankForPacks(packs, "ru", { bookAssembler: true });
    return bank
      .inBlock("hardship")
      .map((q) => ({ q, a: askable(q, { packs, spine }) }))
      .filter((x) => x.a)
      .map((x) => `${x.q.id}${x.a!.window ? `:${x.a!.window}` : ""}`);
  };

  it("Сәуле, 1949, kz: война — «детство после войны», Желтоқсан и девяностые — своя память, ашаршылық — только если звучало", () => {
    expect(ids(KZ, { birth_year: 1949 })).toEqual(["hardship-01", "hardship-02:postwar_childhood", "hardship-03", "hardship-kz-02:own", "hardship-06:own", "hardship-04", "hardship-05"]);
    expect(ids(KZ, { birth_year: 1949, heard: ["asharshylyk"] })).toContain("hardship-kz-01:family");
  });

  it("Николай, 1951: война — только если уже звучала (память семьи); год неизвестен — как «не застал»", () => {
    expect(ids(GENERAL, { birth_year: 1951 })).not.toContain("hardship-02");
    expect(ids(GENERAL, { birth_year: 1951, heard: ["war"] })).toContain("hardship-02:family");
    expect(ids(GENERAL, { birth_year: null })).toEqual(["hardship-01", "hardship-03", "hardship-04", "hardship-05"]);
    expect(ids(GENERAL, { birth_year: 1930 })).toContain("hardship-02:own");
  });

  it("корё-сарам: 1937 — всем как память семьи (без «тема звучала»), родившимся до 1933 — своя; девяностые — до 1975", () => {
    expect(ids(KORYO, { birth_year: 1947 })).toContain("hardship-03:family");
    expect(ids(KORYO, { birth_year: 1930 })).toContain("hardship-03:own");
    expect(ids(KORYO, { birth_year: 1980 })).not.toContain("hardship-06");
    // не корё-сарам: «переезд» — обычный вопрос без окна
    expect(ids(GENERAL, { birth_year: 1980 })).toContain("hardship-03");
  });

  it("память семьи и послевоенное детство — пометкой для формулировки вопроса", () => {
    const bank = bankForPacks(KZ, "ru", { bookAssembler: true });
    expect(askable(bank.get("hardship-02")!, { packs: KZ, spine: { birth_year: 1949 } })!.note).toContain("детство после войны");
    expect(askable(bank.get("hardship-kz-01")!, { packs: KZ, spine: { birth_year: 1949, heard: ["asharshylyk"] } })!.note).toContain("память семьи");
  });

  it("что звучало: фронт и қара қағаз — война; «в тридцатые» в «Корнях» — ашаршылық; год рождения — из ответа на R1", () => {
    const s: SpineState = {};
    absorbAnswer(s, "Родилась я в Үштөбе, весной, в сорок девятом году.", { id: "roots-01", block: "roots" });
    expect(s.birth_year).toBe(1949);
    absorbAnswer(s, "Ата на войне погиб. В сорок третьем пришёл қара қағаз.", { id: "roots-04", block: "roots" });
    absorbAnswer(s, "Әже с Балқаша приехала, в тридцатые ещё.", { id: "roots-04", block: "roots" });
    expect(s.heard).toEqual(["war", "asharshylyk"]);
    const later: SpineState = {};
    absorbAnswer(later, "В тридцатые тут завод строили.", { id: "work-01", block: "work" });
    expect(later.heard).toBeUndefined();
    expect(parseYear("В пятьдесят первом, в январе, в мороз сорок градусов.")).toBe(1951);
    expect(parseYear("В сорок лет я уже бабушкой стала.")).toBeNull();
    expect(parseYear("в 1947 году")).toBe(1947);
  });
});

describe("#446 слоты и правило имён", () => {
  it("только «апа» — один явный вопрос «Вы называли её апа, а как её звали по имени?»; имя из ответа — в слот; больше не спрашиваем", async () => {
    const t = setup({ packs: KZ });
    const s = await t.start();
    let r = await t.answer(s.sessionId, LONG); // roots-01
    r = await t.answer(s.sessionId, LONG); // roots-06
    expect(nextOf(r)!.id).toBe("roots-02");
    r = await t.answer(s.sessionId, `Апам строгая была, но тёплая. В пять утра уже на ферму, дояркой работала, а вечером бауырсақ жарила на всю улицу. ${LONG}`);
    expect(r).toMatchObject({ type: "followup", text: "Вы называли её апа, а как её звали по имени?" });
    r = await t.answer(s.sessionId, "Күләш. Но мы её только апа называли.");
    expect(r.type).not.toBe("followup");
    const st = await t.state(s.sessionId);
    expect(st.spine!.slots!["R3.name"]).toEqual({ value: "Күләш", sure: true });
    expect(st.spine!.slots!["R3.home_name"]).toEqual({ value: "апа", sure: true });
    expect(st.spine!.name_asked).toEqual(["R3"]);
    const story = [...t.repo.stories.values()].find((x) => x.question_id === "roots-02")!;
    expect(story.followups.map((f) => f.question)).toEqual(["Вы называли её апа, а как её звали по имени?"]);
  });

  it("имя не назвали и на явный вопрос — второй раз не спрашиваем («не давить»)", async () => {
    const t = setup({ packs: GENERAL });
    const s = await t.start();
    await t.answer(s.sessionId, LONG);
    await t.answer(s.sessionId, LONG);
    let r = await t.answer(s.sessionId, `Мать у меня серьёзная была, бухгалтер всё-таки. ${LONG}`);
    expect(r).toMatchObject({ type: "followup", text: "А как звали вашу маму?" });
    r = await t.answer(s.sessionId, "Да не помню я уже, давно это было, столько лет прошло с тех пор, вы уж простите меня, старого.");
    expect(r.type === "followup" && /звали/.test(r.text)).toBe(false);
  });

  it("ясное имя из ответа (слоты модели) — не спрашиваем, а вплетаем в следующий вопрос; о маме и папе — разные вопросы", async () => {
    let seen: AiInput<"next_question"> | null = null;
    const t = setup({
      packs: KZ,
      override: {
        completeness: (i) => ({
          covered: i.minimum,
          missing: [],
          followup: null,
          done: true,
          offTopicBlock: null,
          slots: /Күләш/.test(i.answer) ? [{ id: "R3.name", value: "Күләш", sure: true }, { id: "R3.home_name", value: "апа", sure: true }] : [],
        }),
        next_question: (i) => {
          seen = i;
          const q = i.candidateQuestions[0]!;
          const known = i.spine?.questions.find((x) => x.id === q.id)?.known ?? [];
          const name = known.find((k) => k.startsWith("имя"))?.split(": ")[1];
          return { questionId: q.id, bridge: "Спасибо.", text: name ? `А чем занималась ваша мама, ${name}-апа?` : undefined };
        },
      },
    });
    const s = await t.start();
    // имя мамы звучит уже в ответе о семье (до вопроса о маме) — слот заполняется из любого ответа
    await t.answer(s.sessionId, LONG);
    const r = await t.answer(s.sessionId, `Нас трое было, а маму нашу, апа, Күләш звали. ${LONG}`);
    expect(nextOf(r)).toMatchObject({ id: "roots-02", ru: "А чем занималась ваша мама, Күләш-апа?" });
    expect(seen!.spine!.gender).toBe("f");
    expect(seen!.spine!.questions.every((q) => q.level === "must")).toBe(true);
    const mom = seen!.spine!.questions.find((q) => q.id === "roots-02")!;
    expect(mom.known).toEqual(["имя мамы: Күләш", "как звали дома (мамы): апа"]);
    expect(mom.empty).not.toContain("имя мамы");
    // после ответа о маме имя уже есть — уточнения об имени нет
    const after = await t.answer(s.sessionId, `Она дояркой работала. ${LONG}`);
    expect(after.type).not.toBe("followup");
    // формулировка сохранена для продолжения сессии на другом устройстве
    expect((await t.state(s.sessionId)).spine!.question_text).toBe(nextOf(after)!.ru);
  });

  it("неуверенное имя (sure = false) — один переспрос «Правильно ли я поняла: …?»; ответ исправляет слот и рассказ", async () => {
    const t = setup({
      packs: KZ,
      override: {
        completeness: (i) => ({
          covered: i.minimum,
          missing: [],
          followup: null,
          done: true,
          offTopicBlock: null,
          slots: /Кулаш/.test(i.answer) ? [{ id: "R3.name", value: "Кулаш", sure: false }] : [],
        }),
      },
    });
    const s = await t.start();
    await t.answer(s.sessionId, LONG);
    await t.answer(s.sessionId, LONG);
    let r = await t.answer(s.sessionId, `Маму звали Кулаш, она дояркой работала. ${LONG}`);
    expect(r).toMatchObject({ type: "followup", text: "Правильно ли я поняла: Кулаш? Если не так — поправьте меня." });
    r = await t.answer(s.sessionId, "Нет, Күләш.");
    expect(r.type).not.toBe("followup");
    const st = await t.state(s.sessionId);
    expect(st.spine!.slots!["R3.name"]).toEqual({ value: "Күләш", sure: true });
    expect(st.spine!.name_confirmed).toEqual(["R3"]);
    const story = [...t.repo.stories.values()].find((x) => x.question_id === "roots-02")!;
    expect(story.transcript).toContain("Маму звали Күләш");
  });

  it("имя, подтверждённое семьёй в словаре, не переспрашиваем", () => {
    const item = primaryItem("roots-02", KZ)!;
    const spine: SpineState = { slots: { "R3.name": { value: "Кулаш", sure: false } } };
    expect(nameStep(item, spine)?.kind).toBe("confirm");
    expect(nameStep(item, spine, ["Кулаш"])).toBeNull();
    expect(nameStep(item, { slots: { "R3.home_name": { value: "апа", sure: true } } }, ["Күләш"])?.text).toBe("Вы называли её апа, а как её звали по имени?");
    expect(nameStep(primaryItem("love-01", KZ)!, { gender: "f" })?.text).toBe("А как звали вашего мужа?");
    expect(nameStep(primaryItem("love-01", KZ)!, { gender: "m" })?.text).toBe("А как звали вашу жену?");
    expect(nameStep(primaryItem("roots-01", KZ), {})).toBeNull();
  });

  it("«апа / көке / аппади / омани» — не имя: в слот-имя не попадает, уходит в «как звали дома»", () => {
    const spine: SpineState = {};
    applySlots(spine, [{ id: "R3.name", value: "апа" }, { id: "R4.name", value: "Көке" }, { id: "R1.place", value: "Үштөбе" }, { id: "X9.none", value: "?" }], KZ);
    expect(spine.slots).toEqual({ "R3.home_name": { value: "апа", sure: true }, "R4.home_name": { value: "Көке", sure: true }, "R1.place": { value: "Үштөбе", sure: true } });
    // уверенное значение не перетирается другим
    applySlots(spine, [{ id: "R1.place", value: "Талдықорған" }], KZ);
    expect(spine.slots!["R1.place"]!.value).toBe("Үштөбе");
    expect(detectHomeWord("Апам строгая была")).toBe("апа");
    expect(detectHomeWord("Аппади всегда на чеках")).toBe("аппади");
    // прогон 02.12: в ответе о маме упомянут и папа — берём обращение того, о ком пункт
    expect(detectHomeWord("Отец у нас, аппади, работал в колхозе. Мама, омани, делала кукси.", "mother")).toBe("омани");
    expect(detectHomeWord("Отец у нас, аппади, работал в колхозе. Мама, омани, делала кукси.", "father")).toBe("аппади");
    expect(detectHomeWord("Көке на полуторке работал.", "mother")).toBeNull();
    expect(detectHomeWord("Мать у меня серьёзная была")).toBeNull();
    expect(detectName("Ахмет Жақсыбекұлы.", true)).toBe("Ахмет Жақсыбекұлы");
    expect(detectName("Летом шестьдесят девятого, я на четвёртом курсе была.", true)).toBeNull();
    expect(detectName("Күләш-апа всё умела", false)).toBe("Күләш");
    expect(detectName("Ербол везде за мной ходил", false)).toBeNull();
    expect(childrenFrom("У тёти детей не было", false)).toBeNull();
    expect(childrenFrom("Один сын у нас", false)).toBe("one");
  });

  it("модель спрашивает имя сама — движок уточнение не дублирует (имя уже спросили явно)", async () => {
    const t = setup({
      packs: GENERAL,
      override: {
        completeness: () => ({ covered: [], missing: ["имя"], followup: "А как её звали?", done: false, offTopicBlock: null, slots: [] }),
      },
    });
    const s = await t.start();
    let r = await t.answer(s.sessionId, LONG);
    for (let i = 0; r.type === "followup" && i < 5; i++) r = await t.answer(s.sessionId, LONG);
    r = await t.answer(s.sessionId, LONG);
    for (let i = 0; r.type === "followup" && i < 5; i++) r = await t.answer(s.sessionId, LONG);
    expect(nextOf(r)!.id).toBe("roots-02");
    r = await t.answer(s.sessionId, `Мать серьёзная была. ${LONG}`);
    expect(r).toMatchObject({ type: "followup", text: "А как звали вашу маму?" });
    r = await t.answer(s.sessionId, "Не знаю, что и сказать вам на это, давно всё было, много лет прошло, уже и не вспомнить сейчас.");
    // модель снова предлагает «А как её звали?» — не задаём второй раз
    expect(r.type === "followup" && /звали/.test(r.text)).toBe(false);
  });

  it("#432: «из-под Томбора» — один переспрос места по звучанию; «Алатауы» и слова семьи не трогаем", async () => {
    expect(soundUncertain("Они из-под Томбора, переселенцы.", ["Тамбов", "Саратов"])).toEqual({ heard: "Томбора", guess: "Тамбова" });
    expect(soundUncertain("Жили у гор, Алатауы видно было.", ["Алма-Ата", "Алматы", "Тамбов"])).toBeNull();
    expect(soundUncertain("Потом в Саратове учился.", ["Саратов"])).toBeNull();
    const t = setup({ packs: GENERAL, gender: "m", birthYear: 1951 });
    const s = await t.start();
    const r = await t.answer(s.sessionId, `Дед с бабкой из-под Томбора, переселенцы, ещё до революции приехали за землёй. ${LONG}`);
    expect(r).toMatchObject({ type: "followup", text: "Правильно ли я поняла: из-под Тамбова? Если не так — поправьте меня." });
    await t.answer(s.sessionId, "Да, из-под Тамбова.");
    expect([...t.repo.stories.values()][0]!.transcript).toContain("из-под Тамбова");
  });

  it("#432: переспрос от модели (unsure) — один раз на историю, обычные слова не переспрашиваем", async () => {
    let n = 0;
    const t = setup({
      packs: GENERAL,
      override: {
        completeness: (i) => ({ covered: i.minimum, missing: [], followup: null, done: true, offTopicBlock: null, unsure: n++ < 5 ? { heard: "Покрофке", guess: "Покровке" } : null }),
      },
    });
    const s = await t.start();
    let r = await t.answer(s.sessionId, `Родился я в Покрофке, на Алтае. ${LONG}`);
    expect(r).toMatchObject({ type: "followup", text: "Правильно ли я поняла: в Покровке? Если не так — поправьте меня." });
    r = await t.answer(s.sessionId, "Да.");
    expect(r.type).not.toBe("followup");
    expect([...t.repo.stories.values()][0]!.transcript).toContain("в Покровке");
  });

  it("проверка полноты получает слоты главы, известное и рассказы других глав; короткий ответ идёт к модели, а не в шаблон", async () => {
    const t = setup({ packs: KZ, fewerCalls: true });
    const s = await t.start();
    await t.answer(s.sessionId, `Родилась я в Үштөбе. ${LONG}`);
    const first = t.calls.find((c) => c.step === "completeness")!.input as AiInput<"completeness">;
    expect(first.spine!.slots.map((x) => x.id)).toEqual(expect.arrayContaining(["R1.place", "R3.name", "R4.name", "L1.name"]));
    // QA-аудит 04.12, п. 1.3: год рождения из анкеты (1949) — известное, слот R1.year проверке полноты не открыт
    expect(first.spine!.slots.map((x) => x.id)).not.toContain("R1.year");
    expect(first.spine!.known).toContain("Анкета: год рождения — 1949");
    expect(first.spine!.gender).toBe("f");
    expect(first.next!.spine!.questions.map((q) => q.id)).toEqual(["roots-06", "roots-02", "roots-03", "roots-04", "roots-kz-01"]);
    const before = t.calls.length;
    await t.answer(s.sessionId, "Трое нас было.");
    const short = t.calls.slice(before).filter((c) => c.step === "completeness");
    expect(short).toHaveLength(1); // с флагом lang_kk без костяка короткий ответ шёл бы в шаблон без ИИ (#105 п. 2)
    expect((short[0]!.input as AiInput<"completeness">).earlierAnswers?.[0]).toContain("Үштөбе");
  });
});

describe("#446 рецепт и проверка слотов", () => {
  it("#419: рецепт — хотя бы одно уточнение о том, как готовили, даже если модель сочла ответ полным", async () => {
    const t = setup({
      packs: GENERAL,
      override: { completeness: (i) => ({ covered: i.minimum, missing: [], followup: null, done: true, offTopicBlock: null }) },
    });
    const seen: Record<string, string[]> = {};
    const s = await t.start();
    let q: { id: string } | null = s.question;
    for (let n = 0; q && n < 60; n++) {
      const id: string = q.id;
      let r = await t.answer(s.sessionId, LONG);
      for (let i = 0; r.type === "followup" && i < 4; i++) {
        seen[id] = [...(seen[id] ?? []), r.text];
        r = await t.answer(s.sessionId, LONG);
      }
      q = nextOf(r);
    }
    expect(seen["traditions-02"]).toEqual(["А как это готовили — что сначала, что потом?"]);
    // у остальных вопросов без имён близких уточнений нет: модель сказала «полно»
    expect(Object.keys(seen).filter((id) => !["roots-02", "roots-03", "love-01", "traditions-02"].includes(id))).toEqual([]);
  });

  it("слот записываем, только если он из этого ответа; «когда» — только с годом", () => {
    const spine: SpineState = {};
    const answer = "В столовой шахты, сто человек, вся бригада. Мать с Алтая три дня на поезде ехала с чемоданом пельменей.";
    applySlots(
      spine,
      [
        { id: "L3.when", value: "три дня ехала мать" }, // не год
        { id: "L3.where", value: "столовая шахты" },
        { id: "L1.name", value: "Галина" }, // в ответе не звучало — из прошлых глав
        { id: "L3.custom", value: "пельмени" },
      ],
      GENERAL,
      answer,
    );
    expect(Object.keys(spine.slots ?? {}).sort()).toEqual(["L3.custom", "L3.where"]);
    // год модель может записать цифрами («в мае семьдесят пятого» → «май 1975») — с ответом по словам не сверяем
    applySlots(spine, [{ id: "L3.when", value: "май 1975" }], GENERAL, "В мае семьдесят пятого.");
    expect(spine.slots!["L3.when"]!.value).toBe("май 1975");
  });
});

describe("#446 формулировка вопроса", () => {
  it("«меньше вызовов»: формулировка приходит вместе с проверкой полноты — отдельного next_question нет", async () => {
    const t = setup({
      packs: GENERAL,
      fewerCalls: true,
      override: {
        completeness: (i) => ({
          covered: i.minimum,
          missing: [],
          followup: null,
          done: true,
          offTopicBlock: null,
          next: i.next ? { questionId: i.next.candidateQuestions[0]!.id, bridge: "Спасибо.", text: "Сколько вас было у родителей и как звали братьев и сестёр?" } : undefined,
        }),
      },
    });
    const s = await t.start();
    const r = await t.answer(s.sessionId, LONG);
    expect(nextOf(r)).toMatchObject({ id: "roots-06", ru: "Сколько вас было у родителей и как звали братьев и сестёр?" });
    expect(t.calls.filter((c) => c.step === "next_question")).toHaveLength(0);
    // продолженная сессия (другое устройство) показывает ту же формулировку
    t.repo.resume = true;
    const again = await t.start();
    expect(again).toMatchObject({ resumed: true, question: { id: "roots-06", ru: "Сколько вас было у родителей и как звали братьев и сестёр?" } });
  });

  it("кривая формулировка модели — вопрос банка; ИИ недоступен — порядок костяка и текст банка", async () => {
    const bad = setup({ packs: GENERAL, override: { next_question: (i) => ({ questionId: i.candidateQuestions[0]!.id, bridge: "", text: "{\"questionId\": 1}" }) } });
    const s = await bad.start();
    const r = await bad.answer(s.sessionId, LONG);
    expect(nextOf(r)!.ru).toBe(bad.interview.bank.get("roots-06")!.ru);

    const down = setup({
      packs: GENERAL,
      override: {
        next_question: () => {
          throw new AiUnavailableError("next_question", []);
        },
        completeness: () => {
          throw new AiUnavailableError("completeness", []);
        },
      },
    });
    const { order, texts } = await walk(down, 6);
    expect(order).toEqual(["roots-01", "roots-06", "roots-02", "roots-03", "roots-04", "roots-05"]);
    expect(texts["roots-02"]).toBe(down.interview.bank.get("roots-02")!.ru);
  });
});

describe("#446 пробелы (пустые must)", () => {
  it("нет рассказа / пропущен / нет имени; kz добавляет R6 и T4; «детей нет» — дети и внуки не пробел", () => {
    const gaps = spineGaps({ packs: KZ, answered: ["roots-01", "roots-06", "roots-02", "roots-03"], skipped: ["roots-04"], spine: { slots: { "R4.name": { value: "Ахмет", sure: true }, "R3.home_name": { value: "апа", sure: true } } }, blocks: ["roots"] });
    expect(gaps.map((g) => `${g.item}:${g.reason}`)).toEqual(["R3:нет имени", "R5:пропущен", "R6:нет рассказа"]);
    const all = spineGaps({ packs: GENERAL, answered: [] });
    expect(all).toHaveLength(18);
    const none = spineGaps({ packs: GENERAL, answered: [], spine: { children: "none" } });
    expect(none.map((g) => g.item)).not.toContain("L2");
    expect(none.map((g) => g.item)).not.toContain("G1");
    expect(spineGaps({ packs: KZ, answered: [] }).map((g) => g.item)).toEqual(expect.arrayContaining(["R6", "T4"]));
  });
});

describe("#446 бесплатная глава «Корни» → демо-оплата", () => {
  it("после must-пунктов — предложение книги один раз, желательные вопросы «Корней» остаются; дальше — экран оплаты", async () => {
    const t = setup({ packs: GENERAL, paywall: true });
    const s = await t.start();
    const results: AnswerResult[] = [];
    let r: AnswerResult = await t.answer(s.sessionId, LONG);
    results.push(r);
    for (let i = 0; i < 12 && !(r.type === "blockDone" && r.paywall); i++) {
      r = await t.answer(s.sessionId, LONG);
      for (let k = 0; r.type === "followup" && k < 5; k++) r = await t.answer(s.sessionId, LONG);
      results.push(r);
    }
    const offers = results.filter((x) => (x.type === "nextQuestion" || x.type === "blockDone") && x.offer);
    expect(offers).toHaveLength(1);
    expect(nextOf(offers[0]!)!.id).toBe("roots-05"); // must R1–R5 позади, остался желательный вопрос «Корней»
    expect(r).toMatchObject({ type: "blockDone", block: FREE_BLOCK, nextQuestion: null, paywall: { kind: "book" } });
    const st = await t.state(s.sessionId);
    expect(st.spine).toMatchObject({ locked: true, offer_shown: true });
    expect(st.current_question_id).toBe("childhood-01");
    expect(st.finished).toBeFalsy();

    // без оплаты: ответы не принимаются, новая попытка начать — тот же экран (сессия продолжается, а не заводится новая)
    t.repo.resume = true;
    expect(await t.answer(s.sessionId, LONG)).toMatchObject({ type: "blockDone", paywall: { kind: "book" } });
    const again = await t.start();
    expect(again).toMatchObject({ sessionId: s.sessionId, paywall: { kind: "book" } });
    expect(t.repo.stories.size).toBe(6);

    // демо-оплата → продолжаем с первого вопроса «Детства»
    t.repo.paid.add("fam");
    const paid = await t.start();
    expect(paid.paywall).toBeUndefined();
    expect(paid).toMatchObject({ sessionId: s.sessionId, resumed: true, question: { id: "childhood-01" } });
    expect(paid.bridge).toContain("детстве");
    const next = await t.answer(s.sessionId, LONG);
    expect(nextOf(next)!.block).toBe("childhood");
  });

  it("оплаченная книга — без предложения и без стены; киоск АКНЦ — без ограничения", async () => {
    const paid = setup({ packs: GENERAL, paywall: true });
    paid.repo.paid.add("fam");
    const a = await walk(paid, 9);
    expect(a.order[6]).toBe("childhood-01");
    const kiosk = setup({ packs: GENERAL, paywall: true, mode: "kiosk" });
    const b = await walk(kiosk, 9);
    expect(b.order[6]).toBe("childhood-01");
    expect((await kiosk.state(b.sessionId)).spine!.paywall).toBe(false);
  });

  it("новая сессия неоплаченной семьи, у которой «Корни» уже записаны, — сразу экран оплаты", async () => {
    const t = setup({ packs: GENERAL, paywall: true });
    for (const id of ["roots-01", "roots-06", "roots-02", "roots-03", "roots-04", "roots-05"]) {
      await t.repo.createStory({ family_id: "fam", storyteller_id: "st", session_id: null, question_id: id, block: "roots", transcript: LONG });
    }
    const s = await t.start();
    expect(s.paywall).toMatchObject({ kind: "book" });
    expect(s.question.block).toBe("childhood");
  });

  it("без флага ограничения нет", async () => {
    const t = setup({ flag: false, packs: GENERAL, paywall: true });
    const { order } = await walk(t, 8);
    expect(order[5]).toBe("childhood-01");
  });
});

describe("#446 костяк между сессиями", () => {
  it("новая сессия берёт слоты, детей и темы прошлой — уже известное имя не спрашивает", async () => {
    const t = setup({ packs: KZ });
    const s = await t.start();
    await t.answer(s.sessionId, LONG);
    await t.answer(s.sessionId, LONG);
    await t.answer(s.sessionId, `Апам строгая была. ${LONG}`);
    await t.answer(s.sessionId, "Күләш.");
    const s2 = await t.start();
    expect(s2.sessionId).not.toBe(s.sessionId);
    const st = await t.state(s2.sessionId);
    expect(st.spine!.slots!["R3.name"]!.value).toBe("Күләш");
    expect(st.spine!.name_asked).toEqual(["R3"]);
    expect(s2.question.id).toBe("roots-03");
  });

  it("кандидаты без изменений состояния: spineCandidates — чистая функция", () => {
    const bank = bankForPacks(GENERAL, "ru", { bookAssembler: true });
    const state: SessionState = { answered_question_ids: [], spine: { gender: "f" } };
    const snapshot = JSON.stringify(state);
    const r = spineCandidates(bank, state, { packs: GENERAL, spine: state.spine! });
    expect(r.asks.map((a) => a.question.id)).toEqual(["roots-01", "roots-06", "roots-02", "roots-03", "roots-04"]);
    expect(JSON.stringify(state)).toBe(snapshot);
  });
});

describe("#486 «тема звучала» по смыслу — уточняем, а не спрашиваем заново", () => {
  it("словарь смысла: «с войны с осколком», «на войне», трудармия, 1937, девяностые; Афган и «в сорок пять лет» — нет", () => {
    const topics = (t: string, b?: "roots" | "work") => topicCues(t, b).map((x) => x.topic);
    expect(topicCues("Отец с войны с осколком в ноге пришёл, хромал всю жизнь. Трактор знал как свои пять пальцев.")).toEqual([
      { topic: "war", cue: "Отец с войны с осколком в ноге пришёл, хромал всю жизнь" },
    ]);
    expect(topics("Аппади в трудармии был, на шахте.")).toEqual(["war"]);
    expect(topics("Дед в тылу работал, в кузнице.")).toEqual(["war"]);
    expect(topics("Брат в Афгане воевал, вернулся седой.")).toEqual([]);
    expect(topics("В сорок пять лет я стала бабушкой.")).toEqual([]);
    expect(topics("Нас в тридцать седьмом в вагонах с Дальнего Востока привезли.")).toEqual(["deportation_1937"]);
    expect(topics("В девяносто первом шахту закрыли.")).toEqual(["nineties"]);
    expect(topics("Мне девяносто лет скоро.")).toEqual([]);
    // ашаршылық: «тридцатые» — только в «Корнях», явное слово — в любой главе
    expect(topics("Әже с Балқаша приехала, в тридцатые ещё.", "roots")).toEqual(["asharshylyk"]);
    expect(topics("В тридцатые тут завод строили.", "work")).toEqual([]);
    expect(topics("Ашаршылық кезінде көп адам қырылды.", "work")).toEqual(["asharshylyk"]);
  });

  it("война звучала → hardship-02 — уточнение с цитатой (без ИИ), пометка для модели; модель спросила заново — берём уточнение", () => {
    const bank = bankForPacks(GENERAL, "ru", { bookAssembler: true });
    const spine: SpineState = { birth_year: 1951 };
    absorbAnswer(spine, "Отец с войны с осколком в ноге пришёл, хромал всю жизнь.", { id: "roots-03", block: "roots" });
    const ask = askable(bank.get("hardship-02")!, { packs: GENERAL, spine })!;
    expect(ask.window).toBe("family");
    expect(ask.recall).toEqual({ topic: "war", cue: "Отец с войны с осколком в ноге пришёл, хромал всю жизнь" });
    expect(ask.note).toContain("не задавайте вопрос заново");
    expect(recallText(ask)).toBe("Вы рассказывали: «Отец с войны с осколком в ноге пришёл, хромал всю жизнь». Что ещё об этом рассказывали в семье?");
    expect(questionText(ask, "Как жила ваша семья в войну или сразу после неё?")).toContain("Вы рассказывали: «Отец с войны");
    const model = "Вы упоминали, что отец вернулся с войны с осколком. Что рассказывали о тех годах в семье?";
    expect(questionText(ask, model)).toBe(`${model} ${ask.gentle}`);
    // застал сам — тот же принцип, другой хвост; без цитаты (тема из facts) — «Вы уже вспоминали о войне»
    const own = askable(bank.get("hardship-02")!, { packs: GENERAL, spine: { birth_year: 1935, heard: ["war"] } })!;
    expect(recallText(own)).toBe("Вы уже вспоминали о войне. Расскажите об этом подробнее — что вы сами помните о тех годах?");
  });

  it("новая сессия знает темы прошлых рассказов и facts глав (и записанных без флага)", async () => {
    const t = setup({ packs: GENERAL, gender: "m", birthYear: 1951 });
    const told = await t.repo.createStory({ family_id: "fam", storyteller_id: "st", session_id: "old", question_id: "roots-03", block: "roots", transcript: "Отец с войны с осколком в ноге пришёл." });
    void told;
    const s = await t.start();
    const st = await t.state(s.sessionId);
    expect(st.spine!.heard).toContain("war");
    expect(st.spine!.heard_cue!.war).toBe("Отец с войны с осколком в ноге пришёл");

    const f = setup({ packs: KORYO, gender: "f", birthYear: 1950 });
    const old = await f.repo.createStory({ family_id: "fam", storyteller_id: "st", session_id: "old", question_id: "roots-04", block: "roots", transcript: "Жили бедно." });
    await f.repo.updateStory(old.id, { status: "ready" });
    f.repo.stories.get(old.id)!.facts = [{ type: "event", value: "Депортация корейцев с Дальнего Востока", year: 1937 }];
    const s2 = await f.start();
    const st2 = await f.state(s2.sessionId);
    expect(st2.spine!.heard).toContain("deportation_1937");
    expect(st2.spine!.heard_cue?.deportation_1937).toBeUndefined();
  });
});

describe("#432 мягкий переспрос места — один раз за сессию", () => {
  it("с предлогом, как сказал рассказчик, и с разрешением поправить", () => {
    expect(confirmText("Они из-под Томбора, переселенцы.", { heard: "Томбора", guess: "Тамбова" })).toBe("Правильно ли я поняла: из-под Тамбова? Если не так — поправьте меня.");
    expect(confirmText("Томбор — так называли.", { heard: "Томбор", guess: "Тамбов" })).toBe("Правильно ли я поняла: Тамбов? Если не так — поправьте меня.");
  });

  it("то же место в следующем рассказе не переспрашиваем; «не помню» — без нажима, разговор идёт дальше", async () => {
    const t = setup({ packs: GENERAL, gender: "m", birthYear: 1951 });
    const s = await t.start();
    let r = await t.answer(s.sessionId, `Дед с бабкой из-под Томбора, переселенцы. ${LONG}`);
    expect(r).toMatchObject({ type: "followup", text: "Правильно ли я поняла: из-под Тамбова? Если не так — поправьте меня." });
    r = await t.answer(s.sessionId, "Не помню уже точно.");
    expect(r.type === "followup" && /Правильно ли/.test(r.text)).toBe(false);
    for (let i = 0; r.type === "followup" && i < 5; i++) r = await t.answer(s.sessionId, LONG);
    r = await t.answer(s.sessionId, `Мать тоже из-под Томбора была. ${LONG}`);
    expect(r.type === "followup" && /Правильно ли/.test(r.text)).toBe(false);
    expect((await t.state(s.sessionId)).spine!.unsure_asked).toEqual(["тамбов"]);
  });
});

describe("#485 формулировка вопроса хранится с историей", () => {
  it("основной рассказ получает question_text = то, что прозвучало; без флага поля нет", async () => {
    const t = setup({ packs: KORYO });
    const s = await t.start();
    await t.answer(s.sessionId, LONG);
    const story = [...t.repo.stories.values()][0]!;
    expect(story.question_text).toBe(s.question.ru);

    const off = setup({ packs: KORYO, flag: false });
    const s0 = await off.start();
    await off.answer(s0.sessionId, LONG);
    expect([...off.repo.stories.values()][0]!.question_text).toBeUndefined();
  });

  it("формулировка модели: на экране и в истории она, корейская строка — перевод банка по смыслу (koGist)", async () => {
    const text = "А как звали вашего первого учителя, Анна Петровна вас учила?";
    const t = setup({
      packs: KORYO,
      override: { next_question: (i) => ({ questionId: i.candidateQuestions[0]!.id, bridge: "", alreadyAnswered: [], text }) },
    });
    const s = await t.start();
    expect(s.question.koGist).toBeUndefined();
    let r = await t.answer(s.sessionId, LONG);
    for (let i = 0; r.type === "followup" && i < 5; i++) r = await t.answer(s.sessionId, LONG);
    const q = nextOf(r)!;
    expect(q.ru).toBe(text);
    expect(q.ko).toBeTruthy();
    expect(q.koGist).toBe(true);
    r = await t.answer(s.sessionId, LONG);
    const second = [...t.repo.stories.values()].find((x) => x.question_id === q.id)!;
    expect(second.question_text).toBe(text);
  });
});
