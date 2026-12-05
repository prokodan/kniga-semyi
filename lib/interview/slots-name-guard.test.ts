// #851 п. 1–3 (чат V, флаг touch_name_guard вместе с multi_topic): живой баг staging 05.12, семья 5b9735a8… («новая v2+»,
// name_guard: true), ответ на roots-01. Разметка: R3 мама — partial («имя мамы» нет), R4 папа — full (имя есть). Слоты:
// R3.home_name = «омани», R3.occupation, R3.detail; R4.name, R4.trait, R4.detail, R4.occupation. Итог до правки:
// covered = [roots-06, roots-02, roots-05, hardship-03] — вопрос о маме закрыт моделью next_question («уже отвечено» по
// слотам), имя не спрошено; roots-03 (папа) задан заново обычным вопросом банка (разметка опоздала и прошла мимо); уточнение
// «А что вам особенно запомнилось — может, какая-то мелочь?» — без темы.
import { describe, expect, it } from "vitest";
import type { AiInput } from "@/lib/ai/types";
import type { StoryTouched } from "@/lib/types";
import { bankForPacks } from "./bank";
import type { AnswerResult } from "./engine";
import { followupTopic, guardNames, keepUnnamed, nameKnown, realNameValue, reconcileSlots, withTopic, type TouchMark } from "./multi";
import { KIM_PACKS, setupKim } from "./multi-topic.fixture";
import type { SessionState } from "./policy";
import { askable, questionText, type SpineCtx, type SpineState } from "./spine";

const bank = bankForPacks(KIM_PACKS, "ru", { bookAssembler: true });
const find = (id: string) => bank.get(id);
const q = (id: string) => bank.get(id)!;

/** Ответ на roots-01 (staging, story 24e5e472…) — дословно. */
const ROOTS_01 =
  "Ну, значит, родился я в Уштобе в сорок первом году, весной, в марте месяце. Война-то летом началась, а я весной успел. " +
  "Мать потом смеялась: «Ты, Николай, вовремя пришел, до голода». В Уштобе тогда это не город был — так, посёлок. Глина, " +
  "камыш, арыки кругом, лягушки по ночам орут. Родители мои — они из-под Посьета. Это Приморье, Дальний Восток. В тридцать " +
  "седьмом их, всех наших тогда, привезли сюда в товарняке. Я-то сам не помню, а хальмони, бабушка моя, рассказывала: месяц " +
  "ехали, печка-буржуйка одна на весь вагон, на стоянках выбегали, рис варили прямо у путей. Привезли в октябре, а тут уже " +
  "холод, землянки копали. Хальмони говорила: «Земля чужая, а рис растёт». Аппади мой, отец Ким Пётр Санхович, бригадил был " +
  "нарисе, в колхозе. Строгий, слова лишнего не скажет. Вставал в четыре часа, шёл на чек воду смотреть и меня с собой брал. " +
  "А он мне: «Рис воду любит, а хозяин — порядок». Омани шила, на всю улицу шила: и платья, и рубашки, и на свадьбы. Машинка у " +
  "неё была Singer, ещё с Дальнего Востока везли, в узле. Стучала до ночи, а омани пела под неё корейские песни. Я засыпал под " +
  "эту машинку. Нас четверо было: Валя старшая, с тридцать восьмого, потом я, потом Володя, с сорок четвёртого, и Люба " +
  "младшая, с сорок седьмого.";

/** Слоты сессии 2f4b36fe… (staging) после ответа на roots-01. */
const LIVE_SLOTS: NonNullable<SpineState["slots"]> = {
  "R4.name": { sure: true, value: "Ким Пётр Санхович" },
  "R4.trait": { sure: true, value: "строгий, слова лишнего не скажет" },
  "R5.names": { sure: true, value: "хальмони" },
  "R5.story": { sure: true, value: "везли в товарнике месяц, печка-буржуйка, землянки копали" },
  "R2.detail": { sure: true, value: "строгий, вставал рано" },
  "R3.detail": { sure: true, value: "машинка Зингер, пела корейские песни" },
  "R4.detail": { sure: true, value: "вставал в 4 часа, брал меня с собой" },
  "R5.origin": { sure: true, value: "из-под Посьета, Приморье" },
  "R2.siblings": { sure: true, value: "Валя, Володя, Люба" },
  "R2.household": { sure: true, value: "родители, Валя, я, Володя, Люба" },
  "R3.home_name": { sure: true, value: "омани" },
  "R4.home_name": { sure: true, value: "аппади" },
  "R3.occupation": { sure: true, value: "шила на всю улицу" },
  "R4.occupation": { sure: true, value: "бригадир в колхозе" },
  "R2.sibling_order": { sure: true, value: "Валя старшая, я, Володя, Люба младшая" },
};

