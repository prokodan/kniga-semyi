// #553 (флаг book_assembler): строка под вопросом — перевод формулировки модели, а не вопроса банка со знаком «≈».
import { describe, expect, it } from "vitest";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import { AiUnavailableError, inputSchemas, type AiInput, type AiOutput, type AiStep } from "@/lib/ai/types";
import { bankForPacks } from "./bank";
import { createInterview, type AnswerResult } from "./engine";
import { lineInput, lineOk, namesInText } from "./question-line";
import { MemoryInterviewRepo } from "./repo";

const KORYO = ["general", "koryo"];
const KZ = ["general", "kz"];
const LONG = "Это длинный подробный рассказ о том, как всё было в нашей семье, с именами, годами и местами, чтобы уточнения не понадобились, и ещё несколько слов для длины рассказа.";
// без новых фактов: имя, которого рассказчик не называл, формулировку отклоняет проверка фактов (#893)
const FORMULATION = "А чем занималась ваша мама, когда вы были маленькой?";
const KO = "어머니 쿨래시 아파는 어릴 적에 무슨 일을 하셨어요?";
const KK = "Анаңыз Күләш апа сіз кішкентай кезіңізде немен айналысты?";

type Override = { [S in AiStep]?: (input: AiInput<S>) => AiOutput<S> | Promise<AiOutput<S>> };

/**
 * 2C-2: у интервью по костяку следующий вопрос выбирает вызов полноты (вход `next`, #105 / #677) — «модель» теста для
 * next_question выбирает его и там, как выбрала бы отдельным вызовом.
 */
function withNextPick<S extends AiStep>(step: S, input: AiInput<S>, out: AiOutput<S>, pick: Override["next_question"]): AiOutput<S> {
  const next = step === "completeness" ? (input as AiInput<"completeness">).next : undefined;
  if (!next || !pick) return out;
  return { ...out, next: pick({ ...next, sameBlock: true }) } as AiOutput<S>;
}

function setup(o: { packs?: string[]; override?: Override; lineLangs?: ("ko" | "kk")[] } = {}) {
  const router = createRouter({ store: new MemoryStore(), mode: () => "mock" });
  const calls: { step: AiStep; input: unknown }[] = [];
  const ai = {
    async run<S extends AiStep>(step: S, input: AiInput<S>, opts?: Parameters<typeof router.run>[2]): Promise<AiOutput<S>> {
      calls.push({ step, input });
      const fn = o.override?.[step] as ((i: AiInput<S>) => AiOutput<S>) | undefined;
      if (fn) return fn(input);
      return withNextPick(step, input, await router.run(step, input, opts), o.override?.next_question);
    },
  };
  const repo = new MemoryInterviewRepo();
  repo.addFamily("fam", "tok", ["st"]);
  const packs = o.packs ?? KORYO;
  repo.packs.set("fam", packs);
  repo.cards.set("st", { gender: "f", birthYear: 1949 });
  const interview = createInterview({
    ai,
    repo,
    bank: bankForPacks(packs, "ru", { bookAssembler: true }),
    ...(o.lineLangs ? { lineLangs: async (_f, wanted) => wanted.filter((l) => o.lineLangs!.includes(l)) } : {}),
  });
  const start = () => interview.startSession({ familyId: "fam", storytellerId: "st", mode: "family", token: "tok" });
  const answer = (id: string, text: string) => interview.submitAnswer(id, { text }, { token: "tok" });
  const line = (id: string, langs: ("ko" | "kk")[] = ["ko"], token = "tok") => interview.questionLine(id, { token, langs });
  return { interview, repo, calls, start, answer, line };
}

const nextOf = (r: AnswerResult) => (r.type === "nextQuestion" ? r.question : r.type === "blockDone" ? r.nextQuestion : null);
/** Модель пишет формулировку для любого следующего вопроса и переводит её. */
const formulates = (extra: Override = {}): Override => ({
  next_question: (i) => ({ questionId: i.candidateQuestions[0]!.id, bridge: "", text: FORMULATION }),
  translate: (i) => ({ text_ko: i.to === "kk" ? KK : KO, title_ko: "", quote_ko: "" }),
  ...extra,
});
const translations = (t: ReturnType<typeof setup>) => t.calls.filter((c) => c.step === "translate").map((c) => c.input as AiInput<"translate">);

