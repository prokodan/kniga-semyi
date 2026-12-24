// [И1] #1697 (флаг interview_kin): интервью целиком на моках ИИ. Чужое родство не ложится в беседу, а начатая книга не опирается на
// то, что записано неверно раньше. Люди и ответы вымышлены. Без зависимости ownKin (флаг выключен) — всё как до И1.
import { describe, expect, it, vi } from "vitest";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import type { AiInput, AiOutput, AiStep } from "@/lib/ai/types";
import { createInterview, type AnswerResult } from "./engine";
import type { SessionState } from "./policy";
import { MemoryInterviewRepo } from "./repo";
import type { SpineState } from "./spine";

const IDS = { familyId: "fam", storytellerId: "st", mode: "family" as const, token: "tok" };
const BROTHER = "У меня был старший брат. У брата детей не было, он рано уехал на шахту и писал нам длинные письма.";
const FATHER_IN_LAW = "Отец мужа Иван Петрович был строгий, но справедливый, держал пасеку и учил нас работать.";
const CHILD_QUESTIONS = ["love-06", "love-04", "legacy-06"];

function setup(on: boolean | null) {
  const router = createRouter({ store: new MemoryStore(), mode: () => "mock" });
  const ai = { run: <S extends AiStep>(step: S, input: AiInput<S>, o?: Parameters<typeof router.run>[2]): Promise<AiOutput<S>> => router.run(step, input, o) };
  const repo = new MemoryInterviewRepo();
  repo.addFamily("fam", "tok", ["st"]);
  repo.paid.add("fam");
  repo.cards.set("st", { gender: "f", birthYear: 1941 });
  const flag = { on };
  const interview = createInterview({ ai, repo, ...(on === null ? {} : { ownKin: async () => Boolean(flag.on) }) });
  const start = () => interview.startSession(IDS);
  const answer = (id: string, text: string) => interview.submitAnswer(id, { text }, { token: "tok" });
  const state = (id: string) => repo.sessions.get(id)!.state as SessionState;
  const told = (questionId: string, transcript: string) =>
    repo.createStory({ family_id: "fam", storyteller_id: "st", session_id: null, question_id: questionId, block: "roots", transcript });
  return { interview, repo, flag, start, answer, state, told };
}
type T = ReturnType<typeof setup>;

const nextOf = (r: AnswerResult) => (r.type === "nextQuestion" ? r.question : r.type === "blockDone" ? r.nextQuestion : null);

/** Пролистать беседу кнопкой «пропустить» и собрать прозвучавшие вопросы. */
async function walk(t: T, id: string, first: string): Promise<string[]> {
  const seen = [first];
  for (let i = 0; i < 90; i++) {
    const q = nextOf(await t.interview.skip(id, "skip", { token: "tok" }));
    if (!q) break;
    seen.push(q.id);
  }
  return seen;
}

/** Книга начата до И1: в беседе лежат «детей нет» (со слов о брате) и имя мужа (от его отца), вопросы о детях закрыты. */
async function startedBook(t: T, o: { finished: boolean; spine?: Partial<SpineState>; stories?: [string, string][] }) {
  for (const [q, text] of o.stories ?? [["roots-01", BROTHER], ["youth-01", FATHER_IN_LAW]]) await t.told(q as string, text as string);
  const s = await t.repo.createSession({ family_id: "fam", storyteller_id: "st", mode: "family", volunteer_id: null, state: {} });
  const spine: SpineState = { packs: ["core"], gender: "f", birth_year: 1941, children: "none", slots: { "L1.name": { value: "Иван Петрович", sure: true } }, paid: true, ...o.spine };
  await t.repo.saveState(
    s.id,
    { current_question_id: "roots-02", followups_asked: 0, answered_question_ids: ["roots-01"], covered_question_ids: [...CHILD_QUESTIONS], covered_blocks: [], skipped_question_ids: [], later_question_ids: [], recent_answers: [], spine, ...(o.finished ? { finished: true } : {}) } as SessionState,
    o.finished,
  );
  return s.id;
}

