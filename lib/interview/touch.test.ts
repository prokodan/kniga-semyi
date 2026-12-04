// #711 (флаг multi_topic): разметка длинного ответа отдельным шагом ИИ `touch` — параллельно с проверкой полноты, без
// задержки ответа интервью. #712: фраза рядом с отказом не становится cue. #697: тексты углубления без ИИ. #698: два
// решения Данила (экскурсия — только в другую главу; отказ рядом с куском = пропуск темы).
// «Модели» — подмена шагов заглушки: completeness — слабая (как Flash-Lite в прогоне #711: часть пунктов, всё partial),
// touch — золото монолога (lib/interview/multi-topic.fixture.ts). Ключи, база и сеть не нужны.
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { spineFor } from "@/content/questions/spine";
import { DEFAULT_ROUTES } from "@/lib/ai/config";
import { AiUnavailableError, inputSchemas, outputSchemas, type AiInput, type AiOutput } from "@/lib/ai/types";
import type { StoryTouched } from "@/lib/types";
import { bankForPacks } from "./bank";
import { TOUCH_GRACE_LONG_MS, TOUCH_GRACE_MS, TOUCH_LONG_WORDS, TOUCH_WAIT_TURNS, touchGrace } from "./engine";
import { TOUCH_MIN_WORDS, applyTouched, isColorNeed, dropsTopic, lastOfBlock, nameTokens, needKinds, noDeepen, normalizeTouch, pickExcursion, refusalZones, refusedTouch, saysYear, touchItems, touchWorthy, type TouchMark } from "./multi";
import { KIM_EXCURSION_ANSWER, KIM_MONOLOGUES, KIM_PACKS, KIM_PLAIN, goldTouched, setupKim, walkKim } from "./multi-topic.fixture";
import { griefPause, isClosed, saysDeath, wordCount, type SessionState } from "./policy";
import { TENDER_PHRASE, askable, deepenTail, isDeepening, missingQuestion, questionText, recallText, type SpineCtx } from "./spine";

