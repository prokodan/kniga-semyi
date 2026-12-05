// #851 (флаг touch_name_guard): staging, семья cefa1422…, ответ roots-01 — разметка отметила R3 «мама», R4 «папа», R5
// «бабушки и дедушки» как full с missing [], хотя имени мамы и бабушки в ответе нет («Мать потом смеялась…»). Интервью
// пропустило вопросы, стена оплаты — после 2 вопросов, глава «Корни» с пробелами R3 R4 R5. С флагом full у пунктов,
// чей минимум требует имени, — только с именем человека в куске ответа; иначе partial с missing «имя» → углубление
// «Вы рассказывали: «…». А как звали вашу маму?». Без флага — байт в байт как раньше (снимок multi-topic-off и сверка ниже).
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { spineFor } from "@/content/questions/spine";
import { bankForPacks } from "./bank";
import { applyTouched, guardNames, personNamed, type TouchMark } from "./multi";
import { KIM_PACKS, setupKim, walkKim } from "./multi-topic.fixture";
import type { SessionState } from "./policy";
import { NAME_ITEMS, askable, questionText, recallText, type SpineCtx } from "./spine";

const bank = bankForPacks(KIM_PACKS, "ru", { bookAssembler: true });
const find = (id: string) => bank.get(id);
const q = (id: string) => bank.get(id)!;
const ctxOf = (spine: SpineCtx["spine"] = {}): SpineCtx => ({ packs: KIM_PACKS, spine: { multi_on: true, name_guard: true, gender: "m", birth_year: 1940, ...spine } });

/** Ответ на roots-01 в духе staging-ответа (cefa1422…): мама, папа, бабушка — без имён. «Мать потом смеялась…» — дословно. */
const ROOTS =
  "Родился я в Уштобе, в сорок первом году, в бараке у самой станции. Отец бригадиром на рисе работал, с утра до ночи на " +
  "чеке. Мать потом смеялась: в войну, говорит, тебя в корыте качали, люльки не было. Хальмони с нами жила, пела по-корейски.";

const full = (item: string, cue: string, start: string, end: string): TouchMark => ({ item, level: "full", missing: [], cue, quote: { start, end } });
/** Разметка «как на staging»: R3, R4, R5 — full без missing. */
const STAGING: TouchMark[] = [
  full("R3", "Мать потом смеялась: в войну тебя в корыте качали", "Мать потом смеялась", "люльки не было"),
  full("R4", "Отец бригадиром на рисе работал", "Отец бригадиром", "на чеке"),
  full("R5", "Хальмони с нами жила, пела по-корейски", "Хальмони с нами жила", "пела по-корейски"),
];

describe("#851 пункты, чей минимум требует имени", () => {
  it("R3, R4, R5, L1 — в минимуме (слоты костяка) есть имя", () => {
    const spine = spineFor(KIM_PACKS);
    for (const id of NAME_ITEMS) {
      const item = spine.find((i) => i.id === id)!;
      expect(item.slots?.some((s) => /^(имя|имена)\s/u.test(s.label)), id).toBe(true);
    }
  });
});

describe("#851 имя человека в словах (personNamed)", () => {
  it.each([
    "Мать потом смеялась: в войну тебя в корыте качали",
    "Мама шила на всю улицу, машинка до ночи стучала",
    "Отец бригадиром на рисе работал",
    "Хальмони с нами жила, пела по-корейски",
    "хальмони рассказывала, месяц ехали",
    "Омани шила, аппади на чеке",
    "Апа строгая была",
    "Көке на базаре работал",
    "Мама в Уштобе шила, потом в Ташкент уехали",
    "Родители из-под Посьета, в Казахстан привезли",
    "Помню, бабушка пела.",
  ])("«%s» — имени нет", (words) => expect(personNamed(words)).toBe(false));

  it.each([
    "Аппади, Ким Пётр Санхович, бригадир на рисе был",
    "Омани, Ли Анна, шила на всю улицу",
    "маму звали Анна",
    "Анна-апа шила на всю улицу",
    "Ли Анна шила на всю улицу",
    "мама, Анна Петровна, в школе работала",
    "с Валей ловили рыбу",
    "увидел Галю Тен, учительницу",
  ])("«%s» — имя есть", (words) => expect(personNamed(words)).toBe(true));
});

