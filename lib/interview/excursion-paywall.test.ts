// #446 + #677 B2 (флаг multi_topic): экскурсия не уводит в платные главы, пока книга не оплачена. Бесплатно — только
// «Корни» (FREE_BLOCK): пункт другой главы остаётся частичным и прозвучит углублением в своей главе после оплаты.
// Киоск и центр (spine.paywall = false) и оплаченная книга — как раньше.
import { describe, expect, it, vi } from "vitest";
import type { AiOutput } from "@/lib/ai/types";
import type { StoryTouched } from "@/lib/types";
import { bankForPacks } from "./bank";
import { applyTouched, pickExcursion } from "./multi";
import { KIM_PACKS, setupKim } from "./multi-topic.fixture";
import type { SessionState } from "./policy";
import { FREE_BLOCK, type SpineCtx } from "./spine";

const bank = bankForPacks(KIM_PACKS, "ru", { bookAssembler: true });
const find = (id: string) => bank.get(id);
const ctxOf = (spine: SpineCtx["spine"] = {}): SpineCtx => ({ packs: KIM_PACKS, spine: { multi_on: true, gender: "m", birth_year: 1940, ...spine } });
const touch = (item: string, o: Partial<StoryTouched> = {}): StoryTouched => ({
  item,
  level: "partial",
  missing: ["с какого года"],
  cue: `cue ${item}`,
  quote: { start: `start ${item}`, end: `end ${item}` },
  ...o,
});

describe("#446: кандидат экскурсии только в бесплатной главе (only)", () => {
  const pick = (homeId: string, items: string[], only?: typeof FREE_BLOCK) => {
    const state: SessionState = {};
    const sp = ctxOf();
    const home = bank.get(homeId)!;
    const t = items.map((i) => touch(i));
    applyTouched(state, sp, t, { find, question: home, answer: "", storyId: "s" });
    return pickExcursion(state, sp, home, t, find, only)?.item.id ?? null;
  };

  it("из «Корней» в «Работу»: без ограничения — есть, только бесплатная глава — нет", () => {
    expect(pick("roots-01", ["W1"])).toBe("W1");
    expect(pick("roots-01", ["W1"], FREE_BLOCK)).toBeNull();
  });

  it("в «Корни» из другой главы — есть и с ограничением; платный пункт пропускаем, берём бесплатный", () => {
    expect(pick("work-05", ["R3"], FREE_BLOCK)).toBe("R3");
    expect(pick("work-05", ["R3", "T1"], FREE_BLOCK)).toBe("R3");
    expect(pick("work-05", ["T1"], FREE_BLOCK)).toBeNull();
    expect(pick("work-05", ["T1"])).toBe("T1");
  });
});

describe("#446: экскурсия в интервью и оплата книги", () => {
  // на «Где вы родились» рассказчик задел работу (W1, must, другая глава) — не сказал, с какого года
  const ANSWER =
    "Родился я в Уштобе, в сороковом году, в семье бригадира, там и вырос, там и в школу пошёл, а потом всю жизнь агрономом в совхозе проработал, рис растил.";
  const W1: StoryTouched = touch("W1", { cue: "всю жизнь агрономом в совхозе проработал", quote: { start: "а потом всю жизнь", end: "рис растил" }, questionId: "work-01" });

  function setup(o: { paywall: boolean; paid?: boolean; mode?: "family" | "kiosk" }) {
    const t = setupKim({
      multi: true,
      override: {
        completeness: async (input, base) => {
          const res = await base();
          return input.spineAll && input.answer.includes("агрономом") ? ({ ...res, touched: [W1] } as AiOutput<"completeness">) : res;
        },
      },
    });
    t.repo.paywall = o.paywall;
    if (o.paid) t.repo.paid.add("fam");
    const paidCalls = vi.spyOn(t.repo, "bookPaid");
    const start = () => t.interview.startSession({ familyId: "fam", storytellerId: "kim", mode: o.mode ?? "family", token: "tok" });
    return { ...t, start, paidCalls };
  }
  const excursion = { type: "followup", questionId: "roots-01", text: expect.stringMatching(/^Вы рассказывали: «всю жизнь агрономом/) };

  it("семья не оплатила — экскурсии в «Работу» нет: следующий вопрос «Корней», пункт остаётся частичным; оплату спросили один раз", async () => {
    const t = setup({ paywall: true });
    const s = await t.start();
    expect(s.question.id).toBe("roots-01");
    const r = await t.answer(s.sessionId, ANSWER);
    expect(r.type).toBe("nextQuestion");
    if (r.type !== "nextQuestion") return;
    expect(r.question.block).toBe(FREE_BLOCK);
    const st = await t.state(s.sessionId);
    expect(st.spine?.excursion).toBeUndefined();
    expect(st.spine?.excursions).toBeUndefined();
    expect(st.spine?.paid).toBeFalsy();
    // углубление в своей главе после оплаты не потеряно: разметка и «что рассказывали» сохранены, ключа «углубляли» нет
    expect(st.spine?.deepen?.["work-01"]?.cue).toBe(W1.cue);
    expect(st.spine?.asked ?? []).not.toContain("W1:deepen");
    expect(t.paidCalls).toHaveBeenCalledTimes(1);
  });

  it("семья оплатила — экскурсия как раньше, оплату запомнили в сессии", async () => {
    const t = setup({ paywall: true, paid: true });
    const s = await t.start();
    expect(await t.answer(s.sessionId, ANSWER)).toMatchObject(excursion);
    const st = await t.state(s.sessionId);
    expect(st.spine?.paid).toBe(true);
    expect(st.spine?.excursions).toEqual({ perBlock: { roots: 1 }, total: 1 });
    expect(t.paidCalls).toHaveBeenCalledTimes(1);
  });

  it("киоск — как раньше: экскурсия есть, оплату не спрашиваем", async () => {
    const t = setup({ paywall: true, mode: "kiosk" });
    const s = await t.start();
    expect(await t.answer(s.sessionId, ANSWER)).toMatchObject(excursion);
    expect(t.paidCalls).not.toHaveBeenCalled();
  });
});
