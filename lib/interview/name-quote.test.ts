// #892 (флаг touch_name_guard): монолог на roots-01 «Дедушку звали …, бабушку — …» — R5 (бабушки и дедушки) рассказан с
// именами. Пункт закрывается в том же шаге — без повторного вопроса «А что вы помните о своих бабушках и дедушках…»:
//   • разметка touch успела — full с именем в цитате закрывает пункт и заполняет слот R5.names именами из цитаты;
//   • разметка опоздала, проверка полноты R5 не отметила, а next_question сказал «уже отвечено» — имя есть в словах
//     рассказчика рядом с «дедушку / бабушку», значит «без имени» его не держим (keepUnnamed), слот заполняется.
// Имена в тесте — выдуманные.
import { describe, expect, it } from "vitest";
import type { AiInput, AiOutput } from "@/lib/ai/types";
import { setupKim } from "./multi-topic.fixture";
import { kinNames, nameKnown } from "./multi";

const MONOLOGUE =
  "Родился я в Уштобе, в сороковом году, отец бригадиром на рисе работал. Дедушку по папе звали Ли Мин Хо, а бабушку — Пак Сун Ок. " +
  "Они приехали из Приморья, из-под Посьета. Дедушка рассказывал, как в тридцать седьмом их везли в товарняке целый месяц.";

const R5_FOUND = [
  { need: "имена или как звали дома", words: "звали Ли Мин Хо, а бабушку — Пак Сун Ок" },
  { need: "откуда", words: "из Приморья, из-под Посьета" },
  { need: "что о них рассказывали", words: "как в тридцать седьмом их везли в товарняке" },
];
const r5Touch = { item: "R5", questionId: "roots-04", found: R5_FOUND, cue: "Дедушку по папе звали Ли Мин Хо, а бабушку — Пак Сун Ок", quote: { start: "Дедушку по папе звали", end: "бабушку — Пак Сун Ок" } };

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

function world(o: { lateTouch: boolean; nameGuard?: boolean }) {
  return setupKim({
    multi: true,
    nameGuard: o.nameGuard ?? true,
    override: {
      touch: async (input: AiInput<"touch">) => {
        if (o.lateTouch) await sleep(2_500);
        return { touched: input.spineAll.some((i) => i.id === "R5") && input.answer.includes("Ли Мин Хо") ? [r5Touch] : [] } as AiOutput<"touch">;
      },
      // как в проде: модель следующего вопроса (вместе с полнотой или отдельно) видит «уже отвечено» по словам рассказчика;
      // разметку R5 проверка полноты не дала (слабая модель)
      completeness: async (input: AiInput<"completeness">, base: () => Promise<AiOutput<"completeness">>) => {
        const res = { ...(await base()), touched: [] };
        const ids = input.next?.candidateQuestions.map((q) => q.id) ?? [];
        if (!res.next || !ids.includes("roots-04")) return res;
        return { ...res, next: { ...res.next, questionId: ids.find((id) => id !== "roots-04") ?? res.next.questionId, alreadyAnswered: ["roots-04"] } };
      },
      next_question: async (input: AiInput<"next_question">, base: () => Promise<AiOutput<"next_question">>) => {
        const res = await base();
        const ids = input.candidateQuestions.map((q) => q.id);
        return { ...res, questionId: ids.find((id) => id !== "roots-04") ?? res.questionId, alreadyAnswered: ids.includes("roots-04") ? ["roots-04"] : [] };
      },
    },
  });
}

/** Ответ на roots-01 монологом; уточнения — короткими «не помню», пока не придёт следующий вопрос. */
async function afterMonologue(t: ReturnType<typeof world>) {
  const s = await t.start();
  expect(s.question.id).toBe("roots-01");
  let r = await t.answer(s.sessionId, MONOLOGUE);
  for (let i = 0; r.type === "followup" && i < 4; i++) r = await t.answer(s.sessionId, "Больше не помню, честно.");
  const next = r.type === "nextQuestion" ? r.question : r.type === "blockDone" ? r.nextQuestion : null;
  return { next, state: await t.state(s.sessionId) };
}

describe("#892 имя в цитате закрывает R5 в том же шаге", () => {
  it("разметка успела: roots-04 в covered, слот R5.names — имена из цитаты, следующий вопрос не о бабушках и дедушках", async () => {
    const { next, state } = await afterMonologue(world({ lateTouch: false }));
    expect(state.covered_question_ids).toContain("roots-04");
    expect(state.spine?.slots?.["R5.names"]?.value).toBe("Ли Мин Хо, Пак Сун Ок");
    expect(next?.id).not.toBe("roots-04");
    expect(next?.ru ?? "").not.toMatch(/бабушк|дедушк/i);
  }, 15_000);

  it("разметка опоздала, модель сказала «уже отвечено»: roots-04 в covered, следующий вопрос не о бабушках и дедушках", async () => {
    const { next, state } = await afterMonologue(world({ lateTouch: true }));
    expect(state.covered_question_ids).toContain("roots-04");
    expect(nameKnown("R5", state.spine!)).toBe(true);
    expect(next?.id).not.toBe("roots-04");
    expect(next?.ru ?? "").not.toMatch(/бабушк|дедушк/i);
  }, 15_000);
});

describe("#892 kinNames: имена рядом со словом родства", () => {
  it("каждое имя — тому, о ком сказано перед ним; «по папе» — уточнение, не папа", () => {
    expect(kinNames("Дедушку по папе звали Ли Мин Хо, а бабушку — Пак Сун Ок.")).toEqual({ R5: ["Ли Мин Хо", "Пак Сун Ок"] });
    expect(kinNames("Бабушку звали Анна, а маму — Вера Петровна.")).toEqual({ R5: ["Анна"], R3: ["Вера Петровна"] });
    expect(kinNames("Аппади, Ким Пётр Санхович, бригадир на рисе был.")).toEqual({ R4: ["Ким Пётр Санхович"] });
  });

  it("без имени, место, чужая родня — ничего", () => {
    expect(kinNames("Хальмони с нами жила, пела по-корейски.")).toEqual({});
    expect(kinNames("Дедушка приехал в Уштобе из Приморья.")).toEqual({});
    expect(kinNames("Маму мою и тётю Анну все уважали.")).toEqual({});
  });
});
