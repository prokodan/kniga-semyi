// #413: продолжение на другом устройстве. Телефон: ответы в «Корнях», «Детстве», висит уточнение в следующем разделе →
// закрыли вкладку → ссылка на MacBook (localStorage пуст) → то же уточнение, а не новый вопрос «Корней».
import { describe, expect, it } from "vitest";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import { createQuestionBank, getQuestionBank } from "./bank";
import { createInterview } from "./engine";
import type { SessionState } from "./policy";
import { isResumable, MemoryInterviewRepo } from "./repo";

const full = getQuestionBank();
const roots = full.inBlock("roots");
const childhood = full.inBlock("childhood");
// «Корни»: 3 вопроса, на 2 ответили; «Детство»: 2 вопроса, оба отвечены; дальше — «Юность»
const small = createQuestionBank([roots[0]!, roots[1]!, roots[2]!, childhood[0]!, childhood[1]!, full.inBlock("youth")[0]!]);

function world(resume = true) {
  const router = createRouter({ store: new MemoryStore(), mode: () => "mock" });
  const repo = new MemoryInterviewRepo();
  repo.resume = resume;
  repo.addFamily("fam-1", "tok-1", ["st-1"]);
  const interview = createInterview({ ai: router, repo, bank: small });
  return { interview, repo };
}

const start = (w: ReturnType<typeof world>, extra: { mode?: "family" | "kiosk"; token?: string } = {}) =>
  w.interview.startSession({ familyId: "fam-1", storytellerId: "st-1", token: "tok-1", ...extra });

/** Сессия стоит на уточнении к вопросу `q` (короткий ответ в mock → уточнение). */
async function onFollowupAt(w: ReturnType<typeof world>, sessionId: string, questionId: string) {
  const s = w.repo.sessions.get(sessionId)!;
  (s.state as SessionState).current_question_id = questionId;
  const main = await w.repo.createStory({ family_id: "fam-1", storyteller_id: "st-1", session_id: sessionId, question_id: questionId, block: small.get(questionId)!.block, transcript: "Жили там." });
  const r = await w.interview.submitAnswer(sessionId, { storyId: main.id }, { token: "tok-1" });
  expect(r.type).toBe("followup");
  return { main, text: r.type === "followup" ? r.text : "" };
}

describe("#413: продолжение открытой сессии", () => {
  it("на уточнении: другое устройство получает ту же сессию и то же уточнение, без новой сессии", async () => {
    const w = world();
    const phone = await start(w);
    expect(phone.resumed).toBeUndefined();
    const youth = full.inBlock("youth")[0]!.id;
    const { main, text } = await onFollowupAt(w, phone.sessionId, youth);

    const mac = await start(w);
    expect(mac.sessionId).toBe(phone.sessionId);
    expect(mac.resumed).toBe(true);
    expect(mac.question.id).toBe(youth);
    expect(mac.followup).toEqual({ text, storyId: main.id });
    expect(mac.bridge).toContain("Продолжим с того места");
    expect(w.repo.sessions.size).toBe(1);

    // ответ с MacBook дописывается к той же истории и закрывает уточнение
    const r = await w.interview.submitAnswer(mac.sessionId, { text: "Это было в Ташкенте, в пятьдесят девятом, я учился в техникуме и жил в общежитии с братом." }, { token: "tok-1" });
    expect(w.repo.stories.get(main.id)!.followups.length).toBeGreaterThan(0);
    expect(r.type === "followup" ? r.questionId : "advanced").toBeTruthy();
  });

  it("не на уточнении: текущий вопрос сессии, без возврата в пройденный раздел", async () => {
    const w = world();
    const phone = await start(w);
    const s = w.repo.sessions.get(phone.sessionId)!;
    const st = s.state as SessionState;
    st.answered_question_ids = [roots[0]!.id, roots[1]!.id, childhood[0]!.id, childhood[1]!.id];
    st.covered_question_ids = [roots[2]!.id]; // уже рассказано в другом ответе — поэтому сессия ушла дальше
    st.current_question_id = full.inBlock("youth")[0]!.id;
    await w.repo.createStory({ family_id: "fam-1", storyteller_id: "st-1", session_id: s.id, question_id: childhood[1]!.id, block: "childhood", transcript: "…" });

    const mac = await start(w);
    expect(mac.sessionId).toBe(phone.sessionId);
    expect(mac.question.id).toBe(full.inBlock("youth")[0]!.id);
    expect(mac.question.block).not.toBe("roots");
    expect(mac.followup).toBeUndefined();
  });

  it("сессия последней записи завершена — новая сессия; брошенная старая без записей после — не подхватываем", async () => {
    const w = world();
    const stray = await start(w); // открыли и бросили (до #413 так появлялись «лишние» сессии)
    const phone = await start(w);
    expect(phone.sessionId).toBe(stray.sessionId); // ещё ничего не записано — та же
    (w.repo.sessions.get(stray.sessionId)!.state as SessionState).finished = true;
    w.repo.sessions.get(stray.sessionId)!.ended_at = new Date().toISOString();
    await w.repo.createStory({ family_id: "fam-1", storyteller_id: "st-1", session_id: stray.sessionId, question_id: roots[0]!.id, block: "roots", transcript: "…" });
    const next = await start(w);
    expect(next.sessionId).not.toBe(stray.sessionId);
    expect(next.resumed).toBeUndefined();
  });

  it("киоск и выключенный resume (тесты, симулятор) — всегда новая сессия, как раньше", async () => {
    const w = world();
    const a = await start(w);
    expect((await start(w, { mode: "kiosk" })).sessionId).not.toBe(a.sessionId);
    const off = world(false);
    const b = await start(off);
    expect((await start(off)).sessionId).not.toBe(b.sessionId);
  });

  it("чужой токен — forbidden и при продолжении", async () => {
    const w = world();
    await start(w);
    await expect(start(w, { token: "чужой" })).rejects.toMatchObject({ code: "forbidden" });
  });

  it("isResumable: только семейная, незавершённая, с текущим вопросом", () => {
    const base = { mode: "family" as const, ended_at: null, state: { current_question_id: "roots-01" } };
    expect(isResumable(base as never)).toBe(true);
    expect(isResumable({ ...base, mode: "kiosk" } as never)).toBe(false);
    expect(isResumable({ ...base, ended_at: "2026-12-01T00:00:00Z" } as never)).toBe(false);
    expect(isResumable({ ...base, state: { current_question_id: "roots-01", finished: true } } as never)).toBe(false);
    expect(isResumable({ ...base, state: {} } as never)).toBe(false);
    expect(isResumable(null)).toBe(false);
  });
});
