// #894 (флаг record_loop): повторный вход. Сессия 1 — монолог «Корней» закрыл R2 (братья и сёстры) разметкой, в «Трудных
// временах» — «Пропустить» на каждом вопросе. Новая сессия (повторное открытие ссылки) наследует пропущенное и
// рассказанное ВСЕХ прошлых сессий: первый вопрос — не roots-06 и не «Трудные времена». Без флага — как было (повтор).
import { describe, expect, it } from "vitest";
import { bankForPacks } from "./bank";
import { KIM_MONOLOGUES, KIM_PACKS, setupKim } from "./multi-topic.fixture";
import type { SessionState } from "./policy";
import { mergePastProgress } from "./repo";
import { spineFor } from "@/content/questions/spine";
import { bookCompletion } from "@/lib/book/complete";
import { questionText, repeatsQuestion, type Ask } from "./spine";

const bank = bankForPacks(KIM_PACKS, "ru", { bookAssembler: true });
const HARDSHIP = bank.inBlock("hardship").map((q) => q.id);

/** Сессия 1: монолог на roots-01 (разметка закрыла R2 → roots-06 в covered), все вопросы «Трудных времён» пропущены. */
async function sessionOne(t: ReturnType<typeof setupKim>) {
  const s = await t.start();
  expect(s.question.id).toBe("roots-01");
  await t.answer(s.sessionId, KIM_MONOLOGUES[0]!.text);
  const st = await t.state(s.sessionId);
  expect(st.covered_question_ids).toContain("roots-06");
  // «Пропустить» на каждом вопросе «Трудных времён» — как кнопка в конце записи; сессия закончена
  const done: SessionState = { ...st, skipped_question_ids: [...(st.skipped_question_ids ?? []), ...HARDSHIP], finished: true };
  await t.repo.saveState(s.sessionId, done, true);
  return s.sessionId;
}

describe("#894 новая сессия наследует пропущенное и рассказанное", () => {
  it("с флагом: первый вопрос — не roots-06 и не «Трудные времена»; skipped / covered всех сессий в state", async () => {
    const t = setupKim({ multi: true, nameGuard: true, recordLoop: true });
    const one = await sessionOne(t);
    const two = await t.start();
    expect(two.sessionId).not.toBe(one);
    expect(two.question.id).not.toBe("roots-06");
    expect(two.question.block).not.toBe("hardship");
    const st = await t.state(two.sessionId);
    expect(st.covered_question_ids).toContain("roots-06");
    for (const id of HARDSHIP) expect(st.skipped_question_ids).toContain(id);
    expect(two.greeting).toMatch(/Рады снова вас слышать/);
  });

  it("с флагом: дальше по интервью «Трудные времена» не звучат вовсе", async () => {
    const t = setupKim({ multi: true, nameGuard: true, recordLoop: true });
    await sessionOne(t);
    const two = await t.start();
    let q: { id: string; block: string } | null = two.question;
    const seen: string[] = [];
    for (let i = 0; q && i < 60; i++) {
      seen.push(q.id);
      const r = await t.interview.skip(two.sessionId, "skip", { token: "tok" });
      q = r.type === "nextQuestion" ? r.question : r.type === "blockDone" ? r.nextQuestion : null;
    }
    expect(seen.filter((id) => HARDSHIP.includes(id))).toEqual([]);
    expect(seen).not.toContain("roots-06");
  });

  it("без флага — как раньше: прошлые пропуски и разметка забыты, первый вопрос — roots-06 (#894 воспроизводится)", async () => {
    const t = setupKim({ multi: true, nameGuard: true });
    await sessionOne(t);
    const two = await t.start();
    expect(two.question.id).toBe("roots-06");
    const st = await t.state(two.sessionId);
    expect(st.skipped_question_ids).toEqual([]);
  });

  it("пункт костяка с заполненными слотами (R2: кто жил, братья и сёстры, кто старше) заново не спрашивается", async () => {
    const t = setupKim({ multi: true, nameGuard: true, recordLoop: true });
    const s = await t.start();
    await t.answer(s.sessionId, KIM_MONOLOGUES[0]!.text);
    const st = await t.state(s.sessionId);
    // разметка R2 опоздала (covered нет), а слоты R2 известны из ответов
    const slots = { ...(st.spine?.slots ?? {}), "R2.household": { value: "мама, папа, хальмони", sure: true }, "R2.siblings": { value: "Валя, Коля, Люба", sure: true }, "R2.sibling_order": { value: "Валя старшая", sure: true } };
    await t.repo.saveState(s.sessionId, { ...st, covered_question_ids: (st.covered_question_ids ?? []).filter((id) => id !== "roots-06"), spine: { ...st.spine!, slots }, finished: true }, true);
    const two = await t.start();
    expect(two.question.id).not.toBe("roots-06");
    expect((await t.state(two.sessionId)).covered_question_ids).toContain("roots-06");
  });
});