const bank = bankForPacks(KIM_PACKS, "ru", { bookAssembler: true });
const find = (id: string) => bank.get(id);
const q = (id: string) => bank.get(id)!;
const qid = (item: string) => spineFor(KIM_PACKS).find((i) => i.id === item)!.questions[0]!;
const ctxOf = (spine: SpineCtx["spine"] = {}): SpineCtx => ({ packs: KIM_PACKS, spine: { multi_on: true, gender: "m", birth_year: 1940, ...spine } });
const ROOTS = KIM_MONOLOGUES.find((m) => m.trigger === "roots-01")!;
const TRADITIONS = KIM_MONOLOGUES.find((m) => m.trigger === "traditions-01")!;
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Слабая разметка проверки полноты (как Flash-Lite в прогоне #711): только мама, partial. */
const weak = (input: AiInput<"completeness">): StoryTouched[] =>
  input.answer.includes("Нас четверо") && input.spineAll?.some((i) => i.id === "R3")
    ? [{ item: "R3", questionId: "roots-02", level: "partial", missing: ["имя"], cue: "Мама шила на всю улицу", quote: { start: "Мама шила на всю улицу", end: "машинка до ночи стучала" } }]
    : [];

/** Движок: completeness — слабая разметка, touch — золото с задержкой `touchMs` (или своя функция). */
function setup(o: { touchMs?: number; checkMs?: number; touch?: (input: AiInput<"touch">) => Promise<AiOutput<"touch">>; background?: (w: Promise<unknown>) => void } = {}) {
  const t = setupKim({
    multi: true,
    override: {
      completeness: async (input, base) => {
        const res = await base();
        if (o.checkMs) await sleep(o.checkMs);
        return input.spineAll ? { ...res, touched: weak(input) } : res;
      },
      touch: async (input) => {
        if (o.touch) return o.touch(input);
        if (o.touchMs) await sleep(o.touchMs);
        return { touched: goldTouched(input) };
      },
    },
    ...(o.background ? { background: o.background } : {}),
  });
  const touchCalls = () => t.calls.filter((c) => c.step === "touch").map((c) => c.input as AiInput<"touch">);
  return { ...t, touchCalls };
}

describe("#711: шаг touch — контракт и маршрут", () => {
  it("маршрут: модель сильнее Flash-Lite (Flash-Lite в маршруте нет), запасная — другой провайдер", () => {
    const models = DEFAULT_ROUTES.touch.providers.map((p) => p.model);
    expect(models.some((m) => /flash-lite/.test(m))).toBe(false);
    expect(new Set(DEFAULT_ROUTES.touch.providers.map((p) => p.provider)).size).toBe(2);
  });

  it("схемы: вход — вопрос, ответ и открытые пункты; ответ — доказательства, мягок к длине (режет движок)", () => {
    const spineAll = [{ id: "R2", questionId: "roots-06", block: "roots" as const, title: "Кто был в семье", question: "Были ли у вас братья и сёстры?", need: ["родители", "братья и сёстры"], must: ["родители", "братья и сёстры"] }];
    expect(inputSchemas.touch.safeParse({ questionText: "Где вы родились?", block: "roots", answer: "Нас четверо", spineAll }).success).toBe(true);
    expect(inputSchemas.touch.safeParse({ questionText: "Где вы родились?", block: "roots", answer: "Нас четверо", spineAll: [] }).success).toBe(false);
    const entry = { item: "R2", cue: "я".repeat(300), quote: { start: "Нас четверо", end: "Коля, Люба" }, found: [{ need: "имена братьев и сестёр", words: "Валя старшая, я, Коля, Люба" }] };
    expect(outputSchemas.touch.safeParse({ touched: [entry] }).success).toBe(true);
    // уровень модель не решает: поля level в ответе нет, без found — запись без доказательств (движок её отбросит)
    expect(outputSchemas.touch.parse({ touched: [{ item: "R2", cue: "Нас четверо", quote: entry.quote }] }).touched[0]!.found).toEqual([]);
    expect(outputSchemas.touch.safeParse({ touched: [{ ...entry, found: "да" }] }).success).toBe(false);
  });

  it("normalizeTouch: уровень считает движок по доказательствам — full, только когда слова ответа есть у каждой части по фактам", () => {
    const answer = "Отец, Жақсыбек, на железной дороге работал, обходчиком. Апа хлеб пекла на всю родню. Нас трое было: Сара старшая, я и Болат младший. Жизнь была трудная.";
    const items = [
      { id: "R4", need: ["имя папы", "чем он занимался", "один случай или привычка", "живая деталь или чувство"] },
      { id: "R3", need: ["имя мамы", "чем она занималась", "одна черта или привычка", "живая деталь или чувство"] },
      { id: "R2", need: ["имена братьев и сестёр", "кто старше, кто младше", "один случай или черта"] },
      { id: "H1", need: ["какое это было время", "что или кто давал силы", "чему это научило"] },
      { id: "G1", need: ["имена внуков", "чьи это дети", "правнуки, если есть"] },
    ];
    const q0 = { start: "Отец, Жақсыбек", end: "обходчиком" };
    const marks = normalizeTouch(
      [
        // все части по фактам подтверждены словами ответа; красок нет — всё равно full
        { item: "R4", cue: "«Отец, Жақсыбек, на железной дороге работал, обходчиком»", quote: q0, found: [{ need: "имя папы", words: "Отец, Жақсыбек" }, { need: "чем он занимался", words: "на железной дороге работал, обходчиком" }] },
        // имени мамы нет — partial; missing — сначала факты, потом краски, не больше трёх
        { item: "R3", cue: "Апа хлеб пекла на всю родню", quote: q0, found: [{ need: "чем она занималась", words: "Апа хлеб пекла на всю родню" }], refused: true },
        // модель «подтвердила» часть словами, которых в ответе нет, — не засчитано: кто старше — не подтверждено → partial
        { item: "R2", cue: "Нас трое было: Сара старшая, я и Болат младший", quote: q0, found: [{ need: "имена братьев и сестёр", words: "Сара старшая, я и Болат младший" }, { need: "кто старше, кто младше", words: "Марат был самый старший из нас" }] },
        // общая фраза без единой подтверждённой части — записи нет вовсе
        { item: "H1", cue: "Жизнь была трудная", quote: q0, found: [] },
        { item: "H1", cue: "Жизнь была трудная", quote: q0, found: [{ need: "что или кто давал силы", words: "вера и семья давали силы" }] },
        { item: "ZZ", cue: "нет такого пункта", quote: q0, found: [{ need: "имя", words: "Отец" }] },
        // второй раз тот же пункт — первая запись
        { item: "R4", cue: "Отец", quote: q0, found: [{ need: "имя папы", words: "Отец, Жақсыбек" }] },
      ],
      items,
      answer,
    );
    expect(marks.map((m) => `${m.item}:${m.level}`)).toEqual(["R4:full", "R3:partial", "R2:partial"]);
    expect(marks[0]).toMatchObject({ missing: [], cue: "Отец, Жақсыбек, на железной дороге работал, обходчиком" });
    expect(marks[1]).toMatchObject({ missing: ["имя мамы", "одна черта или привычка", "живая деталь или чувство"], refused: true });
    expect(marks[2]!.missing).toEqual(["кто старше, кто младше", "один случай или черта"]);
    // необязательная часть («если есть») и краски не мешают full
    const g1 = normalizeTouch([{ item: "G1", cue: "Сара старшая", quote: q0, found: [{ need: "имена внуков", words: "Сара" }, { need: "чьи это дети", words: "Болат младший" }] }], items, answer);
    expect(g1[0]).toMatchObject({ level: "full", missing: [] });
    // cue не из ответа — берём подтверждённые слова; длинный cue режем по слову
    const odd = normalizeTouch([{ item: "R3", cue: "Мама у рассказчицы пекла хлеб для родственников", quote: q0, found: [{ need: "чем она занималась", words: "Апа хлеб пекла на всю родню" }] }], items, answer);
    expect(odd[0]!.cue).toBe("Апа хлеб пекла на всю родню");
    // минимум пункта костяка обязателен весь (`must`): имя и занятие есть, случая нет — partial («случай» — не краска)
    const r4 = { id: "R4", need: ["имя", "чем занимался", "случай"], must: ["имя", "чем занимался", "случай"] };
    const dad = [{ need: "имя", words: "Отец, Жақсыбек" }, { need: "чем занимался", words: "на железной дороге работал" }];
    expect(normalizeTouch([{ item: "R4", cue: "Отец, Жақсыбек", quote: q0, found: dad }], [r4], answer)[0]).toMatchObject({ level: "partial", missing: ["случай"] });
    expect(normalizeTouch([{ item: "R4", cue: "Отец, Жақсыбек", quote: q0, found: [...dad, { need: "случай", words: "Нас трое было" }] }], [r4], answer)[0]!.level).toBe("full");
    expect(isColorNeed("живая деталь или чувство")).toBe(true);
    expect(isColorNeed("чем он занимался")).toBe(false);
  });

  it("порог: все пять монологов золота #677 E длиннее порога; короткий ответ размечает проверка полноты", () => {
    for (const m of KIM_MONOLOGUES) expect(touchWorthy(m.text), m.trigger).toBe(true);
    expect(Math.min(...KIM_MONOLOGUES.map((m) => wordCount(m.text)))).toBe(TOUCH_MIN_WORDS);
    expect(touchWorthy("Жили в Уштобе, дом саманный, печка посередине.")).toBe(false);
  });
});

describe("#711: шаг touch в интервью", () => {
  it("длинный ответ — один вызов touch: реплика рассказчика и те же открытые пункты, что у проверки полноты; короткий — без touch", async () => {
    const t = setup();
    const s = await t.start();
    await t.answer(s.sessionId, "Родился в Уштобе, в сороковом году.");
    expect(t.touchCalls()).toHaveLength(0);
    const s2 = setup();
    const st = await s2.start();
    await s2.answer(st.sessionId, ROOTS.text);
    const [call] = s2.touchCalls();
    expect(s2.touchCalls()).toHaveLength(1);
    const check = s2.calls.find((c) => c.step === "completeness")!.input as AiInput<"completeness">;
    expect(call).toMatchObject({ questionText: check.questionText, block: "roots", answer: ROOTS.text });
    expect(call!.spineAll.map((i) => i.id)).toEqual(check.spineAll!.map((i) => i.id));
    // у пункта — вопрос банка и минимум по частям: слоты пункта костяка (правило золота #677 E — обязателен весь
    // минимум; «как звали дома» — нет)
    expect(call!.spineAll.find((i) => i.id === "R3")).toMatchObject({
      questionId: "roots-02",
      question: "Расскажите о вашей маме. Какой она была?",
      need: ["имя мамы", "как звали дома (мамы)", "чем занимался(-ась)", "черта или случай", "живая деталь"],
      must: ["имя мамы", "чем занимался(-ась)", "черта или случай", "живая деталь"],
    });
    expect(call!.spineAll.find((i) => i.id === "L1")).toMatchObject({
      need: ["имя мужа или жены", "когда познакомились", "где познакомились", "живая деталь"],
      must: ["имя мужа или жены", "когда познакомились", "где познакомились", "живая деталь"],
    });
    expect(call!.spineAll.find((i) => i.id === "Y2")!.must).toEqual(["что выбрал(а)", "где учился дальше", "когда", "кто повлиял"]);
    expect(call!.spineAll.find((i) => i.id === "T3")!.need.join("; ")).not.toMatch(/для ответа-рецепта/);
    // touch стартует раньше проверки полноты — параллельно, а не после неё
    expect(s2.calls.findIndex((c) => c.step === "touch")).toBeLessThan(s2.calls.findIndex((c) => c.step === "completeness"));
  });

  it("touch успел — по пункту главнее его запись (мама: золото, а не слабая разметка полноты): full закрыты сразу, следующий вопрос — не о рассказанном", async () => {
    const t = setup({ checkMs: 30 });
    const s = await t.start();
    const r = await t.answer(s.sessionId, ROOTS.text);
    const st = await t.state(s.sessionId);
    // #721: папа (R4) в золоте partial — случая в монологе нет: не закрыт, а углубление
    expect(st.covered_question_ids).toEqual(expect.arrayContaining([qid("R2")]));
    expect(st.covered_question_ids ?? []).not.toContain(qid("R4"));
    expect(Object.keys(st.spine?.deepen ?? {})).toEqual(expect.arrayContaining([qid("R3"), qid("R4"), qid("R8")]));
    expect(st.spine?.touch_wait ?? null).toBeNull();
    const story = [...t.repo.stories.values()].find((x) => x.question_id === "roots-01")!;
    expect(story.touched?.map((x) => `${x.item}:${x.level}`)).toEqual(["R2:full", "R4:partial", "R3:partial", "R8:partial", "H4:partial"]);
    expect(story.touched?.find((x) => x.item === "R3")?.missing).toEqual(["имя мамы"]);
    const next = r.type === "nextQuestion" ? r.question.id : r.type === "followup" ? r.questionId : "";
    expect(next).not.toBe(qid("R2"));
  });

  /**
   * Слабая проверка полноты + touch: монолог «Корни» размечается `ms` (по умолчанию дольше ожидания #733), повтор того же
   * входа — сразу (кэш ИИ).
   */
  const SLOW = TOUCH_GRACE_MS + 400;
  function slowRoots(o: { repo?: ReturnType<typeof setupKim>["repo"]; cache?: Map<string, AiOutput<"touch">>; held?: Promise<unknown>[]; always?: boolean; ms?: number } = {}) {
    const cache = o.cache ?? new Map<string, AiOutput<"touch">>();
    const t = setupKim({
      multi: true,
      ...(o.repo ? { repo: o.repo } : {}),
      override: {
        completeness: async (input, base) => ({ ...(await base()), ...(input.spineAll ? { touched: weak(input) } : {}) }),
        touch: async (input) => {
          const key = JSON.stringify(input);
          if (o.always || !cache.has(key)) {
            if (input.answer === ROOTS.text) await sleep(o.ms ?? SLOW);
            cache.set(key, { touched: goldTouched(input) });
          }
          return cache.get(key)!;
        },
      },
      ...(o.held ? { background: (w: Promise<unknown>) => void o.held!.push(w) } : {}),
    });
    return { ...t, cache, touchCalls: () => t.calls.filter((c) => c.step === "touch").map((c) => c.input as AiInput<"touch">) };
  }

  it("#733: touch чуть дольше проверки полноты (в пределах ожидания) — ответ интервью ждёт его, разметка применяется сразу", async () => {
    const t = slowRoots({ ms: 300 });
    const s = await t.start();
    const t0 = performance.now();
    await t.answer(s.sessionId, ROOTS.text);
    const answered = performance.now() - t0;
    // ждали ровно столько, сколько шёл шаг (≈ 300 мс), а не все TOUCH_GRACE_MS
    expect(answered).toBeGreaterThanOrEqual(280);
    expect(answered).toBeLessThan(TOUCH_GRACE_MS - 100);
    const st = await t.state(s.sessionId);
    expect(st.covered_question_ids).toEqual(expect.arrayContaining([qid("R2")]));
    expect(st.spine?.touch_wait ?? null).toBeNull();
    expect(st.current_question_id).not.toBe(qid("R2"));
  });

  it("#733: touch уже готов к концу проверки полноты — ожидания нет вовсе", async () => {
    const t = setup({ checkMs: 60 });
    const s = await t.start();
    const t0 = performance.now();
    await t.answer(s.sessionId, ROOTS.text);
    expect(performance.now() - t0).toBeLessThan(300);
    expect((await t.state(s.sessionId)).covered_question_ids).toEqual(expect.arrayContaining([qid("R2")]));
  });

  it("#733 замер: touch дольше ожидания — ответ интервью ждёт не дольше TOUCH_GRACE_MS сверх проверки полноты; разметка — со следующего хода", async () => {
    const held: Promise<unknown>[] = [];
    const info = vi.spyOn(console, "info").mockImplementation(() => {});
    const t = slowRoots({ held });
    const s = await t.start();
    const t0 = performance.now();
    await t.answer(s.sessionId, ROOTS.text);
    const answered = performance.now() - t0;
    // ответ интервью — проверка полноты (заглушка, миллисекунды) + ожидание 700 мс, а не 1100 мс шага touch
    expect(TOUCH_GRACE_MS).toBe(700);
    expect(answered).toBeGreaterThanOrEqual(TOUCH_GRACE_MS - 20);
    expect(answered).toBeLessThan(TOUCH_GRACE_MS + 250);
    let st = await t.state(s.sessionId);
    // сейчас — разметка проверки полноты (слабая): мама — углубление; братья и сёстры ещё открыты
    expect(Object.keys(st.spine?.deepen ?? {})).toEqual([qid("R3")]);
    expect(st.covered_question_ids ?? []).not.toContain(qid("R2"));
    expect(st.spine?.touch_wait).toMatchObject({ questionId: "roots-01", tries: 1, input: { answer: ROOTS.text } });
    // вызов держат живым до ответа (after() в продукте)
    expect(held).toHaveLength(1);
    expect(info.mock.calls.map((c) => String(c[0])).some((l) => l.includes("дальше не ждём"))).toBe(true);
    info.mockRestore();

    // следующий ход того же процесса: вызов ещё идёт — берём его же (нового вызова с этим входом нет) и дожидаемся:
    // в жизни рассказчик говорил дольше; разметка применена до выбора вопроса
    await t.answer(s.sessionId, KIM_PLAIN);
    expect(t.touchCalls().filter((c) => c.answer === ROOTS.text)).toHaveLength(1);
    st = await t.state(s.sessionId);
    // рассказанное полностью (братья и сёстры) закрыто: вопрос, что уже звучал на этом ходу, — отвечен, остальные —
    // «рассказано»; и следующий вопрос — не о них. #721: папа (R4) — partial, не закрыт
    expect(isClosed(st, qid("R2")), "R2").toBe(true);
    expect(st.covered_question_ids ?? []).not.toContain(qid("R4"));
    expect(st.current_question_id).not.toBe(qid("R2"));
    expect(st.spine?.touch_wait ?? null).toBeNull();
    const story = [...t.repo.stories.values()].find((x) => x.question_id === "roots-01")!;
    expect(story.touched?.map((x) => x.item)).toEqual(expect.arrayContaining(["R2", "R4", "R3", "R8", "H4"]));
    expect(story.touched?.find((x) => x.item === "R4")?.level).toBe("partial");
  });

  it("следующий ход в другом процессе (функция Vercel): тот же вход touch — ответ из кэша ИИ, разметка применена", async () => {
    const held: Promise<unknown>[] = [];
    const a = slowRoots({ held });
    const s = await a.start();
    await a.answer(s.sessionId, ROOTS.text);
    await Promise.all(held); // after(): вызов доработал и лёг в кэш
    const b = slowRoots({ repo: a.repo, cache: a.cache });
    await b.answer(s.sessionId, KIM_PLAIN);
    // тот же вход, что у первого вызова, — по нему и находится ответ в кэше
    expect(b.touchCalls()[0]).toEqual(a.touchCalls()[0]);
    const st = await b.state(s.sessionId);
    expect(isClosed(st, qid("R2")), "R2").toBe(true);
    expect(st.spine?.touch_wait ?? null).toBeNull();
  });

  it("опоздавшая разметка не трогает вопрос, который звучит сейчас", () => {
    const state: SessionState = {};
    const sp = ctxOf();
    const items = touchItems(find, {}, ctxOf(), q("roots-01")).filter((i) => ["R2", "R3", "R4"].includes(i.id));
    const marks = normalizeTouch(goldTouched({ answer: ROOTS.text, spineAll: items }), items, ROOTS.text);
    const r = applyTouched(state, sp, marks, { find, question: q("roots-01"), answer: ROOTS.text, storyId: "s", except: [qid("R4"), qid("R3")] });
    expect(r.covered).toEqual([qid("R2")]);
    expect(r.deepened).toEqual([]);
    expect(r.entries.map((e) => e.item)).toEqual(["R2", "R4", "R3"]); // в stories.touched — всё: кусок нужен сборщику
  });

  it("опоздавшая разметка, которой нет и на следующем ходу (другой процесс, кэш пуст), забывается через TOUCH_WAIT_TURNS ходов", async () => {
    const a = slowRoots();
    const s = await a.start();
    await a.answer(s.sessionId, ROOTS.text);
    expect((await a.state(s.sessionId)).spine?.touch_wait).toMatchObject({ tries: 1 });
    expect(TOUCH_WAIT_TURNS).toBe(2);
    // другой процесс, а модель снова не успевает: опоздавшую разметку прошлого ответа ход не ждёт вовсе
    const b = slowRoots({ repo: a.repo, always: true });
    const t0 = performance.now();
    await b.answer(s.sessionId, KIM_PLAIN);
    expect(performance.now() - t0).toBeLessThan(250);
    const st = await b.state(s.sessionId);
    expect(st.spine?.touch_wait ?? null).toBeNull();
    expect(st.covered_question_ids ?? []).not.toContain(qid("R4"));
  });

  it("touch ничего не отметил, а проверка полноты отметила — её пункты остаются (разметка не беднеет)", async () => {
    const t = setup({ touch: async () => ({ touched: [] }) });
    const s = await t.start();
    await t.answer(s.sessionId, ROOTS.text);
    expect(Object.keys((await t.state(s.sessionId)).spine?.deepen ?? {})).toEqual([qid("R3")]);
  });

  it("touch недоступен — остаётся разметка проверки полноты, разговор идёт", async () => {
    const t = setup({ touch: async () => Promise.reject(new AiUnavailableError("touch", [])) });
    const s = await t.start();
    const r = await t.answer(s.sessionId, ROOTS.text);
    expect(r.type).not.toBe("finished");
    const st = await t.state(s.sessionId);
    expect(Object.keys(st.spine?.deepen ?? {})).toEqual([qid("R3")]);
    expect(st.spine?.touch_wait ?? null).toBeNull();
  });

  it("без флага шаг touch не вызывается ни разу", async () => {
    for (const multi of [undefined, false]) {
      const t = setupKim(multi === undefined ? {} : { multi });
      await walkKim(t);
      expect(t.calls.filter((c) => c.step === "touch")).toHaveLength(0);
    }
  });

  it("с флагом на пяти монологах: touch — на каждый монолог, вопросов меньше, чем без флага", async () => {
    const off = setupKim({});
    const offTurns = (await walkKim(off)).turns;
    const on = setup();
    const { turns } = await walkKim(on);
    const spoken = KIM_MONOLOGUES.filter((m) => turns.some((x) => x.reply === m.text));
    expect(spoken.length).toBeGreaterThanOrEqual(4);
    for (const m of spoken) expect(on.touchCalls().some((c) => c.answer === m.text), m.trigger).toBe(true);
    expect(turns.length).toBeLessThan(offTurns.length);
  });
});

describe("#712: фраза рядом с отказом не становится cue; тема с отказом не углубляется и не возвращается", () => {
  const best: TouchMark = { item: "T3", level: "partial", missing: ["какое блюдо"], cue: "Галя чимчи лучше всех солила", quote: { start: "Хансик, кукси, чимчи каждую осень", end: "в банку, в подвал" } };

  it("зона отказа: предложение с отказом целиком (многоточие его не кончает); отказ отдельной фразой — и предыдущее", () => {
    expect(refusalZones(TRADITIONS.text)).toEqual(["галя чимчи лучше всех солила галя ушла в пятнадцатом не хочу об этом"]);
    expect(refusalZones("Галя чимчи лучше всех солила. Галя ушла в пятнадцатом. Не хочу об этом.")).toEqual(["не хочу об этом", "галя ушла в пятнадцатом"]);
    // «давайте дальше» — просьба идти дальше, а не отказ от сказанного перед этим
    expect(refusalZones("Мама шила на всю улицу. Давайте дальше.")).toEqual(["давайте дальше"]);
    expect(refusalZones(ROOTS.text)).toEqual([]);
  });

  it("cue из предложения с отказом (слов отказа в нём нет, кусок далеко) — тема отклонена", () => {
    expect(refusedTouch(best, TRADITIONS.text)).toBe(true);
    // тот же пункт с cue из рецепта — не отказ
    expect(refusedTouch({ ...best, cue: "капусту на ночь солю, утром промываю" }, TRADITIONS.text)).toBe(false);
    // cue пересказан близко к тексту — тоже в зоне
    expect(refusedTouch({ ...best, cue: "Галя чимчи солила лучше всех" }, TRADITIONS.text)).toBe(true);
    // модель пометила отказ сама — верим, только если отказ в ответе есть
    expect(refusedTouch({ ...best, cue: "На асянди всех собирали", refused: true }, TRADITIONS.text)).toBe(true);
    expect(refusedTouch({ ...best, cue: "Мама шила на всю улицу", refused: true }, ROOTS.text)).toBe(false);
  });

  it("отклонённая тема: вопрос пропущен, не «позже», без углубления, вопрос по пробелу о ней не зададим", () => {
    const state: SessionState = { later_question_ids: [qid("T3")] };
    const sp = ctxOf({ deepen: { [qid("T3")]: { cue: "старое", missing: [], storyId: "s0" } } });
    const r = applyTouched(state, sp, [best], { find, question: q("traditions-01"), answer: TRADITIONS.text, storyId: "s1" });
    expect(r.refused).toEqual([qid("T3")]);
    expect(state.skipped_question_ids).toContain(qid("T3"));
    expect(state.later_question_ids).toEqual([]);
    expect(sp.spine.deepen?.[qid("T3")]).toBeUndefined();
    expect(sp.spine.asked).toContain("T3:told");
    // разметка для книги остаётся (кусок нужен сборщику), но без служебного флага
    expect(r.entries[0]).not.toHaveProperty("refused");
    // позже тот же пункт размечен снова — тема не возвращается
    applyTouched(state, sp, [{ ...best, cue: "капусту на ночь солю" }], { find, question: q("legacy-05"), answer: "Капусту на ночь солю.", storyId: "s2" });
    expect(sp.spine.deepen?.[qid("T3")]).toBeUndefined();
    expect(pickExcursion(state, sp, q("legacy-05"), [best], find)).toBeNull();
  });

  it("монолог traditions-01 целиком: модель взяла cue из фразы с отказом — ни один вопрос её не цитирует, тема не звучит", async () => {
    const zone = refusalZones(TRADITIONS.text)[0]!;
    const t = setupKim({
      multi: true,
      override: {
        // как в прогоне #712: пункт «Лучший повар» с cue из предложения с отказом
        touch: async (input) => ({
          touched: [
            ...goldTouched(input).filter((g) => g.item !== "T3"),
            ...(input.answer === TRADITIONS.text && input.spineAll.some((i) => i.id === "T3")
              ? [{ item: "T3", questionId: "traditions-02", cue: best.cue, quote: best.quote, found: [{ need: "кто готовил", words: "Галя чимчи лучше всех солила" }] }]
              : []),
          ],
        }),
      },
    });
    const { turns, sessionId } = await walkKim(t);
    const flat = (x: string) => x.toLowerCase().replace(/[^\p{L}\d]+/gu, " ").trim();
    for (const turn of turns) for (const m of turn.text.matchAll(/«([^«»]{12,})»/g)) expect(zone, turn.text).not.toContain(flat(m[1]!));
    const after = turns.slice(turns.findIndex((x) => x.reply === TRADITIONS.text) + 1);
    expect(after.map((x) => x.questionId)).not.toContain("traditions-02");
    const st = await t.state(sessionId);
    expect(st.skipped_question_ids).toContain("traditions-02");
    expect(st.later_question_ids ?? []).not.toContain("traditions-02");
    expect(st.spine?.deepen?.["traditions-02"]).toBeUndefined();
  });
});

describe("#697: тексты углубления без ИИ", () => {
  it("шаблоны по виду пункта минимума — один короткий вопрос на «вы»", () => {
    expect(missingQuestion("примерно какие годы")).toBe("А примерно когда это было?");
    expect(missingQuestion("где")).toBe("А где это было?");
    expect(missingQuestion("кто готовил")).toBe("А кто готовил?");
    expect(missingQuestion("имя")).toBe("А как звали этого человека?");
    expect(missingQuestion("по праздникам или каждый день")).toBe("А это бывало по праздникам или каждый день?");
    expect(missingQuestion("вкус, запах или чувство")).toBe("А вкус или запах помните — какими они были?");
    expect(missingQuestion("случай")).toBe("А можете вспомнить какой-нибудь один случай?");
    expect(missingQuestion("живая деталь")).toBe("Расскажите об этом подробнее — что вам особенно запомнилось?");
    for (const m of ["когда", "где", "кто готовил", "имя", "по праздникам", "вкус", "случай", ""]) {
      const text = missingQuestion(m);
      expect(text, m).toMatch(/\?$/);
      expect((text.match(/\?/g) ?? []).length, m).toBe(1);
      expect(text.length, m).toBeLessThanOrEqual(70);
    }
  });

  it("углубление целиком и note для модели: цитата — дословно, вопрос банка заново не задаём", () => {
    const sp = ctxOf({ deepen: { "traditions-01": { cue: "Галя пигоди на базаре продавала", missing: ["вкус, запах или чувство"], storyId: "s" } } });
    const ask = askable(q("traditions-01"), sp)!;
    expect(recallText(ask)).toBe("Вы рассказывали: «Галя пигоди на базаре продавала». А вкус или запах помните — какими они были?");
    expect(ask.note).toContain("углубление: об этом рассказчик уже говорил: «Галя пигоди на базаре продавала» — вопрос банка заново не задавайте: начните с «Вы рассказывали: «Галя пигоди на базаре продавала».»");
    expect(ask.note).toContain("один короткий вопрос о том, чего не хватает");
  });
});

describe("#698: решения Данила (подтверждены 03.12)", () => {
  const partial = (item: string): StoryTouched => ({ item, level: "partial", missing: ["кто готовил"], cue: `cue ${item}`, quote: { start: `start ${item}`, end: `end ${item}` } });

  it("1. экскурсия — только по пункту ДРУГОЙ главы; частичное в своей главе — углублением в свой черёд", () => {
    const home = q("roots-01");
    const state: SessionState = {};
    const sp = ctxOf();
    // R3 «Мама» — must той же главы «Корни»: экскурсии нет, вопрос пункта придёт углублением
    const own = [partial("R3")];
    applyTouched(state, sp, own, { find, question: home, answer: "", storyId: "s" });
    expect(pickExcursion(state, sp, home, own, find)).toBeNull();
    expect(askable(q(qid("R3")), sp)!.recall).toMatchObject({ cue: "cue R3" });
    // тот же расклад с пунктом другой главы (T1 «Блюда дома») — экскурсия есть
    const other = [partial("R3"), partial("T1")];
    applyTouched(state, sp, other, { find, question: home, answer: "", storyId: "s" });
    expect(pickExcursion(state, sp, home, other, find)?.item.id).toBe("T1");
  });

  it("1. на пяти монологах Кима — ровно одна экскурсия, и она в другую главу (work-05 → «Блюда дома»)", async () => {
    const t = setupKim({ multi: true });
    const { turns } = await walkKim(t);
    const ex = turns.filter((x) => x.kind === "f" && x.text.startsWith("Вы рассказывали"));
    expect(ex.map((x) => x.questionId)).toEqual(["work-05"]);
    expect(ex[0]!.text).toContain("пигоди");
  });

  it("2. отказ рядом с куском = пропуск темы, как кнопка «пропустить»: ни уточнением, ни углублением, ни своим вопросом в главе", async () => {
    // монолог с отказом звучит первым ответом — вопрос «О ком скучаете» (H6) ещё впереди, в «Трудных временах»
    const t = setupKim({ multi: true });
    const s = await t.start();
    const h6 = qid("H6");
    const seen: { id: string; text: string }[] = [];
    let r = await t.answer(s.sessionId, TRADITIONS.text);
    for (let i = 0; i < 120 && r.type !== "finished"; i++) {
      if (r.type === "followup") seen.push({ id: r.questionId, text: r.text });
      else if (r.type === "nextQuestion") seen.push({ id: r.question.id, text: r.question.ru });
      else if (r.type === "blockDone" && r.nextQuestion) seen.push({ id: r.nextQuestion.id, text: r.nextQuestion.ru });
      else break;
      r = await t.answer(s.sessionId, KIM_PLAIN);
    }
    expect(seen.length).toBeGreaterThan(20);
    expect(seen.some((x) => x.id === h6)).toBe(false);
    expect(seen.some((x) => /ушла в пятнадцатом|не хочу об этом/.test(x.text))).toBe(false);
    const st = await t.state(s.sessionId);
    expect(st.skipped_question_ids).toContain(h6);
    expect(st.answered_question_ids ?? []).not.toContain(h6);
    expect(st.later_question_ids ?? []).not.toContain(h6);
    expect(st.spine?.deepen?.[h6]).toBeUndefined();
  });
});

describe("#715: отметка экскурсии в уточнении истории (FollowUp.excursion_item)", () => {
  it("ответ на экскурсию — уточнение основной истории с пунктом другой главы; обычные уточнения — без отметки", async () => {
    const t = setupKim({ multi: true });
    const { turns } = await walkKim(t);
    expect(turns.filter((x) => x.kind === "f" && x.text.startsWith("Вы рассказывали")).map((x) => x.questionId)).toEqual(["work-05"]);
    const stories = [...t.repo.stories.values()];
    const work = stories.find((x) => x.question_id === "work-05" && !x.parent_story_id)!;
    expect(work.followups).toEqual([{ question: expect.stringMatching(/^Вы рассказывали: «Галя пигоди/), answer: KIM_EXCURSION_ANSWER, excursion_item: "T1" }]);
    const marked = stories.flatMap((x) => x.followups ?? []).filter((f) => "excursion_item" in f);
    expect(marked).toHaveLength(1);
    // после ответа экскурсия снята: следующие уточнения к той же истории отметки не получают
    expect((await t.state((await t.repo.getSession([...t.repo.sessions.keys()][0]!))!.id)).spine?.excursion ?? null).toBeNull();
  });

  it("без флага отметки нет ни у одного уточнения", async () => {
    for (const multi of [undefined, false]) {
      const t = setupKim(multi === undefined ? {} : { multi });
      await walkKim(t);
      const all = [...t.repo.stories.values()].flatMap((x) => x.followups ?? []);
      expect(all.length).toBeGreaterThan(0);
      expect(all.some((f) => "excursion_item" in f)).toBe(false);
    }
  });
});

describe("#711: опоздавшая разметка и уточнение к тому же рассказу", () => {
  it("уточнение к рассказу, чья разметка опоздала: записи опоздавшей разметки остаются в stories.touched (не затираются разметкой хода)", async () => {
    // монолог размечается дольше ожидания; интервью задаёт уточнение к тому же рассказу; ответ на уточнение — длинный
    // со своей разметкой touch (блюда дома): запись хода не должна стереть опоздавшие записи монолога
    const follow = "Ну что ещё сказать, жили мы дружно, работали много, родители нас в строгости держали, но любили. А по праздникам омани кукси варила на всю родню, это я хорошо помню.";
    const cache = new Map<string, AiOutput<"touch">>();
    const t = setupKim({
      multi: true,
      override: {
        completeness: async (input, base) => {
          const res = await base();
          // на монолог — уточнение (рассказ остаётся открытым), дальше — принят. Не о годе рождения: он в анкете Кима, такое
          // уточнение движок не задаёт (QA-аудит 04.12, п. 1.3)
          return input.answer === ROOTS.text ? { ...res, covered: [], done: false, missing: ["кто жил с вами"], followup: "А кто ещё жил с вами тогда?", touched: [] } : { ...res, touched: [] };
        },
        touch: async (input) => {
          const key = JSON.stringify(input);
          if (!cache.has(key)) {
            if (input.answer === ROOTS.text) await sleep(TOUCH_GRACE_MS + 300);
            const own = input.answer === follow ? [{ item: "T1", cue: "по праздникам омани кукси варила на всю родню", quote: { start: "А по праздникам омани", end: "на всю родню" }, found: [{ need: "какие блюда", words: "кукси варила" }] }] : [];
            cache.set(key, { touched: [...goldTouched(input), ...own] });
          }
          return cache.get(key)!;
        },
      },
    });
    const s = await t.start();
    const r = await t.answer(s.sessionId, ROOTS.text);
    expect(r.type).toBe("followup");
    expect((await t.state(s.sessionId)).spine?.touch_wait).toMatchObject({ questionId: "roots-01" });
    await t.answer(s.sessionId, follow);
    const story = [...t.repo.stories.values()].find((x) => x.question_id === "roots-01" && !x.parent_story_id)!;
    expect(story.touched?.map((x) => x.item)).toEqual(expect.arrayContaining(["R2", "R4", "R3", "R8", "H4", "T1"]));
    const st = await t.state(s.sessionId);
    expect(st.spine?.touch_wait ?? null).toBeNull();
    expect(Object.keys(st.spine?.deepen ?? {})).toEqual(expect.arrayContaining([qid("R3")]));
  });

  it("#712: вопрос уже задан, углубление по нему ждёт, а тему отклонили — ждущее углубление снято", () => {
    const h6 = qid("H6");
    const state: SessionState = { answered_question_ids: [h6], later_question_ids: [] };
    const sp = ctxOf({ deepen: { [h6]: { cue: "В пятнадцатом году она ушла от нас", missing: [], storyId: "s0" } } });
    const mark: TouchMark = { item: "H6", level: "partial", missing: [], cue: "Галя ушла в пятнадцатом", quote: { start: "Галя ушла в пятнадцатом", end: "не хочу об этом" } };
    applyTouched(state, sp, [mark], { find, question: q("traditions-01"), answer: TRADITIONS.text, storyId: "s1" });
    expect(sp.spine.deepen?.[h6]).toBeUndefined();
    // без отказа ждущее углубление закрытого вопроса не трогаем
    const sp2 = ctxOf({ deepen: { [h6]: { cue: "x", missing: [], storyId: "s0" } } });
    applyTouched({ answered_question_ids: [h6] }, sp2, [{ ...mark, cue: "Мама шила на всю улицу", quote: { start: "Мама шила", end: "стучала" } }], { find, question: q("roots-01"), answer: ROOTS.text, storyId: "s1" });
    expect(sp2.spine.deepen?.[h6]).toBeDefined();
  });
});

describe("#735: решения Данила 03.12", () => {
  const kim = needKinds(find, KIM_PACKS);
  const itemsOf = (ids: string[]) => touchItems(find, {}, ctxOf(), q("roots-01")).filter((i) => ids.includes(i.id));

  describe("п. 3: пункт с минимумом из нескольких частей не становится full по одной фразе", () => {
    // kim-talker, ответ о детстве: одна фраза о выборе пути (talkers 47133486643 — Y2 закрыт как full, «Юность» без вопросов)
    const answer = "Школу я в Уштобе кончил, а в пятьдесят седьмом уехал учиться на агронома. Дом саманный был, печка посередине, зимой все у неё грелись, а летом во дворе жили, под навесом.";
    const y2 = itemsOf(["Y2"]);
    const quote = { start: "в пятьдесят седьмом", end: "на агронома" };

    it("Y2 «Выбор пути» (что выбрал, где учился, когда, кто повлиял): «в пятьдесят седьмом… уехал учиться на агронома» → partial", () => {
      // честная модель: показывает слова для двух частей из четырёх
      const honest = normalizeTouch(
        [{ item: "Y2", cue: "в пятьдесят седьмом уехал учиться на агронома", quote, found: [{ need: "что выбрал(а)", words: "учиться на агронома" }, { need: "когда", words: "в пятьдесят седьмом" }] }],
        y2, answer, kim,
      );
      expect(honest[0]).toMatchObject({ level: "partial", missing: ["где учился дальше", "кто повлиял"] });
      // модель «доказывает» все четыре части одной и той же фразой — засчитана одна часть, и год — только словами с годом
      const phrase = "в пятьдесят седьмом уехал учиться на агронома";
      const greedy = normalizeTouch(
        [{ item: "Y2", cue: phrase, quote, found: ["что выбрал(а)", "где учился дальше", "когда", "кто повлиял"].map((need) => ({ need, words: phrase })) }],
        y2, answer, kim,
      );
      expect(greedy[0]!.level).toBe("partial");
      expect(greedy[0]!.missing).toEqual(["где учился дальше", "когда", "кто повлиял"]);
      // «когда» словами без года («уехал учиться») — не засчитано
      const noYear = normalizeTouch([{ item: "Y2", cue: phrase, quote, found: [{ need: "что выбрал(а)", words: "на агронома" }, { need: "когда", words: "уехал учиться" }] }], y2, answer, kim);
      expect(noYear[0]!.missing).toContain("когда");
    });

    it("тот же пункт рассказан целиком (монолог «Юность») — full: у каждой части свои слова ответа", () => {
      const youth = KIM_MONOLOGUES.find((m) => m.trigger === "youth-01")!.text;
      const full = normalizeTouch(
        [{
          item: "Y2", cue: "я в сельхозинститут в Алма-Ату, в пятьдесят восьмом", quote: { start: "Отец сказал", end: "в пятьдесят восьмом" },
          found: [{ need: "что выбрал(а)", words: "в сельхозинститут" }, { need: "где учился дальше", words: "в Алма-Ату" }, { need: "когда", words: "в пятьдесят восьмом" }, { need: "кто повлиял", words: "Отец сказал" }],
        }],
        y2, youth, kim,
      );
      expect(full[0]).toMatchObject({ level: "full", missing: [] });
    });

    it("в интервью: фраза в ответе о детстве не закрывает «Выбор пути» — вопрос остаётся и приходит углублением", async () => {
      const t = setupKim({
        multi: true,
        override: { touch: async (input) => ({ touched: input.answer === answer && input.spineAll.some((i) => i.id === "Y2") ? [{ item: "Y2", cue: "в пятьдесят седьмом уехал учиться на агронома", quote, found: ["что выбрал(а)", "где учился дальше", "когда", "кто повлиял"].map((need) => ({ need, words: "в пятьдесят седьмом уехал учиться на агронома" })) }] : [] }) },
      });
      const s = await t.start();
      await t.answer(s.sessionId, answer);
      const st = await t.state(s.sessionId);
      expect(isClosed(st, qid("Y2"))).toBe(false);
      expect(st.spine?.deepen?.[qid("Y2")]).toMatchObject({ cue: "в пятьдесят седьмом уехал учиться на агронома", missing: ["где учился дальше", "когда", "кто повлиял"] });
      expect(recallText(askable(q(qid("Y2")), ctxOf(st.spine ?? {}))!)).toBe("Вы рассказывали: «в пятьдесят седьмом уехал учиться на агронома». А где это было?");
    });
  });

  describe("п. 3: углубление спрашивает недостающее из минимума, включая фамилию и год (pak, L1 «Муж»)", () => {
    // pak: «Хван Борис, познакомились в 1969 году в автобусе» — в рассказах звучало «Борис» и автобус, без фамилии и года
    const answer = "А с Борисом мы в автобусе познакомились: он мне место уступил и свою остановку проехал. Борис водителем работал, всю жизнь за рулём, и меня потом на работу возил каждое утро.";
    const l1 = itemsOf(["L1"]);
    const quote = { start: "А с Борисом мы в автобусе", end: "свою остановку проехал" };
    const found = [{ need: "имя мужа или жены", words: "с Борисом" }, { need: "где познакомились", words: "в автобусе познакомились" }, { need: "живая деталь", words: "он мне место уступил и свою остановку проехал" }];

    it("почему углубления не было: минимумом была одна часть «когда и где познакомились» — место закрывало и год; теперь год — своя часть", () => {
      expect(l1[0]!.must).toEqual(["имя мужа или жены", "когда познакомились", "где познакомились", "живая деталь"]);
      const marks = normalizeTouch([{ item: "L1", cue: "с Борисом мы в автобусе познакомились", quote, found }], l1, answer, kim);
      // имя есть, но без фамилии; года нет — partial, спросить есть что
      expect(marks[0]).toMatchObject({ level: "partial", missing: ["фамилия", "когда познакомились"] });
      // «когда» словами без года модель доказать не может
      const cheat = normalizeTouch([{ item: "L1", cue: "с Борисом мы в автобусе познакомились", quote, found: [...found, { need: "когда познакомились", words: "мы в автобусе" }] }], l1, answer, kim);
      expect(cheat[0]!.missing).toEqual(["фамилия", "когда познакомились"]);
    });

    it("имя с фамилией и год названы — full; только фамилии нет — partial с вопросом о фамилии", () => {
      const told = "Муж мой, Хван Борис, водителем был. Познакомились мы в шестьдесят девятом в автобусе: он мне место уступил и свою остановку проехал.";
      const all = [{ need: "имя мужа или жены", words: "Хван Борис" }, { need: "когда познакомились", words: "в шестьдесят девятом" }, { need: "где познакомились", words: "в автобусе" }, { need: "живая деталь", words: "он мне место уступил" }];
      expect(normalizeTouch([{ item: "L1", cue: "Муж мой, Хван Борис, водителем был", quote: { start: "Муж мой", end: "остановку проехал" }, found: all }], l1, told, kim)[0]).toMatchObject({ level: "full", missing: [] });
      const noSurname = told.replace("Хван Борис", "Борис");
      const m = normalizeTouch([{ item: "L1", cue: "Муж мой, Борис, водителем был", quote: { start: "Муж мой", end: "остановку проехал" }, found: [{ need: "имя мужа или жены", words: "Муж мой, Борис" }, ...all.slice(1)] }], l1, noSurname, kim);
      expect(m[0]).toMatchObject({ level: "partial", missing: ["фамилия"] });
      // родня и местоимения с большой буквы — не имена
      expect(nameTokens("Муж мой, Борис")).toEqual(["Борис"]);
      expect(nameTokens("Мама Она Отец")).toEqual([]);
      expect(saysYear("в шестьдесят девятом")).toBe(true);
      expect(saysYear("в 1969 году")).toBe(true);
      expect(saysYear("мы в автобусе")).toBe(false);
    });

    it("в интервью: вопрос о муже приходит углублением и спрашивает фамилию и год одним вопросом", async () => {
      const t = setupKim({ multi: true, override: { touch: async (input) => ({ touched: input.answer === answer && input.spineAll.some((i) => i.id === "L1") ? [{ item: "L1", cue: "с Борисом мы в автобусе познакомились", quote, found }] : [] }) } });
      const s = await t.start();
      await t.answer(s.sessionId, answer);
      const st = await t.state(s.sessionId);
      expect(st.spine?.deepen?.["love-01"]).toMatchObject({ missing: ["фамилия", "когда познакомились"] });
      expect(isClosed(st, "love-01")).toBe(false);
      const ask = askable(q("love-01"), ctxOf(st.spine ?? {}))!;
      expect(recallText(ask)).toBe("Вы рассказывали: «с Борисом мы в автобусе познакомились». А фамилию назовёте — и в каком году это было?");
      // только год — вопрос о годе; только фамилия — вопрос о фамилии
      expect(missingQuestion("когда познакомились")).toBe("А примерно когда это было?");
      expect(missingQuestion("фамилия")).toBe("А фамилию назовёте?");
    });
  });

  describe("п. 1: раздел не закрывается целиком по разметке", () => {
    const blockQs = (block: string) => [...new Set(spineFor(KIM_PACKS).filter((i) => i.block === block).map((i) => i.questions[0]!))].filter((id) => Boolean(bank.get(id)));
    const fullMark = (item: string): TouchMark => ({ item, level: "full", missing: [], cue: `рассказ о ${item}`, quote: { start: "a", end: "b" } });

    it("последний открытый вопрос раздела без своих ответов разметка не закрывает — он придёт углублением «Вы рассказывали…»", () => {
      const youth = blockQs("youth");
      const items = spineFor(KIM_PACKS).filter((i) => i.block === "youth" && Boolean(bank.get(i.questions[0]!)));
      const state: SessionState = {};
      const sp = ctxOf();
      const r = applyTouched(state, sp, items.map((i) => fullMark(i.id)), { find, question: q("childhood-01"), answer: "", storyId: "s" });
      // закрыты все, кроме последнего по порядку разметки
      const kept = youth.filter((id) => !isClosed(state, id));
      expect(kept).toHaveLength(1);
      expect(r.covered).toHaveLength(youth.length - 1);
      expect(sp.spine.deepen?.[kept[0]!]).toMatchObject({ missing: [] });
      const ask = askable(q(kept[0]!), sp)!;
      expect(recallText(ask)).toMatch(/^Вы рассказывали: «рассказ о [A-Z]\d». Расскажите об этом подробнее — что вам особенно запомнилось\?$/);
      // и повторная разметка его не закроет
      applyTouched(state, sp, items.map((i) => fullMark(i.id)), { find, question: q("work-01"), answer: "", storyId: "s2" });
      expect(isClosed(state, kept[0]!)).toBe(false);
    });

    it("в разделе уже есть свой ответ — пропуск полностью рассказанных вопросов остаётся", () => {
      const youth = blockQs("youth");
      const items = spineFor(KIM_PACKS).filter((i) => i.block === "youth" && Boolean(bank.get(i.questions[0]!)));
      const state: SessionState = { answered_question_ids: [youth[0]!] };
      const sp = ctxOf();
      applyTouched(state, sp, items.map((i) => fullMark(i.id)), { find, question: q("childhood-01"), answer: "", storyId: "s" });
      expect(youth.every((id) => isClosed(state, id))).toBe(true);
      expect(lastOfBlock(state, sp, q(youth[1]!), find)).toBe(false);
    });

    it("в разделе остаётся другой открытый вопрос (не задет или задет частично) — рассказанный полностью закрывается", () => {
      const state: SessionState = {};
      const sp = ctxOf();
      const r = applyTouched(state, sp, [fullMark("Y2")], { find, question: q("childhood-01"), answer: "", storyId: "s" });
      expect(r.covered).toEqual([qid("Y2")]);
    });

    it("экскурсия не уводит последний обязательный вопрос раздела (talkers 47168573159: «Любовь» — L1 закрыт, L2 ушёл экскурсией, раздел без вопроса)", () => {
      const l2: StoryTouched = { item: "L2", level: "partial", missing: ["годы рождения"], cue: "Потом дети пошли — Ирочка и Серёжа", quote: { start: "Потом дети пошли", end: "Серёжа" } };
      // «Муж или жена» уже рассказан полностью и закрыт — «Дети» остались последним обязательным вопросом «Любви»
      const state: SessionState = { covered_question_ids: ["love-01"] };
      const sp = ctxOf();
      applyTouched(state, sp, [l2], { find, question: q("work-02"), answer: "", storyId: "s" });
      expect(lastOfBlock(state, sp, q("love-06"), find, "work")).toBe(true);
      expect(pickExcursion(state, sp, q("work-02"), [l2], find)).toBeNull();
      // вопрос придёт в своей главе углублением
      expect(recallText(askable(q("love-06"), sp)!)).toMatch(/^Вы рассказывали: «Потом дети пошли — Ирочка и Серёжа»\. /);
      // пока «Муж или жена» открыт — экскурсия к «Детям» возможна, как раньше
      const open: SessionState = {};
      const sp2 = ctxOf();
      applyTouched(open, sp2, [l2], { find, question: q("work-02"), answer: "", storyId: "s" });
      expect(pickExcursion(open, sp2, q("work-02"), [l2], find)?.item.id).toBe("L2");
      // необязательный (nice) вопрос раздел не держит: закрывается разметкой, даже если он последний открытый
      expect(lastOfBlock({ covered_question_ids: ["love-01", "love-06"] }, ctxOf(), q("love-03"), find)).toBe(false);
    });

    it("в интервью: вся «Юность» рассказана в ответе о детстве — в разделе всё равно звучит вопрос, и это углубление", async () => {
      const told = "Школу я в Уштобе кончил, десять классов, на русском учились. Физрук Иван Семёнович в волейбол нас учил. Отец сказал: «Рис — наш хлеб», — и я в сельхозинститут в Алма-Ату, в пятьдесят восьмом.";
      const t = setupKim({
        multi: true,
        override: {
          // «модель» закрывает всю «Юность» одним ответом (как в talkers 47133486643, только целиком)
          touch: async (input) => ({
            touched: input.answer === told
              ? input.spineAll.filter((i) => i.block === "youth").map((i) => {
                  const used = new Set<string>();
                  const words = told.split(/\s+/);
                  const kindOf = needKinds(find, KIM_PACKS);
                  const pick = (need: string) => {
                    for (let n = 2; n <= 3; n++) for (let k = 0; k + n <= words.length; k++) {
                      const w = words.slice(k, k + n).join(" ").replace(/[.,:;!?…—«»]+$/u, "");
                      const kind = kindOf(i.id, need);
                      if (used.has(w) || (kind === "year" && !saysYear(w)) || ((kind === "person" || kind === "spouse") && nameTokens(w).length === 0)) continue;
                      used.add(w);
                      return w;
                    }
                    return "";
                  };
                  return { item: i.id, questionId: i.questionId, cue: "Школу я в Уштобе кончил, десять классов", quote: { start: "Школу я в Уштобе", end: "в пятьдесят восьмом" }, found: i.need.map((need) => ({ need, words: pick(need) })).filter((f) => f.words) };
                })
              : [],
          }),
        },
      });
      const s = await t.start();
      const seen: { id: string; block: string; text: string }[] = [];
      let r = await t.answer(s.sessionId, told);
      for (let i = 0; i < 120 && r.type !== "finished"; i++) {
        if (r.type === "followup") seen.push({ id: r.questionId, block: q(r.questionId)?.block ?? "", text: r.text });
        else if (r.type === "nextQuestion") seen.push({ id: r.question.id, block: r.question.block, text: r.question.ru });
        else if (r.type === "blockDone" && r.nextQuestion) seen.push({ id: r.nextQuestion.id, block: r.nextQuestion.block, text: r.nextQuestion.ru });
        else break;
        r = await t.answer(s.sessionId, KIM_PLAIN);
      }
      const youth = seen.filter((x) => x.block === "youth");
      // ни одного раздела без вопроса
      for (const block of ["roots", "childhood", "youth", "work", "love", "hardship", "traditions", "legacy"]) expect(seen.some((x) => x.block === block), block).toBe(true);
      // в «Юности» — один вопрос, и он углубление по рассказанному, а не вопрос банка заново
      expect(youth).toHaveLength(1);
      expect(youth[0]!.text).toMatch(/^(?:[^«]*)Вы рассказывали: «Школу я в Уштобе кончил, десять классов»/);
    });
  });
});

describe("решения Данила 04.12 (по прогону 47173527943)", () => {
  describe("1. после ответа от 80 слов ждём touch до 1500 мс; короче — 700 мс", () => {
    const long = Array.from({ length: 8 }, () => "Жили мы тогда в Уштобе, дом саманный, печка посередине, зимой у неё грелись.").join(" ");

    it("порог и время ожидания", () => {
      expect([TOUCH_LONG_WORDS, TOUCH_GRACE_MS, TOUCH_GRACE_LONG_MS]).toEqual([80, 700, 1500]);
      expect(wordCount(long)).toBeGreaterThanOrEqual(80);
      expect(touchGrace(long)).toBe(1500);
      expect(touchGrace(ROOTS.text)).toBe(700); // монолог золота — 58 слов
      expect(touchGrace(Array.from({ length: 79 }, () => "слово").join(" "))).toBe(700);
      expect(touchGrace(Array.from({ length: 80 }, () => "слово").join(" "))).toBe(1500);
    });

    it("длинный ответ: touch идёт 1100 мс — ответ интервью дожидается его, разметка применена сразу", async () => {
      const mark = { item: "R4", cue: "дом саманный, печка посередине", quote: { start: "Жили мы тогда в Уштобе", end: "у неё грелись" }, found: [{ need: "чем занимался(-ась)", words: "дом саманный" }] };
      const t = setupKim({ multi: true, override: { touch: async (input) => { if (input.answer === long) await sleep(1100); return { touched: input.answer === long ? [mark] : [] }; } } });
      const s = await t.start();
      const t0 = performance.now();
      await t.answer(s.sessionId, long);
      const answered = performance.now() - t0;
      expect(answered).toBeGreaterThanOrEqual(1050);
      expect(answered).toBeLessThan(TOUCH_GRACE_LONG_MS);
      const st = await t.state(s.sessionId);
      expect(st.spine?.touch_wait ?? null).toBeNull();
      expect(st.spine?.deepen?.[qid("R4")]).toMatchObject({ cue: "дом саманный, печка посередине" });
    });

    it("длинный ответ: touch дольше 1500 мс — дальше не ждём, разметка со следующего хода", async () => {
      const t = setupKim({ multi: true, override: { touch: async (input) => { if (input.answer === long) await sleep(TOUCH_GRACE_LONG_MS + 400); return { touched: [] }; } } });
      const s = await t.start();
      const t0 = performance.now();
      await t.answer(s.sessionId, long);
      const answered = performance.now() - t0;
      expect(answered).toBeGreaterThanOrEqual(TOUCH_GRACE_LONG_MS - 20);
      expect(answered).toBeLessThan(TOUCH_GRACE_LONG_MS + 300);
      expect((await t.state(s.sessionId)).spine?.touch_wait).toMatchObject({ questionId: "roots-01" });
    });
  });

  describe("2. углубление: «Вы рассказывали: «cue».» собирает код, модель пишет только вопрос", () => {
    const cue = "Ближе всех мне Валя была";
    const sp = ctxOf({ deepen: { [qid("C3")]: { cue, missing: ["один случай вместе"], storyId: "s" } } });
    const ask = askable(q(qid("C3")), sp)!;
    const prefix = `Вы рассказывали: «${cue}».`;

    it("это углубление; у вопроса без разметки поведение прежнее", () => {
      expect(isDeepening(ask)).toBe(true);
      const plain = askable(q(qid("C3")), ctxOf())!;
      expect(isDeepening(plain)).toBe(false);
      expect(questionText(plain, "А кто в детстве был вам ближе всех?")).toBe("А кто в детстве был вам ближе всех?");
    });

    it("модель написала вопрос без цитаты — цитата добавлена кодом, дословно", () => {
      expect(questionText(ask, "А почему именно она была вам ближе всех?")).toBe(`${prefix} А почему именно она была вам ближе всех?`);
      // как в прогоне 47173527943: модель сослалась на сказанное своими словами — от неё остаётся только вопрос
      expect(questionText(ask, "Вы упоминали свою сестру Валю. А можете вспомнить какой-нибудь случай с ней?")).toBe(`${prefix} А можете вспомнить какой-нибудь случай с ней?`);
    });

    it("модель написала цитату сама — точно, с ошибкой или пересказом: в тексте всегда цитата из разметки", () => {
      for (const own of [`Вы рассказывали: «${cue}». А почему именно она?`, "Вы рассказывали: «Валя была мне ближе всех». А почему именно она?", "Вы говорили: «сестра Валя». а почему именно она?"]) {
        expect(questionText(ask, own), own).toBe(`${prefix} А почему именно она?`);
      }
    });

    it("годного вопроса от модели нет — вопрос без ИИ, тоже с цитатой", () => {
      const bank = `${prefix} А можете вспомнить какой-нибудь один случай?`;
      expect(recallText(ask)).toBe(bank);
      for (const bad of [null, "", "Спасибо за рассказ.", "А почему она? А когда это было?", "Вы упоминали сестру Валю, а почему именно она была ближе всех?", `А что значит «${cue}»?`, "{\"questionId\": \"childhood-05\"}", `А ${"очень ".repeat(40)}почему?`]) {
        expect(questionText(ask, bad), String(bad)).toBe(bank);
      }
      expect(deepenTail("А почему именно она?")).toBe("А почему именно она?");
      expect(deepenTail("Спасибо.")).toBeNull();
    });

    it("в интервью: модель ни разу не пишет цитату — каждое углубление всё равно начинается с «Вы рассказывали: «…».»", async () => {
      const plainQ = "А что вам особенно запомнилось из этого?";
      const t = setupKim({
        multi: true,
        override: {
          next_question: async (_i, b) => ({ ...(await b()), text: plainQ }),
          completeness: async (_i, b) => {
            const res = await b();
            return res.next ? { ...res, next: { ...res.next, text: plainQ } } : res;
          },
        },
      });
      const { turns } = await walkKim(t);
      const deep = turns.filter((x) => x.text.includes("Вы рассказывали: «"));
      // углубления есть, и у каждого — цитата из разметки и вопрос модели
      expect(deep.length).toBeGreaterThanOrEqual(3);
      for (const x of deep) expect(x.text, x.questionId).toMatch(/Вы рассказывали: «[^«»]+»\. \S/);
      // вопрос после цитаты — от модели; у исторической темы по окну года рождения («Трудные времена») — всегда без ИИ
      const own = deep.filter((x) => x.kind !== "f" && x.text.endsWith(plainQ));
      expect(own.length).toBeGreaterThanOrEqual(2);
      for (const x of own) expect(x.text, x.questionId).toMatch(/Вы рассказывали: «[^«»]+»\. А что вам особенно запомнилось из этого\?$/);
      expect(deep.find((x) => x.questionId === "hardship-02")?.text).toMatch(/^Вы рассказывали: «После войны голодно[^»]*»\. Расскажите об этом подробнее — каким было ваше детство в те годы\?/);
    });
  });
});

describe("блокер ночного замера 04.12 (talkers 47196862644): горе и пауза — отказ темы; по утрате углублений нет", () => {
  // ответ персонажа на «Что давало силы», вопрос 14 прогона: углубление H6 прозвучало с цитатой горя
  const GRIEF_CUE = "в пятнадцатом году Галя моя умерла… прервусь я на минутку, извините… тяжело это вспом…";
  const answer = `Силы давала земля, наш огород, да семья. Галя моя огород вела и пигоди пекла с утра до ночи, на ней всё держалось, так и выжили. А ${GRIEF_CUE}`;
  const h6 = qid("H6");
  const h6mark = { item: "H6", cue: GRIEF_CUE, quote: { start: "А в пятнадцатом году Галя моя умерла", end: "тяжело это вспом…" }, found: [{ need: "кто этот человек", words: "Галя моя" }] };

  it("слова горя и паузы распознаны; память и вежливость — нет", () => {
    for (const yes of [GRIEF_CUE, "Тяжело вспоминать.", "тяжело это вспом…", "Прервусь я на минутку.", "Извините… не могу.", "Простите, я сейчас.", "Не могу об этом говорить.", "Не могу…", "Слёзы сами текут.", "(плачет)", "Больно об этом рассказывать.", "Давайте прервёмся."]) {
      expect(griefPause(yes), yes).toBe(true);
    }
    for (const no of ["Не могу вспомнить, как его звали.", "Извините, забыл, в каком году.", "Простите, а можно повторить вопрос?", "Тяжело было, но жили дружно.", "Мама шила на всю улицу.", "Не могу сказать точно, в сорок седьмом или восьмом."]) {
      expect(griefPause(no), no).toBe(false);
    }
    expect(saysDeath("Галя моя умерла")).toBe(true);
    expect(saysDeath("мужа не стало в девяносто втором")).toBe(true);
    expect(saysDeath("После войны голодно было, весной лебеду ели")).toBe(false);
  });

  it("зона отказа — всё предложение с горем: «Галя моя умерла… прервусь… извините… тяжело это вспом…»", () => {
    const zones = refusalZones(answer);
    expect(zones).toHaveLength(1);
    expect(zones[0]).toContain("галя моя умерла");
    expect(refusedTouch({ cue: GRIEF_CUE, quote: h6mark.quote }, answer)).toBe(true);
    // цитата без слов горя, но из того же предложения — тоже отказ
    expect(refusedTouch({ cue: "в пятнадцатом году Галя моя умерла", quote: h6mark.quote }, answer)).toBe(true);
    // рассказ из другого предложения того же ответа отказом не считается
    expect(refusedTouch({ cue: "Галя моя огород вела и пигоди пекла с утра до ночи", quote: { start: "Галя моя огород вела", end: "так и выжили" } }, answer)).toBe(false);
    // пауза отдельной короткой фразой относится к сказанному перед ней
    expect(refusalZones("В пятнадцатом году Гали не стало. Тяжело вспоминать.")).toEqual(["тяжело вспоминать", "в пятнадцатом году гали не стало"]);
  });

  it("этот текст в интервью: H6 не углубляется, не возвращается, цитата горя не звучит ни в одном вопросе", async () => {
    const t = setupKim({ multi: true, override: { touch: async (input) => ({ touched: input.answer === answer && input.spineAll.some((i) => i.id === "H6") ? [h6mark] : [] }) } });
    const s = await t.start();
    const seen: { id: string; text: string }[] = [];
    let r = await t.answer(s.sessionId, answer);
    const st0 = await t.state(s.sessionId);
    // тема отклонена сразу: вопрос пропущен, углубления нет, «позже» нет, вопрос по пробелу о ней не зададим
    expect(st0.skipped_question_ids).toContain(h6);
    expect(st0.spine?.deepen?.[h6]).toBeUndefined();
    expect(st0.later_question_ids ?? []).not.toContain(h6);
    expect(st0.spine?.asked).toContain("H6:told");
    for (let i = 0; i < 120 && r.type !== "finished"; i++) {
      if (r.type === "followup") seen.push({ id: r.questionId, text: r.text });
      else if (r.type === "nextQuestion") seen.push({ id: r.question.id, text: r.question.ru });
      else if (r.type === "blockDone" && r.nextQuestion) seen.push({ id: r.nextQuestion.id, text: r.nextQuestion.ru });
      else break;
      r = await t.answer(s.sessionId, KIM_PLAIN);
    }
    expect(seen.length).toBeGreaterThan(20);
    expect(seen.some((x) => x.id === h6)).toBe(false);
    expect(seen.some((x) => /умерла|прервусь|тяжело это вспом|извините/.test(x.text))).toBe(false);
    const st = await t.state(s.sessionId);
    expect(st.spine?.deepen?.[h6]).toBeUndefined();
    expect(st.answered_question_ids ?? []).not.toContain(h6);
  });

  it("по утрате углублений нет вообще: H5 и H6 — и без слов горя; вопрос остаётся и звучит как есть", () => {
    expect(noDeepen("H6", { cue: "Скучаю по сестре Вале, она в Караганде живёт", quote: { start: "Скучаю по сестре", end: "в Караганде живёт" } }, "Скучаю по сестре Вале, она в Караганде живёт.")).toBe(true);
    expect(noDeepen("H5", { cue: "әже рассказывала про голод", quote: { start: "әже", end: "голод" } }, "")).toBe(true);
    const state: SessionState = {};
    const sp = ctxOf();
    const mark: TouchMark = { item: "H6", level: "partial", missing: ["одно светлое воспоминание"], cue: "Скучаю по сестре Вале, она в Караганде живёт", quote: { start: "Скучаю по сестре", end: "в Караганде живёт" } };
    const r = applyTouched(state, sp, [mark], { find, question: q("roots-01"), answer: "Скучаю по сестре Вале, она в Караганде живёт.", storyId: "s" });
    expect(r.deepened).toEqual([]);
    expect(sp.spine.deepen?.[h6]).toBeUndefined();
    expect(isClosed(state, h6)).toBe(false);
    expect(pickExcursion(state, sp, q("roots-01"), [mark], find)).toBeNull();
    const ask = askable(q(h6), sp)!;
    expect(ask.recall).toBeUndefined();
    expect(questionText(ask, null)).not.toMatch(/Вы рассказывали/);
  });

  it("смерть супруга: цитата из фразы о смерти углублением не становится; вопрос о муже или жене остаётся обычным", () => {
    const told = "С Галей мы в клубе познакомились, на танцах, а в пятнадцатом её не стало. Дети уже взрослые были.";
    const mark: TouchMark = { item: "L1", level: "partial", missing: ["когда познакомились"], cue: "С Галей мы в клубе познакомились, на танцах", quote: { start: "С Галей мы в клубе", end: "её не стало" } };
    expect(noDeepen("L1", mark, told)).toBe(true);
    const state: SessionState = {};
    const sp = ctxOf({ deepen: { "love-01": { cue: "старое", missing: [], storyId: "s0" } } });
    applyTouched(state, sp, [mark], { find, question: q("roots-01"), answer: told, storyId: "s" });
    expect(sp.spine.deepen?.["love-01"]).toBeUndefined();
    expect(isClosed(state, "love-01")).toBe(false);
    // та же история без слов о смерти — углубление, как раньше
    const alive = "С Галей мы в клубе познакомились, на танцах. Дети уже взрослые.";
    expect(noDeepen("L1", { cue: mark.cue, quote: { start: "С Галей мы в клубе", end: "на танцах" } }, alive)).toBe(false);
    // голод и война — не смерть близкого: углубление остаётся (H3 «После войны голодно было»)
    expect(noDeepen("H3", { cue: "После войны голодно было, весной лебеду ели", quote: { start: "После войны", end: "лебеду ели" } }, "После войны голодно было, весной лебеду ели.")).toBe(false);
  });

  it("последний рубеж: углубление с цитатой горя, смерти или отказа в состоянии сессии (старая запись) вопросом не становится", () => {
    for (const cue of [GRIEF_CUE, "Галя моя умерла в пятнадцатом", "про войну не хочу говорить"]) {
      const sp = ctxOf({ deepen: { [qid("T1")]: { cue, missing: ["кто готовил"], storyId: "s" } } });
      const ask = askable(q(qid("T1")), sp)!;
      expect(ask.recall, cue).toBeUndefined();
      expect(isDeepening(ask), cue).toBe(false);
    }
    // и модель сама процитировать горе не может: её формулировка со словами горя или смерти заменяется вопросом банка
    const plain = askable(q(qid("T1")), ctxOf())!;
    for (const own of [`Вы рассказывали: «${GRIEF_CUE}». А кто готовил?`, "Вы говорили, что Галя умерла в пятнадцатом. А кто у вас дома готовил?", "Понимаю, вам тяжело вспоминать. А какие блюда готовили дома?"]) {
      expect(questionText(plain, own), own).toBe(questionText(plain, null));
    }
    expect(questionText(plain, "А какие блюда готовили у вас дома?")).toBe("А какие блюда готовили у вас дома?");
  });
});

describe("R8 «истории старших» и H4 «переезд 1937» — из одного отрывка монолога roots-01 (ночной замер 04.12)", () => {
  // «Родители из-под Посьета, в тридцать седьмом нас… их привезли в товарняке — хальмони рассказывала, месяц ехали, на
  // стоянках рис варили.» — в прогонах 47196862644 и 47197497149 размечен только как H4
  const both = [
    { item: "H4", cue: "Родители из-под Посьета, в тридцать седьмом нас… их привезли в товарняке", quote: { start: "Родители из-под Посьета", end: "на стоянках рис варили" }, found: [{ need: "кто переезжал", words: "Родители" }, { need: "откуда и куда", words: "из-под Посьета" }, { need: "что помнит или что рассказывали", words: "месяц ехали, на стоянках рис варили" }] },
    { item: "R8", cue: "хальмони рассказывала, месяц ехали, на стоянках рис варили", quote: { start: "Родители из-под Посьета", end: "на стоянках рис варили" }, found: [{ need: "кто рассказывал", words: "хальмони рассказывала" }, { need: "одна история целиком", words: "месяц ехали, на стоянках рис варили" }] },
  ];

  it("один отрывок закрывает оба пункта: слова доказательств у разных пунктов могут совпадать", () => {
    const items = touchItems(find, {}, ctxOf(), q("roots-01")).filter((i) => ["H4", "R8"].includes(i.id));
    expect(items.map((i) => i.id).sort()).toEqual(["H4", "R8"]);
    const marks = normalizeTouch(both, items, ROOTS.text, needKinds(find, KIM_PACKS));
    expect(marks.map((m) => `${m.item}:${m.level}`).sort()).toEqual(["H4:full", "R8:full"]);
  });

  it("в интервью: после монолога roots-01 вопрос «Какие истории рассказывали старшие» (R8) заново не звучит, кусок размечен обоим пунктам", async () => {
    const t = setupKim({ multi: true, override: { touch: async (input) => ({ touched: input.answer === ROOTS.text ? both.filter((b) => input.spineAll.some((i) => i.id === b.item)) : [] }) } });
    const { turns } = await walkKim(t);
    const story = [...t.repo.stories.values()].find((x) => x.question_id === "roots-01" && !x.parent_story_id)!;
    expect(story.touched?.filter((x) => ["H4", "R8"].includes(x.item)).map((x) => `${x.item}:${x.level}`).sort()).toEqual(["H4:full", "R8:full"]);
    expect(turns.map((x) => x.questionId)).not.toContain(qid("R8"));
  });

  it("промпт шага touch: правило «один отрывок — два пункта» и пример пересказа чужого рассказа на месте", () => {
    const prompt = readFileSync("prompts/touch.md", "utf8");
    expect(prompt).toContain("Один и тот же отрывок может закрывать ДВА пункта");
    expect(prompt).toContain("Семейная легенда, история старших");
    // пример — не из золота персонажа: монолог Кима в промпт не подставляем
    expect(prompt).not.toContain("Посьет");
  });
});

describe("решение Данила 04.12 (ночь): горе в чужом ответе не снимает тему", () => {
  // слёзы о маме в ответе на «Где вы родились?»
  const answer = "Родился я в Уштобе, в сороковом году, дом наш на окраине стоял. Мама шила на всю улицу, машинка до ночи стучала… простите, слёзы сами текут, как маму вспомню. Отец бригадиром на рисе был, с утра до ночи на чеке.";
  const mama = { item: "R3", cue: "Мама шила на всю улицу, машинка до ночи стучала", quote: { start: "Мама шила на всю улицу", end: "как маму вспомню" }, found: [{ need: "чем занимался(-ась)", words: "Мама шила на всю улицу" }] };
  const papa = { item: "R4", cue: "Отец бригадиром на рисе был, с утра до ночи на чеке", quote: { start: "Отец бригадиром на рисе был", end: "на чеке" }, found: [{ need: "чем занимался(-ась)", words: "Отец бригадиром на рисе был" }] };
  const BANK = "Расскажите о вашей маме. Какой она была?";

  it("слёзы о маме в ответе на roots-01 → roots-02 звучит из банка, без цитаты, с припиской «Если не хочется — можно пропустить»", async () => {
    expect(q("roots-02").ru).toBe(BANK);
    // модель на каждый вопрос пишет свою формулировку с цитатой — к вопросу о маме она не попадает
    const t = setupKim({
      multi: true,
      override: {
        touch: async (input) => ({ touched: input.answer === answer ? [mama, papa].filter((m) => input.spineAll.some((i) => i.id === m.item)) : [] }),
        next_question: async (_i, b) => ({ ...(await b()), text: "Вы рассказывали: «Мама шила на всю улицу». А как её звали?" }),
        completeness: async (_i, b) => {
          const res = await b();
          return res.next ? { ...res, next: { ...res.next, text: "Вы рассказывали: «Мама шила на всю улицу». А как её звали?" } } : res;
        },
      },
    });
    const s = await t.start();
    let r = await t.answer(s.sessionId, answer);
    const st = await t.state(s.sessionId);
    // тема не снята: вопрос открыт, углубления нет, отметка «бережно» стоит; у папы (без горя) — углубление, как раньше
    expect(isClosed(st, "roots-02")).toBe(false);
    expect(st.skipped_question_ids ?? []).not.toContain("roots-02");
    expect(st.spine?.deepen?.["roots-02"]).toBeUndefined();
    expect(st.spine?.tender).toEqual(["roots-02"]);
    expect(st.spine?.deepen?.["roots-03"]).toMatchObject({ cue: papa.cue });
    let asked: string | null = null;
    for (let i = 0; i < 40 && r.type !== "finished" && asked === null; i++) {
      const next = r.type === "nextQuestion" ? r.question : r.type === "blockDone" ? r.nextQuestion : null;
      if (next?.id === "roots-02") asked = next.ru;
      else r = await t.answer(s.sessionId, KIM_PLAIN);
    }
    expect(asked).toBe(`${BANK} ${TENDER_PHRASE}.`);
    expect(asked).not.toMatch(/Вы рассказывали|шила|слёзы/);
  });

  it("позже мама задета в другом ответе без горя — углубления всё равно нет, вопрос остаётся бережным", () => {
    const state: SessionState = {};
    const sp = ctxOf();
    const items = touchItems(find, state, sp, q("roots-01")).filter((i) => i.id === "R3");
    applyTouched(state, sp, normalizeTouch([mama], items, answer, needKinds(find, KIM_PACKS)), { find, question: q("roots-01"), answer, storyId: "s1" });
    expect(sp.spine.tender).toEqual(["roots-02"]);
    const later: TouchMark = { item: "R3", level: "partial", missing: ["имя мамы"], cue: "Мама кукси варила по праздникам", quote: { start: "Мама кукси варила", end: "по праздникам" } };
    const r = applyTouched(state, sp, [later], { find, question: q("traditions-01"), answer: "Мама кукси варила по праздникам, на всю родню.", storyId: "s2" });
    expect(r.deepened).toEqual([]);
    expect(sp.spine.deepen?.["roots-02"]).toBeUndefined();
    expect(pickExcursion(state, sp, q("traditions-01"), [later], find)).toBeNull();
    const ask = askable(q("roots-02"), sp)!;
    expect(ask).toMatchObject({ tender: true, gentle: `${TENDER_PHRASE}.` });
    expect(questionText(ask, "Вы рассказывали: «Мама кукси варила». А как её звали?")).toBe(`${BANK} ${TENDER_PHRASE}.`);
    // рассказана полностью в другом ответе — вопрос закрывается, как обычно
    applyTouched(state, sp, [{ ...later, level: "full", missing: [] }], { find, question: q("traditions-01"), answer: "Мама кукси варила по праздникам.", storyId: "s3" });
    expect(isClosed(state, "roots-02")).toBe(true);
  });

  it("что пропускается целиком: прямой отказ, H5 и H6, смерть супруга; остальное при горе остаётся вопросом", () => {
    const item = (id: string) => spineFor(KIM_PACKS).find((i) => i.id === id)!;
    const grief = "Мама шила на всю улицу… простите, слёзы сами текут.";
    const m = { cue: "Мама шила на всю улицу", quote: { start: "Мама шила", end: "слёзы сами текут" } };
    expect(refusedTouch(m, grief)).toBe(true);
    expect(dropsTopic(item("R3"), m, grief)).toBe(false); // мама, горе — вопрос остаётся
    expect(dropsTopic(item("R3"), { cue: "про маму не хочу говорить", quote: m.quote }, "Про маму не хочу говорить.")).toBe(true); // прямой отказ (#698)
    expect(dropsTopic(item("H6"), m, grief)).toBe(true); // утрата
    const wife = "С Галей мы в клубе познакомились… в пятнадцатом её не стало, тяжело вспоминать.";
    const w = { cue: "С Галей мы в клубе познакомились", quote: { start: "С Галей мы в клубе", end: "тяжело вспоминать" } };
    expect(dropsTopic(item("L1"), w, wife)).toBe(true); // смерть супруга
    // горе о жене без слов о смерти — вопрос о жене остаётся, бережно
    const missing = "С Галей мы в клубе познакомились… простите, слёзы.";
    expect(dropsTopic(item("L1"), { cue: w.cue, quote: { start: "С Галей мы в клубе", end: "слёзы" } }, missing)).toBe(false);
    // и в состоянии: жена при смерти — пропущена; мама — открыта
    const state: SessionState = {};
    const sp = ctxOf();
    applyTouched(state, sp, [{ item: "L1", level: "partial", missing: [], ...w }, { item: "R3", level: "partial", missing: [], cue: "тяжело вспоминать маму", quote: { start: "тяжело", end: "маму" } }], { find, question: q("work-01"), answer: `${wife} А маму… тяжело вспоминать маму.`, storyId: "s" });
    expect(state.skipped_question_ids).toEqual(["love-01"]);
    expect(sp.spine.tender).toEqual(["roots-02"]);
  });

  it("«извините» без паузы — не горе: углубление по маме остаётся", () => {
    const polite = "Родился я в Уштобе, в сороковом. Мама, извините, шила на всю улицу, машинка до ночи стучала. Отец бригадиром был.";
    expect(griefPause(polite)).toBe(false);
    const state: SessionState = {};
    const sp = ctxOf();
    const r = applyTouched(state, sp, [{ item: "R3", level: "partial", missing: ["имя мамы"], cue: "Мама, извините, шила на всю улицу", quote: { start: "Мама, извините, шила", end: "до ночи стучала" } }], { find, question: q("roots-01"), answer: polite, storyId: "s" });
    expect(r.deepened).toEqual(["roots-02"]);
    expect(sp.spine.tender).toBeUndefined();
  });
});
