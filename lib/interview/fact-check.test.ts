// #893 (флаг record_loop): персонализированный вопрос без выдуманных фактов — проверка без ИИ и путь через движок.
import { describe, expect, it } from "vitest";
import { bankForPacks } from "./bank";
import { familyAlias, inventsFacts, questionFacts, unsupportedFacts } from "./fact-check";
import { KIM_PACKS, setupKim } from "./multi-topic.fixture";
import { questionText, type Ask } from "./spine";

/** Ответ про дом в городе A, позже — переезд в город B (как у Хан Бориса в #893). */
const HOUSE_A = "Детство моё прошло в Кызылорде. Дом у нас был саманный, с большим огородом, отец его сам строил.";
const MOVE_B = "А в шестидесятом году мы всей семьёй переехали в Алма-Ату, я там пошёл в восьмой класс.";

describe("#893 факты формулировки модели — только из сказанного", () => {
  const src = { said: [HOUSE_A, MOVE_B], known: ["Каким был дом вашего детства?"] };

  it("«дом в городе B» отклоняется: B прозвучал, но о переезде, а не о доме", () => {
    expect(unsupportedFacts("Каким был дом, в котором вы жили в Алма-Ате?", src)).toBe(1);
    // пример из #893 целиком: город и год — от переезда, дом — из другого рассказа
    expect(unsupportedFacts("Каким был дом, в котором вы жили в Алмате, когда вы переехали туда в шестидесятом году?", src)).toBeGreaterThan(0);
  });

  it("в одном ответе: дом в A, потом переезд в B — «дом в B» всё равно отклоняется", () => {
    const one = { said: [`${HOUSE_A} ${MOVE_B}`], known: [] };
    expect(unsupportedFacts("Каким был дом, в котором вы жили в Алма-Ате?", one)).toBe(1);
    expect(unsupportedFacts("Каким был ваш дом в Кызылорде?", one)).toBe(0);
  });

  it("дом в городе A — как сказано — проходит; падеж и ё не мешают", () => {
    expect(unsupportedFacts("Каким был ваш саманный дом в Кызылорде?", src)).toBe(0);
    expect(unsupportedFacts("А кто строил ваш дом в Кызылорде?", src)).toBe(0);
    // переезд в B в шестидесятом — сказано, вопрос про переезд
    expect(unsupportedFacts("Как вы переехали в Алма-Ату в 1960 году?", src)).toBe(0);
  });

  it("город, имя или год, которых не было вовсе, — отклоняются", () => {
    expect(unsupportedFacts("Каким был ваш дом в Чимкенте?", src)).toBe(1);
    expect(unsupportedFacts("Как звали вашего соседа Ахмета?", src)).toBe(1);
    expect(unsupportedFacts("Каким был ваш дом в 1955 году?", src)).toBe(1);
    expect(unsupportedFacts("Сколько вас было — трое детей?", src)).toBe(1);
  });

  it("известное без привязки: слоты, вопрос банка, имя рассказчика; «Вы» с заглавной — не имя", () => {
    const known = { said: [HOUSE_A], known: ["имя мамы: Күләш", "Ким Николай Петрович"] };
    expect(unsupportedFacts("А чем занималась ваша мама, Күләш-апа?", known)).toBe(0);
    expect(unsupportedFacts("Николай Петрович, а каким был ваш дом?", known)).toBe(0);
    expect(unsupportedFacts("Каким Вы помните ваш дом?", known)).toBe(0);
    expect(questionFacts("Каким Вы помните ваш дом?").facts).toEqual([]);
  });

  it("без фактов — нечего проверять; «семью» — не число", () => {
    expect(unsupportedFacts("А что вам больше всего запомнилось в том доме?", { said: [], known: [] })).toBe(0);
    expect(unsupportedFacts("Как вы кормили свою семью в те годы?", { said: [], known: [] })).toBe(0);
  });

  it("псевдоним семьи — не сам id", () => {
    const a = familyAlias("c3dc4316-0000-4000-8000-000000000001");
    expect(a).toMatch(/^f[0-9a-z]+$/);
    expect(a).not.toContain("c3dc4316");
    expect(familyAlias("c3dc4316-0000-4000-8000-000000000001")).toBe(a);
  });

  it("углубление: проверяется только вопрос после цитаты; отклонён → вопрос о недостающем без ИИ", () => {
    const bank = bankForPacks(KIM_PACKS, "ru", { bookAssembler: true });
    const q = bank.get("youth-01")!;
    const cue = "Сначала учился в школе в Кызылорде, а с шестидесятого года — в Алма-Ате";
    const ask: Ask = { question: q, item: null, level: "must", recall: { cue, missing: "живая деталь" }, multi: true, noRepeat: true };
    const model = `Вы рассказывали: «${cue}». А какой была ваша учительница Мария Ивановна?`;
    expect(inventsFacts(ask, model, { said: [cue], known: [q.ru] })).toBe(true);
    expect(inventsFacts(ask, `Вы рассказывали: «${cue}». А какой была ваша школа в Кызылорде?`, { said: [cue], known: [q.ru] })).toBe(false);
    // что звучит при отклонении — как у questionText без формулировки модели
    expect(questionText(ask, null)).toBe(`Вы рассказывали: «${cue}». Расскажите об этом подробнее — что вам особенно запомнилось?`);
  });
});