/** Разметка истории (stories.touched) — R3 и R4 из неё. */
const LIVE_TOUCHED: TouchMark[] = [
  { item: "R3", level: "partial", missing: ["имя мамы", "черта или случай"], cue: "Омани шила. На всю улицу шила. Машинка у неё была Зингер. Стучала до ночи, а омани пела под неё корейские песни", quote: { start: "Омани шила. На всю улицу шила", end: "корейские песни" } },
  { item: "R4", level: "full", missing: [], cue: "Аппади мой, отец Ким Пётр Санхович, бригадир в колхозе, строгий, слова лишнего не скажет", quote: { start: "Аппади мой, отец Ким Пётр", end: "и меня с собой брал" } },
  { item: "R5", level: "partial", missing: ["откуда"], cue: "а хальмони, бабушка моя, рассказывала. Месяц ехали. Печка-буржуйка — одна на весь вагон", quote: { start: "а хальмони, бабушка моя, рассказывала", end: "а рис растёт" } },
];

const liveCtx = (spine: Partial<SpineState> = {}): SpineCtx => ({
  packs: KIM_PACKS,
  spine: { multi_on: true, name_guard: true, gender: "m", birth_year: 1940, packs: KIM_PACKS, slots: structuredClone(LIVE_SLOTS), ...spine },
});
const liveState = (): SessionState => ({ answered_question_ids: ["roots-01"], covered_question_ids: [] }) as unknown as SessionState;

describe("#851 п. 1: имя в слоте — только настоящее", () => {
  it.each(["омани", "аппади", "хальмони", "апа", "көке", "мама", "отец", "Хальмони", "бабушка моя", "хальмони и харабай", "", null])("«%s» — не имя", (v) =>
    expect(realNameValue(v)).toBe(false),
  );
  it.each(["Ким Пётр Санхович", "Күләш-апа", "бабушка Анна", "анна", "Галя Тен"])("«%s» — имя", (v) => expect(realNameValue(v)).toBe(true));

  it("слоты staging: папа назван, мама и бабушки — нет", () => {
    const s = liveCtx().spine;
    expect(nameKnown("R4", s)).toBe(true);
    expect(nameKnown("R3", s)).toBe(false);
    expect(nameKnown("R5", s)).toBe(false); // «хальмони» в R5.names — обращение
  });

  it("guardNames: R4 с именем — full; R5 «хальмони» в слоте имени не засчитывает — «имя» первым", () => {
    const got = guardNames(LIVE_TOUCHED, liveCtx().spine, ROOTS_01);
    expect(got.map((m) => [m.item, m.level, m.missing])).toEqual([
      ["R3", "partial", ["имя мамы", "черта или случай"]],
      ["R4", "full", []],
      ["R5", "partial", ["имя", "откуда"]],
    ]);
  });

  it("«уже отвечено» модели не закрывает маму без имени; папу с именем — закрывает", () => {
    expect(keepUnnamed(["roots-06", "roots-02", "roots-03"], liveCtx())).toEqual(["roots-06", "roots-03"]);
    expect(keepUnnamed(["roots-06", "roots-02"], liveCtx({ name_guard: undefined }))).toEqual(["roots-06", "roots-02"]);
  });
});