describe("#894 выбор семьи: «Ответить на пропущенное», «Дополнить рассказ»", () => {
  it("по главе: пропущенные вопросы «Трудных времён» снова в пуле — первый вопрос из главы", async () => {
    const t = setupKim({ multi: true, nameGuard: true, recordLoop: true });
    await sessionOne(t);
    const two = await t.interview.startSession({ familyId: "fam", storytellerId: "kim", mode: "family", token: "tok", target: { block: "hardship", skipped: true } });
    expect(two.question.block).toBe("hardship");
    expect(two.target).toBe(true);
    const st = await t.state(two.sessionId);
    expect(st.skipped_question_ids ?? []).not.toContain(two.question.id);
  });

  it("по одному вопросу (мисклик): только он снова открыт, остальные пропуски на месте", async () => {
    const t = setupKim({ multi: true, nameGuard: true, recordLoop: true });
    await sessionOne(t);
    const pickId = HARDSHIP[1]!;
    const two = await t.interview.startSession({ familyId: "fam", storytellerId: "kim", mode: "family", token: "tok", target: { questionId: pickId } });
    expect(two.question.id).toBe(pickId);
    const st = await t.state(two.sessionId);
    expect(st.skipped_question_ids).not.toContain(pickId);
    for (const id of HARDSHIP.filter((x) => x !== pickId)) expect(st.skipped_question_ids).toContain(id);
  });

  it("«Дополнить рассказ»: в главе всё рассказано — первый вопрос главы (ответ допишется к книге)", async () => {
    const t = setupKim({ multi: true, nameGuard: true, recordLoop: true });
    const s = await t.start();
    await t.answer(s.sessionId, KIM_MONOLOGUES[0]!.text);
    const st = await t.state(s.sessionId);
    const roots = bank.inBlock("roots").map((q) => q.id);
    await t.repo.saveState(s.sessionId, { ...st, covered_question_ids: [...(st.covered_question_ids ?? []), ...roots], finished: true }, true);
    const two = await t.interview.startSession({ familyId: "fam", storytellerId: "kim", mode: "family", token: "tok", target: { block: "roots" } });
    expect(two.question.block).toBe("roots");
  });

  it("без флага выбор семьи не действует — обычный старт", async () => {
    const t = setupKim({ multi: true, nameGuard: true });
    await sessionOne(t);
    const two = await t.interview.startSession({ familyId: "fam", storytellerId: "kim", mode: "family", token: "tok", target: { block: "hardship", skipped: true } });
    expect(two.target).toBeUndefined();
    expect(two.question.id).toBe("roots-06");
  });
});

describe("#894 mergePastProgress", () => {
  it("объединяет пропуски, разметку и главы всех сессий без повторов", () => {
    expect(
      mergePastProgress([
        { skipped_question_ids: ["a"], covered_question_ids: ["b"], covered_blocks: ["roots"] },
        null,
        { skipped_question_ids: ["a", "c"], covered_blocks: ["roots", "love"] },
      ]),
    ).toEqual({ skipped: ["a", "c"], covered: ["b"], blocks: ["roots", "love"] });
  });
});

describe("#894 б) книга записана с пропусками", () => {
  it("complete = true (подарок «История для самых маленьких» открывается по нему), «Трудные времена» — пропущено рассказчиком", async () => {
    const t = setupKim({ multi: true, nameGuard: true, recordLoop: true });
    const one = await sessionOne(t);
    // остальные обязательные темы рассказаны своими рассказами (кроме тех, что закрыла разметка монолога)
    const st = await t.state(one);
    const closed = new Set([...(st.answered_question_ids ?? []), ...(st.covered_question_ids ?? [])]);
    for (const item of spineFor(KIM_PACKS).filter((i) => i.level === "must" && i.block !== "hardship" && !closed.has(i.questions[0]!))) {
      const q = bank.get(item.questions[0]!) ?? bank.all().find((x) => x.id.startsWith(item.questions[0]!));
      if (q) await t.repo.createStory({ family_id: "fam", storyteller_id: "kim", session_id: one, question_id: q.id, block: q.block, transcript: "Рассказ." });
    }
    const stories = [...t.repo.stories.values()].map((x) => ({ ...x, status: "ready" as const }));
    const past = mergePastProgress([...t.repo.sessions.values()].map((x) => x.state as SessionState));
    const c = bookCompletion({ packs: KIM_PACKS, spine: st.spine ?? null, stories, skipped: past.skipped, covered: past.covered });
    expect(c.complete).toBe(true);
    expect(c.skippedBlocks).toEqual(["hardship"]);
    expect(c.skippedQuestions).toEqual(expect.arrayContaining(HARDSHIP));
    // без covered (как до #894) — пункты, закрытые монологом, были бы «пробелами»
    expect(bookCompletion({ packs: KIM_PACKS, spine: st.spine ?? null, stories, skipped: past.skipped }).complete).toBe(false);
  });
});

describe("#893 углубление не повторяет вопрос банка (флаг record_loop)", () => {
  const q = bank.get("youth-01")!;
  const cue = "Сначала учился в школе в одном городе, а с шестидесятого года — в другом";
  const ask = (noRepeat: boolean): Ask => ({ question: q, item: null, level: "must", recall: { cue, missing: "живая деталь" }, multi: true, ...(noRepeat ? { noRepeat: true as const } : {}) });
  const model = "Вы рассказывали о школе. Где вы ходили в школу в те годы и какой она вам запомнилась?";

  it("повтор вопроса банка → вопрос о недостающем без ИИ; без флага — как было", () => {
    expect(repeatsQuestion("Где вы ходили в школу в те годы и какой она вам запомнилась?", q.ru)).toBe(true);
    expect(repeatsQuestion("А что вам больше всего запомнилось в той школе?", q.ru)).toBe(false);
    expect(questionText(ask(true), model)).toBe(`Вы рассказывали: «${cue}». Расскажите об этом подробнее — что вам особенно запомнилось?`);
    expect(questionText(ask(false), model)).toBe(`Вы рассказывали: «${cue}». Где вы ходили в школу в те годы и какой она вам запомнилась?`);
    // хорошая формулировка модели — как есть
    expect(questionText(ask(true), "А что вам больше всего запомнилось в той школе?")).toBe(`Вы рассказывали: «${cue}». А что вам больше всего запомнилось в той школе?`);
  });
});