describe("в беседе: чужое родство не записывается", () => {
  it("«у брата детей не было» — не «детей нет»; «отец мужа Иван» — не имя мужа", async () => {
    const t = setup(true);
    const s = await t.start();
    await t.answer(s.sessionId, `${BROTHER} ${FATHER_IN_LAW}`);
    const { spine } = t.state(s.sessionId);
    expect(spine?.children).toBeUndefined();
    expect(spine?.slots?.["L1.name"]).toBeUndefined();
  });

  it("флаг выключен (и без зависимости) — как раньше, и новых полей в беседе нет", async () => {
    for (const on of [false, null]) {
      const t = setup(on);
      const s = await t.start();
      await t.answer(s.sessionId, `${BROTHER} ${FATHER_IN_LAW}`);
      const { spine } = t.state(s.sessionId);
      expect(spine?.children).toBe("none");
      for (const k of ["own_kin", "kin_checked", "kin_open"]) expect(spine).not.toHaveProperty(k);
    }
  });

  it("заговорил о своих детях — «детей нет» снято, вопросы о детях снова открыты", async () => {
    const t = setup(true);
    const s = await t.start();
    await t.answer(s.sessionId, "Мы с мужем жили вдвоём, детей у нас не было, зато дом всегда был полон гостей и музыки.");
    expect(t.state(s.sessionId).spine?.children).toBe("none");
    const st = t.state(s.sessionId);
    await t.repo.saveState(s.sessionId, { ...st, covered_question_ids: [...(st.covered_question_ids ?? []), ...CHILD_QUESTIONS] });
    await t.answer(s.sessionId, "А потом мы взяли из детдома мальчика, и мой сын Тимур вырос хорошим человеком, работает врачом.");
    const after = t.state(s.sessionId);
    expect(after.spine?.children).toBeUndefined();
    for (const id of CHILD_QUESTIONS) expect(after.covered_question_ids ?? []).not.toContain(id);
  });
});