describe("#851 guardNames: строка staging-ответа", () => {
  it("R3, R4, R5 full без имени → partial, missing «имя» первым", () => {
    const got = guardNames(STAGING, {}, ROOTS);
    expect(got.map((m) => [m.item, m.level, m.missing])).toEqual([
      ["R3", "partial", ["имя"]],
      ["R4", "partial", ["имя"]],
      ["R5", "partial", ["имя"]],
    ]);
  });

  it("имя в куске — full остаётся; имя известно из слота — тоже", () => {
    const answer = "Отец, Ким Пётр Санхович, бригадиром на рисе работал. Мать потом смеялась над этим.";
    const r4 = full("R4", "Отец, Ким Пётр Санхович, бригадиром", "Отец, Ким Пётр", "на рисе работал");
    const r3 = full("R3", "Мать потом смеялась", "Мать потом смеялась", "над этим");
    expect(guardNames([r4], {}, answer)[0]).toEqual(r4);
    expect(guardNames([r3], { slots: { "R3.name": { value: "Анна", sure: true } } } as SpineCtx["spine"], answer)[0]).toEqual(r3);
  });

  it("имя другого человека вне куска не засчитывает маму", () => {
    const answer = `${ROOTS} Нас четверо: Валя старшая, я, Коля, Люба.`;
    expect(guardNames([STAGING[0]!], {}, answer)[0]).toMatchObject({ level: "partial", missing: ["имя"] });
  });

  it("пункты без имени в минимуме (R8, H4) и отказ — как есть; partial с «имя мамы» не дублируем", () => {
    const r8 = full("R8", "хальмони рассказывала, месяц ехали", "хальмони рассказывала", "месяц ехали");
    const partial: TouchMark = { item: "R3", level: "partial", missing: ["имя мамы", "одна черта или привычка"], cue: "Мама шила", quote: { start: "Мама шила", end: "Мама шила" } };
    const refused: TouchMark = { ...STAGING[0]!, refused: true };
    expect(guardNames([r8, partial, refused], {}, "хальмони рассказывала, месяц ехали. Мама шила.")).toEqual([r8, partial, refused]);
  });

  it("partial без имени с другой недостающей частью — «имя» первым", () => {
    const m: TouchMark = { item: "R4", level: "partial", missing: ["один случай или привычка"], cue: "Отец бригадиром на рисе работал", quote: { start: "Отец бригадиром", end: "на чеке" } };
    expect(guardNames([m], {}, ROOTS)[0]!.missing).toEqual(["имя", "один случай или привычка"]);
  });
});

describe("#851 углубление спрашивает имя", () => {
  it("R3 без имени → не закрыт; вопрос «Вы рассказывали: «…». А как звали вашу маму?»", () => {
    const sp = ctxOf();
    const state: SessionState = {} as SessionState;
    const res = applyTouched(state, sp, guardNames(STAGING, sp.spine, ROOTS), { find, question: q("roots-01"), answer: ROOTS, storyId: "s" });
    expect(res.covered).toEqual([]);
    expect(state.covered_question_ids ?? []).not.toContain("roots-02");
    const ask = askable(q("roots-02"), sp)!;
    expect(questionText(ask, "Расскажите о маме подробнее?")).toBe("Вы рассказывали: «Мать потом смеялась: в войну тебя в корыте качали». А как звали вашу маму?");
    expect(recallText(ask)).toBe("Вы рассказывали: «Мать потом смеялась: в войну тебя в корыте качали». А как звали вашу маму?");
    expect(recallText(askable(q("roots-03"), sp)!)).toMatch(/А как звали вашего папу\?$/);
    expect(recallText(askable(q("roots-04"), sp)!)).toMatch(/А как звали ваших бабушек и дедушек\?$/);
  });

  it("без флага (name_guard нет) — разметка и вопрос как раньше: full закрывает пункт", () => {
    const sp = ctxOf({ name_guard: undefined });
    const state: SessionState = {} as SessionState;
    const res = applyTouched(state, sp, STAGING, { find, question: q("roots-01"), answer: ROOTS, storyId: "s" });
    expect(res.covered.length + res.deepened.length).toBe(3);
    // а с флагом на той же разметке «Мама шила» вопрос имени без ИИ не появляется, если флага нет
    const deep = ctxOf({ name_guard: undefined, deepen: { "roots-02": { cue: "Мама шила", missing: ["имя мамы"], storyId: "s" } } });
    expect(askable(q("roots-02"), deep)!.recall).not.toHaveProperty("nameAsk");
  });
});

describe("#851 интервью Кима-говоруна", () => {
  async function transcript(nameGuard?: boolean) {
    const t = setupKim({ multi: true, ...(nameGuard === undefined ? {} : { nameGuard }) });
    const { turns } = await walkKim(t);
    const calls = t.calls.map((c) => `${c.step} ${createHash("sha256").update(JSON.stringify(c.input)).digest("hex").slice(0, 16)}`);
    return { turns, calls };
  }

  it("флаг выключен («новая v2») — байт в байт как без зависимости", async () => {
    const before = await transcript();
    expect(JSON.stringify(await transcript(false))).toBe(JSON.stringify(before));
  });

  it("с флагом — мама «Мама шила…» без имени: «Вы рассказывали: «…». А как звали вашу маму?» один раз", async () => {
    const { turns } = await transcript(true);
    const asks = turns.filter((t) => /как звали вашу маму/i.test(t.text));
    expect(asks).toHaveLength(1);
    expect(asks[0]!.text).toMatch(/^Вы рассказывали: «Мама шила на всю улицу/);
  });
});