describe("#893 движок: формулировка с «домом в городе B» не звучит (флаг record_loop)", () => {
  const BAD = "Каким был дом, в котором вы жили в Алма-Ате?";
  const next = (text: string) => ({
    next_question: (input: { candidateQuestions: { id: string }[] }) => ({ questionId: input.candidateQuestions[0]!.id, bridge: "", alreadyAnswered: [], text }),
  });

  /** Два ответа: про дом в A, потом про переезд в B. Текст первого основного вопроса после второго ответа. */
  async function afterTwo(o: { recordLoop: boolean; text: string }) {
    const t = setupKim({ multi: true, nameGuard: true, recordLoop: o.recordLoop, override: next(o.text) as never });
    const s = await t.start();
    const question = (r: Awaited<ReturnType<typeof t.answer>>) => (r.type === "nextQuestion" ? r.question : r.type === "blockDone" ? r.nextQuestion : null);
    await t.answer(s.sessionId, `${HOUSE_A} Жили бедно, но дружно, соседи помогали друг другу, все дети бегали вместе на речку.`);
    let r = await t.answer(s.sessionId, `${MOVE_B} Город был большой, зелёный, арыки вдоль улиц.`);
    for (let i = 0; i < 6 && !question(r); i++) r = await t.answer(s.sessionId, "Да, всё так и было, больше добавить нечего, спасибо, давайте дальше.");
    return { shown: question(r)?.ru ?? "", state: await t.state(s.sessionId) };
  }

  it("с флагом: формулировка отклонена, звучит вопрос банка; счётчик в spine.fact_rejected", async () => {
    const r = await afterTwo({ recordLoop: true, text: BAD });
    expect(r.shown).not.toBe("");
    expect(r.shown).not.toMatch(/Алма-Ат/);
    expect(r.state.spine?.fact_rejected ?? 0).toBeGreaterThan(0);
  });

  it("без флага — как было: формулировка модели звучит", async () => {
    const r = await afterTwo({ recordLoop: false, text: BAD });
    expect(r.shown).toBe(BAD);
    expect(r.state.spine?.fact_rejected).toBeUndefined();
  });

  it("с флагом: верная деталь (дом в Кызылорде) — формулировка модели звучит", async () => {
    const good = "Каким был ваш саманный дом в Кызылорде?";
    const r = await afterTwo({ recordLoop: true, text: good });
    expect(r.shown).toBe(good);
  });
});