describe("#851 п. 1–2: путь по слотам (reconcileSlots) на данных staging", () => {
  it("roots-02 (мама, «омани») — углубление с вопросом имени, не закрыт", () => {
    const sp = liveCtx();
    const state = liveState();
    expect(reconcileSlots(state, sp, q("roots-02"), { find, texts: [ROOTS_01], touched: [], storyId: "s1", home: "roots" })).toBe("deepen");
    expect(state.covered_question_ids).not.toContain("roots-02");
    expect(sp.spine.deepen?.["roots-02"]?.missing[0]).toBe("имя");
    const text = questionText(askable(q("roots-02"), sp)!, null)!;
    expect(text).toMatch(/^Вы рассказывали: «Омани шила, на всю улицу шила/);
    expect(text).toMatch(/Вы называли её омани, а как её звали по имени\?$/);
  });

  it("roots-02 с разметкой истории — цитата из разметки", () => {
    const sp = liveCtx();
    reconcileSlots(liveState(), sp, q("roots-02"), { find, texts: [ROOTS_01], touched: LIVE_TOUCHED as StoryTouched[], storyId: "s1", home: "roots" });
    expect(questionText(askable(q("roots-02"), sp)!, "А какой была ваша мама?")).toMatch(/^Вы рассказывали: «Омани шила\. На всю улицу шила.*». Вы называли её омани, а как её звали по имени\?$/);
  });

  it("roots-03 (папа): имя и всё остальное известно — пропуск, а не вопрос банка заново", () => {
    const sp = liveCtx();
    const state = liveState();
    expect(reconcileSlots(state, sp, q("roots-03"), { find, texts: [ROOTS_01], storyId: "s1", home: "roots" })).toBe("skip");
    expect(state.covered_question_ids).toContain("roots-03");
    expect(sp.spine.asked).toContain("R4:told");
  });

  it("roots-03: чего-то не хватает (нет случая) — углубление «Вы рассказывали: «…». А <недостающее>?»", () => {
    const sp = liveCtx();
    delete sp.spine.slots!["R4.detail"];
    expect(reconcileSlots(liveState(), sp, q("roots-03"), { find, texts: [ROOTS_01], storyId: "s1", home: "roots" })).toBe("deepen");
    const text = questionText(askable(q("roots-03"), sp)!, "А каким был ваш папа? Что вы о нём помните?")!;
    expect(text).toMatch(/^Вы рассказывали: «[^»]+»\. /);
    expect(text).not.toContain("А каким был ваш папа");
  });

  it("слотов пункта нет — вопрос обычный; без флага — ничего не меняем", () => {
    const sp = liveCtx();
    expect(reconcileSlots(liveState(), sp, q("childhood-01"), { find, texts: [ROOTS_01], storyId: "s1", home: "roots" })).toBeNull();
    const off = liveCtx({ name_guard: undefined });
    const state = liveState();
    expect(reconcileSlots(state, off, q("roots-03"), { find, texts: [ROOTS_01], storyId: "s1", home: "roots" })).toBeNull();
    expect(state.covered_question_ids).toEqual([]);
    expect(off.spine.deepen).toBeUndefined();
  });

  it("углубление уже ждёт без имени (R5 «откуда») — имя добавляется первым", () => {
    const sp = liveCtx({ deepen: { "roots-04": { cue: "а хальмони, бабушка моя, рассказывала. Месяц ехали", missing: ["откуда"], storyId: "s1" } } });
    expect(reconcileSlots(liveState(), sp, q("roots-04"), { find, texts: [ROOTS_01], storyId: "s1", home: "roots" })).toBe("deepen");
    expect(sp.spine.deepen!["roots-04"]!.missing).toEqual(["имя", "откуда"]);
    expect(questionText(askable(q("roots-04"), sp)!, null)).toMatch(/А как звали ваших бабушек и дедушек\?$/);
  });
});

describe("#851 п. 3: уточнение называет тему", () => {
  it("«мелочь» — о папе, о маме, о жене", () => {
    const s: SpineState = { gender: "m" };
    const t = "А что вам особенно запомнилось — может, какая-то мелочь?";
    expect(withTopic(t, followupTopic("R4", s))).toBe("А что вам особенно запомнилось о папе — может, какая-то мелочь?");
    expect(withTopic(t, followupTopic("R3", s))).toBe("А что вам особенно запомнилось о маме — может, какая-то мелочь?");
    expect(withTopic(t, followupTopic("L1", s))).toBe("А что вам особенно запомнилось о жене — может, какая-то мелочь?");
    expect(withTopic("Расскажите об этом подробнее — что вам особенно запомнилось?", "о папе")).toBe("Расскажите об этом подробнее — что вам особенно запомнилось о папе?");
  });
  it("тема уже есть или неизвестна — как есть", () => {
    expect(withTopic("А что вам особенно запомнилось о нём?", "о папе")).toBe("А что вам особенно запомнилось о нём?");
    expect(withTopic("А что вам особенно запомнилось — может, какая-то мелочь?", followupTopic("X9", {}))).toBe("А что вам особенно запомнилось — может, какая-то мелочь?");
    expect(withTopic("А кто был рядом с вами тогда?", "о папе")).toBe("А кто был рядом с вами тогда?");
  });
});

