// 1B (флаг record_loop, решение Данила 07.12): «Книга записана» — веха, не откатывается. Инвариант: новый рассказ (в том
// числе в пропущенной главе) никогда не переводит complete из true в false; оставшиеся пропущенные вопросы главы остаются
// пропущенными. Сквозной тест на движке интервью (как в проде: сессии и рассказы в хранилище, вход вехи — из ВСЕХ сессий,
// lib/book/complete-input.ts): книга записана → «Ответить на пропущенное» по главе → ответ на 1 из N пропущенных.
import { describe, expect, it } from "vitest";
import { spineFor } from "@/content/questions/spine";
import { bankForPacks } from "@/lib/interview/bank";
import { KIM_MONOLOGUES, KIM_PACKS, setupKim } from "@/lib/interview/multi-topic.fixture";
import { bookCompletion } from "./complete";
import { completionInputFromSessions, type SessionPick } from "./complete-input";
import { bookMilestoneText, chapterRecordLabel, chapterRecords, chapterSummaryText } from "./view/record-status";

const bank = bankForPacks(KIM_PACKS, "ru", { bookAssembler: true });
const HARDSHIP = bank.inBlock("hardship").map((q) => q.id);

type Kim = ReturnType<typeof setupKim>;

/** Вход вехи — как loadCompletionInput в проде: все рассказы рассказчика и все его сессии. */
function inputOf(t: Kim) {
  const sessions: SessionPick[] = [...t.repo.sessions.values()].map((s) => ({ started_at: s.started_at, state: s.state as SessionPick["state"] }));
  const stories = [...t.repo.stories.values()].map((s) => ({ ...s, status: s.status === "skipped" ? ("skipped" as const) : ("ready" as const) }));
  return completionInputFromSessions({ family: { culture_packs: KIM_PACKS }, storytellerId: "kim", stories, sessions, covered: true });
}

function statusOf(t: Kim) {
  const input = inputOf(t);
  const c = bookCompletion(input);
  const chapters = chapterRecords({ ...input, complete: c.complete });
  return { c, chapters, hardship: chapters.find((x) => x.block === "hardship")!, milestone: bookMilestoneText(c.complete, chapters), summary: chapterSummaryText(c.complete, chapters) };
}

/** Книга записана: монолог «Корней», все вопросы «Трудных времён» — «Пропустить», остальные must — своими рассказами. */
async function recordedBook(t: Kim) {
  const s = await t.start();
  await t.answer(s.sessionId, KIM_MONOLOGUES[0]!.text);
  const st = await t.state(s.sessionId);
  await t.repo.saveState(s.sessionId, { ...st, skipped_question_ids: [...(st.skipped_question_ids ?? []), ...HARDSHIP], finished: true }, true);
  const closed = new Set([...(st.answered_question_ids ?? []), ...(st.covered_question_ids ?? [])]);
  for (const item of spineFor(KIM_PACKS).filter((i) => i.level === "must" && i.block !== "hardship" && !closed.has(i.questions[0]!))) {
    const q = bank.get(item.questions[0]!) ?? bank.all().find((x) => x.id.startsWith(item.questions[0]!));
    if (q) await t.repo.createStory({ family_id: "fam", storyteller_id: "kim", session_id: s.sessionId, question_id: q.id, block: q.block, transcript: "Рассказ." });
  }
  return s.sessionId;
}