describe("#553 проверка перевода строки", () => {
  it("корейская: хангыль, вопрос остаётся вопросом, без кириллицы и без рассказа вместо строки", () => {
    expect(lineOk("ko", FORMULATION, ` «${KO}» `)).toBe(KO);
    expect(lineOk("ko", FORMULATION, "어머니는 무슨 일을 하셨습니다.")).toBeNull(); // вопрос перестал быть вопросом
    expect(lineOk("ko", FORMULATION, "어머니 Күләш 아파는 무슨 일을 하셨어요?")).toBeNull(); // имя осталось кириллицей
    expect(lineOk("ko", FORMULATION, FORMULATION)).toBeNull();
    expect(lineOk("ko", FORMULATION, `${"나는 1940년 우슈토베에서 태어났다. ".repeat(12)}?`)).toBeNull(); // рассказ, а не строка
    expect(lineOk("ko", FORMULATION, "")).toBeNull();
    expect(lineOk("ko", FORMULATION, undefined)).toBeNull();
  });

  it("казахская: кириллица с казахскими буквами, не русский оригинал и не хангыль", () => {
    expect(lineOk("kk", FORMULATION, KK)).toBe(KK);
    expect(lineOk("kk", FORMULATION, FORMULATION)).toBeNull();
    expect(lineOk("kk", FORMULATION, "А чем занималась ваша мама в те годы?")).toBeNull();
    expect(lineOk("kk", FORMULATION, KO)).toBeNull();
  });

  it("вход translate: формулировка без заголовка и цитаты; ru → ko без пары (как у историй), имена — только те, что звучат", () => {
    expect(lineInput(FORMULATION, "ko")).toEqual({ text_ru: FORMULATION, title: "", quote: "" });
    expect(lineInput(FORMULATION, "kk")).toEqual({ text_ru: FORMULATION, title: "", quote: "", from: "ru", to: "kk" });
    const names = [
      { ru: "Күләш", ko: "쿨래시" },
      { ru: "Уштобе", ko: "우슈토베" },
    ];
    const named = "А чем занималась ваша мама, Күләш-апа, когда вы были маленькой?";
    expect(namesInText(named, names)).toEqual([{ ru: "Күләш", ko: "쿨래시" }]);
    expect(namesInText(FORMULATION, names)).toEqual([]);
    expect(lineInput(named, "ko", names)).toEqual({ text_ru: named, title: "", quote: "", names: [{ ru: "Күләш", ko: "쿨래시" }] });
    expect(() => inputSchemas.translate.parse(lineInput(named, "ko", names))).not.toThrow();
  });
});