describe("#851 движок на данных staging: модель закрыла маму «уже отвеченной» и выбрала папу", () => {
  const FIRST_PICK = { questionId: "roots-03", bridge: "", alreadyAnswered: ["roots-06", "roots-02"], text: "А каким был ваш папа? Что вы о нём помните?" };
  const slotsOut = Object.entries(LIVE_SLOTS).map(([id, v]) => ({ id, value: v.value, sure: true }));
  const MELOCH = "А что вам особенно запомнилось — может, какая-то мелочь?";

  function setup(nameGuard: boolean, o: { papaFollowup?: boolean } = {}) {
    return setupKim({
      multi: true,
      nameGuard,
      override: {
        completeness: async (input: AiInput<"completeness">) => {
          const first = input.answer.includes("родился я в Уштобе");
          if (o.papaFollowup && /папа строгий/i.test(input.answer)) return { covered: [], missing: ["случай"], followup: MELOCH, done: false, offTopicBlock: null, slots: [], touched: [] };
          return {
            covered: [...input.minimum],
            missing: [],
            followup: null,
            done: true,
            offTopicBlock: null,
            slots: first ? slotsOut : [],
            touched: [],
            ...(input.next && first ? { next: FIRST_PICK } : {}),
          };
        },
        next_question: async () => FIRST_PICK,
        touch: async () => ({ touched: [] }),
      },
    });
  }
  const nextText = (r: AnswerResult) => (r.type === "nextQuestion" ? r.question : r.type === "blockDone" ? r.nextQuestion : null);

  it("с флагом: roots-02 — углубление с вопросом имени; roots-03 не задан голым вопросом банка", async () => {
    const t = setup(true);
    const s = await t.start();
    expect(s.question?.id).toBe("roots-01");
    const r = await t.answer(s.sessionId, ROOTS_01);
    const next = nextText(r)!;
    const st = await t.state(s.sessionId);
    expect(st.covered_question_ids ?? []).not.toContain("roots-02");
    expect(next.id).not.toBe("roots-03");
    expect(next.id).toBe("roots-02");
    expect(next.ru).toMatch(/^Вы рассказывали: «Омани шила/);
    expect(next.ru).toMatch(/как её звали по имени\?$/);
    expect(st.covered_question_ids).toContain("roots-03"); // папа рассказан полностью — пропуск
  });

  it("без флага — как было: мама закрыта «уже отвеченной», папа — вопросом банка", async () => {
    const t = setup(false);
    const s = await t.start();
    const r = await t.answer(s.sessionId, ROOTS_01);
    const st = await t.state(s.sessionId);
    expect(st.covered_question_ids).toContain("roots-02");
    expect(nextText(r)!.id).toBe("roots-03");
  });

  it("уточнение к ответу о папе называет тему («…запомнилось о папе…»); без флага — как было", async () => {
    for (const flag of [true, false]) {
      const t = setup(flag, { papaFollowup: true });
      const s = await t.start();
      // до папы: ответ без слотов и без «уже отвечено» на roots-01, модель выбирает roots-03
      const st0 = await t.state(s.sessionId);
      st0.current_question_id = "roots-03";
      // имя папы уже известно (из roots-01) — правило имён его не спрашивает, звучит уточнение
      st0.spine!.slots = { ...(st0.spine!.slots ?? {}), "R4.name": { value: "Ким Пётр Санхович", sure: true } };
      const sess = (await t.repo.getSession(s.sessionId))!;
      await t.repo.saveState(sess.id, st0);
      const r = await t.answer(s.sessionId, "Папа строгий, слова лишнего не скажет. Вставал рано, но нас любил.");
      expect(r.type).toBe("followup");
      if (r.type !== "followup") continue;
      expect(r.text).toBe(flag ? "А что вам особенно запомнилось о папе — может, какая-то мелочь?" : MELOCH);
    }
  });
});
