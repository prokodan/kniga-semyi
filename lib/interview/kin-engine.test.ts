// В2a (#1487): вопросы родных в интервью — звучат перед завершением с подписью «спрашивает <имя>», ответ — к вопросу,
// отказ — как обычно и больше не задаём. Без зависимости kinAsks — интервью как до В2a.
import { describe, expect, it } from "vitest";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import type { AiInput, AiOutput, AiStep } from "@/lib/ai/types";
import type { Question } from "@/lib/types";
import { createQuestionBank } from "./bank";
import { createInterview, type AnswerResult } from "./engine";
import type { KinAsk } from "./kin";
import type { SessionState } from "./policy";
import { MemoryInterviewRepo } from "./repo";

const ONE: Question[] = [{ id: "roots-01", block: "roots", ru: "Где вы родились?", ko: "", minimum: [] }];
const KIN_ID = "11111111-2222-4333-8444-555555555555";
const ASK: KinAsk = { id: KIN_ID, text: "Во что вы играли в детстве?", by: "Аня", age: 9, storytellerId: null, verdict: "ok" };
const LONG = "Родился я в Уштобе, в сорок первом году, в семье рисоводов. Отец был бригадиром, мама вела дом и пела нам по вечерам. ".repeat(3);

function setup(o: { asks?: KinAsk[]; kin?: boolean; paid?: boolean } = {}) {
  const router = createRouter({ store: new MemoryStore(), mode: () => "mock" });
  const ai = {
    async run<S extends AiStep>(step: S, input: AiInput<S>, opt?: Parameters<typeof router.run>[2]): Promise<AiOutput<S>> {
      return router.run(step, input, opt);
    },
  };
  const repo = new MemoryInterviewRepo();
  repo.addFamily("fam-1", "tok-1", ["st-1"]);
  if (o.paid !== false) repo.paid.add("fam-1");
  const answered: [string, string | null][] = [];
  const asks = o.asks ?? [ASK];
  const interview = createInterview({
    ai,
    repo,
    bank: createQuestionBank(ONE),
    ...(o.kin === false
      ? {}
      : {
          kinAsks: async () => asks.filter((a) => !answered.some(([id]) => id === a.id)),
          kinAnswered: async (_f: string, id: string, story: string | null) => void answered.push([id, story]),
        }),
  });
  return { interview, repo, answered };
}

async function untilNext(interview: ReturnType<typeof setup>["interview"], sessionId: string, first: AnswerResult): Promise<AnswerResult> {
  let r = first;
  for (let i = 0; r.type === "followup" && i < 5; i++) r = await interview.skip(sessionId, "skip");
  return r;
}

/** Следующий вопрос — из nextQuestion или из blockDone (глава закрылась, следом вопрос родных). */
function asked(r: AnswerResult) {
  if (r.type === "nextQuestion") return { q: r.question, bridge: r.bridge };
  if (r.type === "blockDone" && r.nextQuestion) return { q: r.nextQuestion, bridge: r.bridge };
  return null;
}

describe("В2a: вопросы родных в интервью", () => {
  it("перед завершением звучит вопрос родных с подписью; ответ записан к вопросу; потом — конец", async () => {
    const { interview, repo, answered } = setup();
    const s = await interview.startSession({ familyId: "fam-1", storytellerId: "st-1", mode: "family", token: "tok-1" });
    const r = await untilNext(interview, s.sessionId, await interview.submitAnswer(s.sessionId, { text: LONG }));
    const a = asked(r);
    expect(a?.q.id).toBe(`kin-${KIN_ID}`);
    expect(a?.q.ru).toBe(ASK.text);
    expect(a?.q.kin).toEqual({ by: "Аня", age: 9 });
    expect(a?.bridge).toContain("У ваших родных есть к вам вопрос.");

    const r2 = await interview.submitAnswer(s.sessionId, { text: LONG });
    expect(r2.type).not.toBe("followup"); // без уточнений: ответ — словами рассказчика
    expect(answered).toHaveLength(1);
    const [id, storyId] = answered[0]!;
    expect(id).toBe(KIN_ID);
    expect(storyId).toBeTruthy();
    expect(repo.stories.get(storyId!)!.question_id).toBe(`kin-${KIN_ID}`);
    const state = repo.sessions.get(s.sessionId)!.state as SessionState;
    expect(state.kin_asked).toContain(`kin-${KIN_ID}`);
    expect(state.kin_q ?? null).toBeNull();
  });

  it("отказ на вопрос родных — как обычно: тёплая фраза, вопрос отмечен отклонённым", async () => {
    const { interview, answered } = setup();
    const s = await interview.startSession({ familyId: "fam-1", storytellerId: "st-1", mode: "family", token: "tok-1" });
    await untilNext(interview, s.sessionId, await interview.submitAnswer(s.sessionId, { text: LONG }));
    const r = await interview.submitAnswer(s.sessionId, { text: "Не хочу отвечать." });
    expect(r.type).not.toBe("followup");
    expect(answered).toEqual([[KIN_ID, null]]);
  });

  it("трудная тема (verdict hard) сама не звучит", async () => {
    const { interview } = setup({ asks: [{ ...ASK, verdict: "hard" }] });
    const s = await interview.startSession({ familyId: "fam-1", storytellerId: "st-1", mode: "family", token: "tok-1" });
    const r = await untilNext(interview, s.sessionId, await interview.submitAnswer(s.sessionId, { text: LONG }));
    expect(asked(r)?.q.id.startsWith("kin-") ?? false).toBe(false);
  });

  it("вопрос другому рассказчику не звучит", async () => {
    const { interview } = setup({ asks: [{ ...ASK, storytellerId: "st-other" }] });
    const s = await interview.startSession({ familyId: "fam-1", storytellerId: "st-1", mode: "family", token: "tok-1" });
    const r = await untilNext(interview, s.sessionId, await interview.submitAnswer(s.sessionId, { text: LONG }));
    expect(asked(r)?.q.id.startsWith("kin-") ?? false).toBe(false);
  });

  it("неоплаченная книга — вопрос родных не звучит", async () => {
    const { interview, repo } = setup({ paid: false });
    repo.paywall = true;
    const s = await interview.startSession({ familyId: "fam-1", storytellerId: "st-1", mode: "family", token: "tok-1" });
    const r = await untilNext(interview, s.sessionId, await interview.submitAnswer(s.sessionId, { text: LONG }));
    expect(asked(r)?.q.id.startsWith("kin-") ?? false).toBe(false);
  });

  it("без зависимости kinAsks — как до В2a", async () => {
    const a = setup({ kin: false });
    const b = setup({ asks: [] });
    const out: string[] = [];
    for (const { interview } of [a, b]) {
      const s = await interview.startSession({ familyId: "fam-1", storytellerId: "st-1", mode: "family", token: "tok-1" });
      const r = await untilNext(interview, s.sessionId, await interview.submitAnswer(s.sessionId, { text: LONG }));
      out.push(JSON.stringify({ ...r, storyId: null }));
    }
    expect(out[0]).toBe(out[1]);
    expect(out[0]).not.toContain("kin-");
  });
});