describe("начатая книга: следующий разговор не опирается на неверные факты", () => {
  it("новая беседа: «детей нет» и чужое имя сняты, вопросы о детях звучат; без флага — не звучат", async () => {
    const t = setup(true);
    await startedBook(t, { finished: true });
    const s = await t.start();
    const { spine } = t.state(s.sessionId);
    expect(spine?.children).toBeUndefined();
    expect(spine?.slots?.["L1.name"]).toBeUndefined();
    expect(await walk(t, s.sessionId, s.question.id)).toEqual(expect.arrayContaining(CHILD_QUESTIONS));

    const old = setup(false);
    await startedBook(old, { finished: true });
    const o = await old.start();
    expect(old.state(o.sessionId).spine).toMatchObject({ children: "none", slots: { "L1.name": { value: "Иван Петрович" } } });
    const seen = await walk(old, o.sessionId, o.question.id);
    for (const id of CHILD_QUESTIONS) expect(seen).not.toContain(id);
  });

  it("открытая беседа: исправлена на первом же ходу", async () => {
    const t = setup(true);
    t.repo.resume = true;
    const id = await startedBook(t, { finished: false });
    const s = await t.start();
    expect(s.sessionId).toBe(id);
    expect(await walk(t, id, s.question.id)).toEqual(expect.arrayContaining(CHILD_QUESTIONS));
    expect(t.state(id).spine?.children).toBeUndefined();
  });

  it("записи семьи не меняются — только состояние беседы", async () => {
    const t = setup(true);
    await startedBook(t, { finished: true });
    const before = structuredClone([...t.repo.stories.values()]);
    const old = structuredClone([...t.repo.sessions.values()]);
    await t.start();
    expect([...t.repo.stories.values()]).toEqual(before);
    expect([...t.repo.sessions.values()].slice(0, old.length)).toEqual(old);
  });

  it("вопросы открыты и в третьей беседе, если до них не дошли; рассказанные — больше не ждут", async () => {
    const t = setup(true);
    await startedBook(t, { finished: true });
    const two = await t.start();
    await t.repo.saveState(two.sessionId, { ...t.state(two.sessionId), finished: true }, true);
    const three = await t.start();
    expect(t.state(three.sessionId).spine?.kin_open).toEqual(expect.arrayContaining(CHILD_QUESTIONS));
    expect(await walk(t, three.sessionId, three.question.id)).toEqual(expect.arrayContaining(CHILD_QUESTIONS));
    expect(t.state(three.sessionId).spine?.kin_open).toBeUndefined();
  });

  it("«детей нет» сказано о себе — остаётся, вопросы о детях не возвращаются", async () => {
    const t = setup(true);
    await startedBook(t, { finished: true, stories: [["love-01", "Поженились мы в шестьдесят втором. Детей у нас не было, так и прожили вдвоём."]] });
    const s = await t.start();
    expect(t.state(s.sessionId).spine?.children).toBe("none");
    const seen = await walk(t, s.sessionId, s.question.id);
    for (const id of CHILD_QUESTIONS) expect(seen).not.toContain(id);
  });

  it("подтверждённое семьёй имя не трогаем, даже если так же зовут свёкра", async () => {
    const t = setup(true);
    await startedBook(t, { finished: true });
    t.repo.confirmed.set("st", ["Иван Петрович"]);
    const s = await t.start();
    expect(t.state(s.sessionId).spine?.slots?.["L1.name"]?.value).toBe("Иван Петрович");
  });

  it("вопрос о папе закрыт рассказом о свёкре — снова открыт", async () => {
    const t = setup(true);
    await startedBook(t, { finished: true, spine: { asked: ["R4:told"] }, stories: [["youth-01", FATHER_IN_LAW]] });
    const story = [...t.repo.stories.values()][0]!;
    await t.repo.updateStory(story.id, { touched: [{ item: "R4", questionId: "roots-03", level: "full", missing: [], cue: "Отец мужа Иван Петрович был строгий", quote: { start: "Отец мужа", end: "работать" } }] });
    const id = [...t.repo.sessions.keys()][0]!;
    await t.repo.saveState(id, { ...t.state(id), covered_question_ids: [...CHILD_QUESTIONS, "roots-03"] }, true);
    const s = await t.start();
    expect(t.state(s.sessionId).spine?.asked ?? []).not.toContain("R4:told");
    expect(await walk(t, s.sessionId, s.question.id)).toContain("roots-03");
  });

  it("рассказы не прочитались — беседа идёт, перепроверим на следующем ходу", async () => {
    const t = setup(true);
    await startedBook(t, { finished: true });
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const real = t.repo.gapSource.bind(t.repo);
    t.repo.gapSource = async () => { throw new Error("база не ответила"); };
    const s = await t.start();
    expect(s.question.id).toBeTruthy();
    expect(t.state(s.sessionId).spine?.kin_checked).toBeUndefined();
    t.repo.gapSource = real;
    await t.interview.skip(s.sessionId, "skip", { token: "tok" });
    expect(t.state(s.sessionId).spine).toMatchObject({ kin_checked: true });
    expect(t.state(s.sessionId).spine?.children).toBeUndefined();
    warn.mockRestore();
  });

  it("откат: флаг выключили — поля И1 сняты со следующего хода", async () => {
    const t = setup(true);
    await startedBook(t, { finished: true });
    const s = await t.start();
    expect(t.state(s.sessionId).spine).toMatchObject({ own_kin: 1, kin_checked: true });
    t.flag.on = false;
    await t.interview.skip(s.sessionId, "skip", { token: "tok" });
    for (const k of ["own_kin", "kin_checked", "kin_open"]) expect(t.state(s.sessionId).spine).not.toHaveProperty(k);
  });
});