describe("#553 движок: перевод того, что на экране", () => {
  it("вопрос банка (первый вопрос) — переводить нечего: ни одного вызова ИИ", async () => {
    const t = setup({ override: formulates() });
    const s = await t.start();
    expect(s.question.formulated).toBeUndefined();
    expect(s.question.koGist).toBeUndefined();
    expect(await t.line(s.sessionId)).toEqual({ questionId: s.question.id, text: null, lines: {} });
    expect(t.calls).toEqual([]);
  });

  it("формулировка модели: вопрос помечен, перевод — именно её; тот же запрос второй раз — тот же вход (ключ кэша тот же)", async () => {
    const t = setup({ override: formulates() });
    const s = await t.start();
    const q = nextOf(await t.answer(s.sessionId, LONG))!;
    expect(q).toMatchObject({ ru: FORMULATION, koGist: true, formulated: true });
    expect(q.ko).not.toBe(""); // до перевода — вопрос банка со знаком «≈»
    const first = await t.line(s.sessionId);
    expect(first).toEqual({ questionId: q.id, text: FORMULATION, lines: { ko: KO } });
    expect(await t.line(s.sessionId)).toEqual(first);
    const inputs = translations(t);
    expect(inputs).toHaveLength(2);
    expect(inputs[0]).toEqual({ text_ru: FORMULATION, title: "", quote: "" });
    expect(inputs[1]).toEqual(inputs[0]);
  });

  it("казахская строка: только когда семье можно (spoken_kk); корейскую семье без корейского в банке не переводим", async () => {
    const allowed = setup({ packs: KZ, override: formulates(), lineLangs: ["ko", "kk"] });
    const s = await allowed.start();
    const q = nextOf(await allowed.answer(s.sessionId, LONG))!;
    expect(q.koGist).toBeUndefined(); // корейского в банке семьи нет
    expect(q.formulated).toBe(true);
    expect(q.kk).toBeTruthy(); // вопрос банка по-казахски — до перевода со знаком «≈»
    expect(await allowed.line(s.sessionId, ["ko", "kk"])).toEqual({ questionId: q.id, text: FORMULATION, lines: { kk: KK } });
    expect(translations(allowed).map((i) => i.to)).toEqual(["kk"]);

    const denied = setup({ packs: KZ, override: formulates(), lineLangs: ["ko"] });
    const s2 = await denied.start();
    await denied.answer(s2.sessionId, LONG);
    expect((await denied.line(s2.sessionId, ["kk"])).lines).toEqual({});
    expect(translations(denied)).toEqual([]);
  });

  it("перевод не прошёл проверку или ИИ недоступен — строки нет (на экране остаётся «≈» банка), интервью идёт дальше", async () => {
    const bad = setup({ override: formulates({ translate: () => ({ text_ko: "나는 1940년 우슈토베에서 태어났다. 아버지는 콜호스에서 일하셨다.", title_ko: "", quote_ko: "" }) }) });
    const s = await bad.start();
    await bad.answer(s.sessionId, LONG);
    expect((await bad.line(s.sessionId)).lines).toEqual({});
    const down = setup({
      override: formulates({
        translate: () => {
          throw new AiUnavailableError("translate", []);
        },
      }),
    });
    const s2 = await down.start();
    await down.answer(s2.sessionId, LONG);
    expect((await down.line(s2.sessionId)).lines).toEqual({});
    expect(nextOf(await down.answer(s2.sessionId, LONG))).not.toBeNull();
  });

  it("на экране уточнение — строку не переводим; чужая ссылка — отказ", async () => {
    const t = setup({ override: formulates() });
    const s = await t.start();
    const r = await t.answer(s.sessionId, "Да.");
    expect(r.type).toBe("followup");
    expect(await t.line(s.sessionId)).toMatchObject({ text: null, lines: {} });
    await expect(t.line(s.sessionId, ["ko"], "чужой")).rejects.toMatchObject({ code: "forbidden" });
    await expect(t.interview.questionLine("нет-такой", { token: "tok", langs: ["ko"] })).rejects.toMatchObject({ code: "not_found" });
  });

  it("уточнение к рассказу по пробелу (#492) — вопрос банка под ним не показываем, строку даёт перевод самого уточнения", async () => {
    const repo = new MemoryInterviewRepo();
    repo.addFamily("fam", "tok", ["st"]);
    repo.packs.set("fam", KORYO);
    repo.cards.set("st", { gender: "f", birthYear: 1949 });
    const router = createRouter({ store: new MemoryStore(), mode: () => "mock" });
    const seen: AiInput<"translate">[] = [];
    const ai = {
      async run<S extends AiStep>(step: S, input: AiInput<S>, opts?: Parameters<typeof router.run>[2]): Promise<AiOutput<S>> {
        if (step === "translate") {
          seen.push(input as AiInput<"translate">);
          return { text_ko: "어머니 성함이 어떻게 되셨어요?", title_ko: "", quote_ko: "" } as AiOutput<S>;
        }
        return router.run(step, input, opts);
      },
    };
    const iv = createInterview({ ai, repo, bank: bankForPacks(KORYO, "ru", { bookAssembler: true }) });
    const mom = await repo.createStory({ family_id: "fam", storyteller_id: "st", session_id: null, question_id: "roots-02", block: "roots", transcript: "Мама была строгая, но добрая. Работала в колхозе, вставала затемно." });
    await repo.updateStory(mom.id, { status: "ready" });
    repo.chapters.set("st", [{ block: "roots", gaps: [] }]);
    const s = await iv.startSession({ familyId: "fam", storytellerId: "st", mode: "family", token: "tok" });
    let q = s.question;
    for (let i = 0; i < 12 && !q.gap; i++) {
      let r = await iv.submitAnswer(s.sessionId, { text: LONG }, { token: "tok" });
      for (let k = 0; r.type === "followup" && k < 6; k++) r = await iv.submitAnswer(s.sessionId, { text: LONG }, { token: "tok" });
      q = nextOf(r)!;
    }
    expect(q).toMatchObject({ gap: "name", ru: "А как звали вашу маму?", ko: "", koGist: true, formulated: true });
    expect(await iv.questionLine(s.sessionId, { token: "tok", langs: ["ko"] })).toEqual({ questionId: "roots-02", text: "А как звали вашу маму?", lines: { ko: "어머니 성함이 어떻게 되셨어요?" } });
    expect(seen).toEqual([{ text_ru: "А как звали вашу маму?", title: "", quote: "" }]);
  });
});