describe("1B инвариант: веха «Книга записана» не откатывается", () => {
  it("книга записана → ответ на 1 из N пропущенных вопросов главы → complete = true, «дополняется (1 из N)», шапка «· дополняется»", async () => {
    const t = setupKim();
    await recordedBook(t);
    const before = statusOf(t);
    expect(before.c.complete).toBe(true);
    expect(before.hardship.status).toBe("skipped");
    expect(chapterRecordLabel(before.hardship)).toBe("пропущено рассказчиком");
    expect(before.milestone).toBe("Книга записана");

    // «Записать пропущенную главу» → глава «Трудные времена» (как ?block=hardship&skipped=1) → ответ на первый вопрос
    const two = await t.interview.startSession({ familyId: "fam", storytellerId: "kim", mode: "family", token: "tok", target: { block: "hardship", skipped: true } });
    expect(two.question.block).toBe("hardship");
    const answered = two.question.id;
    await t.answer(two.sessionId, "Было тяжело, но мы держались вместе и помогали соседям.");
    expect([...t.repo.stories.values()].some((s) => s.question_id === answered && !s.parent_story_id)).toBe(true);

    const after = statusOf(t);
    expect(after.c.complete).toBe(true);
    expect(after.hardship).toMatchObject({ status: "adding", told: 1, total: HARDSHIP.length });
    expect(chapterRecordLabel(after.hardship)).toBe(`дополняется (1 из ${HARDSHIP.length})`);
    expect(after.milestone).toBe("Книга записана · дополняется");
    expect(after.summary).toBe("8 глав: 7 записано · 1 дополняется");
    // skip снят только с отвеченного вопроса: остальные вопросы главы — по-прежнему пропущенные
    expect(after.c.skippedQuestions).not.toContain(answered);
    expect(after.c.skippedQuestions).toEqual(expect.arrayContaining(HARDSHIP.filter((id) => id !== answered)));
  });

  it("семья ушла со второй сессии — следующая сессия снова считает остальные вопросы главы пропущенными", async () => {
    const t = setupKim();
    await recordedBook(t);
    const two = await t.interview.startSession({ familyId: "fam", storytellerId: "kim", mode: "family", token: "tok", target: { block: "hardship", skipped: true } });
    const answered = two.question.id;
    await t.answer(two.sessionId, "Было тяжело, но мы держались вместе.");
    // «Продолжить запись» без выбора главы — новая сессия (вторая закрыта, как при новом выборе)
    await t.repo.saveState(two.sessionId, { ...(await t.state(two.sessionId)), finished: true }, true);
    const three = await t.start();
    const st = await t.state(three.sessionId);
    for (const id of HARDSHIP.filter((x) => x !== answered)) expect(st.skipped_question_ids).toContain(id);
    expect(statusOf(t).c.complete).toBe(true);
  });

  it("ещё один рассказ (дополнить любую главу) и ответ на все пропущенные — complete остаётся true, глава «записано»", async () => {
    const t = setupKim();
    const one = await recordedBook(t);
    await t.repo.createStory({ family_id: "fam", storyteller_id: "kim", session_id: one, question_id: "childhood-02", block: "childhood", transcript: "Ещё рассказ." });
    expect(statusOf(t).c.complete).toBe(true);
    for (const id of HARDSHIP) await t.repo.createStory({ family_id: "fam", storyteller_id: "kim", session_id: one, question_id: id, block: "hardship", transcript: "Рассказ." });
    const all = statusOf(t);
    expect(all.c.complete).toBe(true);
    expect(all.hardship).toMatchObject({ status: "recorded", told: HARDSHIP.length });
    expect(all.milestone).toBe("Книга записана");
    expect(all.summary).toBe("8 глав: 8 записано");
  });

  it("порядок сессий не важен: костяк — у самой поздней, пропуски — из всех", () => {
    const spine = { packs: KIM_PACKS, children: "none" as const };
    const sessions: SessionPick[] = [
      { started_at: "2026-12-01T10:00:00Z", state: { spine: { packs: KIM_PACKS }, skipped_question_ids: ["hardship-01"] } },
      { started_at: "2026-12-05T10:00:00Z", state: { spine, skipped_question_ids: [] } },
    ];
    const input = completionInputFromSessions({ family: {}, storytellerId: "kim", stories: [], sessions, covered: true });
    expect(input.spine).toEqual(spine);
    expect(input.skipped).toEqual(["hardship-01"]);
    expect(completionInputFromSessions({ family: {}, storytellerId: "kim", stories: [], sessions: [...sessions].reverse(), covered: false })).toMatchObject({ spine, skipped: ["hardship-01"] });
  });
});

// [И-контроль] #1751 (флаг interview_kin): папу закрыл рассказ об отце мужа, новая беседа открыла вопрос заново (spine.kin_open).
describe("готовность книги знает о вопросах, снова открытых из-за чужого родства", () => {
  const items = spineFor(KIM_PACKS).filter((i) => i.level === "must");
  const PAPA = "roots-03";
  const story = (id: string) => ({ question_id: id, status: "ready" as const, parent_story_id: null, storyteller_id: "kim" });
  const read = (kin_open: string[] | undefined, extra: string[] = []) => {
    const stories = [...items.map((i) => i.questions[0]!).filter((id) => id !== PAPA), ...extra].map(story);
    const spine = { packs: [...KIM_PACKS] };
    const sessions: SessionPick[] = [
      { started_at: "2026-12-01T10:00:00Z", state: { spine, covered_question_ids: [PAPA] } },
      { started_at: "2026-12-20T10:00:00Z", state: { spine: { ...spine, ...(kin_open ? { kin_open } : {}) }, covered_question_ids: [] } },
    ];
    return bookCompletion(completionInputFromSessions({ family: { culture_packs: KIM_PACKS }, storytellerId: "kim", stories, sessions, covered: true }));
  };

  it("вопрос ждёт ответа — книга не готова; рассказали — готова; флаг выключен (поля нет) — как раньше", () => {
    expect(read(undefined).complete).toBe(true);
    expect(read([PAPA])).toMatchObject({ complete: false, left: 1, sections: [{ block: "roots" }] });
    expect(read([PAPA], [PAPA]).complete).toBe(true);
  });
});
