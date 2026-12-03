// #555 (флаг book_assembler): текст банка без ИИ — по полу рассказчика. #582: бережная приписка — фраза для человека.
import { describe, expect, it } from "vitest";
import { bankFor } from "@/content/questions/spine";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import type { AiInput, AiOutput, AiStep } from "@/lib/ai/types";
import { bankForPacks } from "./bank";
import { createInterview, type AnswerResult } from "./engine";
import { MemoryInterviewRepo } from "./repo";
import { GENDER_OR, GENDER_TEXTS, askable, bankText, nameStep, nextSpineInput, primaryItem, questionText } from "./spine";

const GENERAL = ["general"];
const ALL_PACKS = [GENERAL, ["general", "koryo"], ["general", "kz"], ["general", "ua"]];
const LONG = "Это длинный подробный рассказ о том, как всё было в нашей семье, с именами, годами и местами, чтобы уточнения не понадобились, и ещё несколько слов для длины рассказа.";

function setup(flag: boolean, gender: "m" | "f" | null) {
  const router = createRouter({ store: new MemoryStore(), mode: () => "mock" });
  const calls: { step: AiStep; input: unknown }[] = [];
  const ai = {
    async run<S extends AiStep>(step: S, input: AiInput<S>, opts?: Parameters<typeof router.run>[2]): Promise<AiOutput<S>> {
      calls.push({ step, input });
      return router.run(step, input, opts);
    },
  };
  const repo = new MemoryInterviewRepo();
  repo.addFamily("fam", "tok", ["st"]);
  repo.names.set("st", "Ким Виктор Николаевич");
  repo.packs.set("fam", GENERAL);
  repo.cards.set("st", { gender, birthYear: 1951 });
  const interview = createInterview({ ai, repo, bank: bankForPacks(GENERAL, "ru", { bookAssembler: flag }), bookAssembler: async () => flag });
  return { interview, calls };
}

const nextOf = (r: AnswerResult) => (r.type === "nextQuestion" ? r.question : r.type === "blockDone" ? r.nextQuestion : null);

async function walk(t: ReturnType<typeof setup>) {
  const s = await t.interview.startSession({ familyId: "fam", storytellerId: "st", mode: "kiosk", token: "tok" });
  const texts: Record<string, string> = {};
  let q: { id: string; ru: string } | null = s.question;
  for (let n = 0; q && n < 80; n++) {
    texts[q.id] = q.ru;
    let r = await t.interview.submitAnswer(s.sessionId, { text: LONG }, { token: "tok" });
    for (let i = 0; r.type === "followup" && i < 6; i++) r = await t.interview.submitAnswer(s.sessionId, { text: LONG }, { token: "tok" });
    q = nextOf(r);
  }
  return texts;
}

describe("#555 текст банка по полу рассказчика (флаг book_assembler)", () => {
  const bank = bankForPacks(GENERAL, "ru", { bookAssembler: true });
  const ask = (id: string, gender: "m" | "f" | null) => askable(bank.get(id)!, { packs: GENERAL, spine: { gender } })!;

  it("мужчина — «с вашей женой», «Слова деда»; женщина — «с вашим мужем», «Слова бабушки»", () => {
    expect(bankText(ask("love-01", "m"))).toBe("Как вы познакомились с вашей женой? Если не хочется — можно пропустить.");
    expect(bankText(ask("love-01", "f"))).toBe("Как вы познакомились с вашим мужем? Если не хочется — можно пропустить.");
    expect(bankText(ask("legacy-05", "m"))).toMatch(/^Слова деда: что самое важное/);
    expect(bankText(ask("legacy-05", "f"))).toMatch(/^Слова бабушки: что самое важное/);
  });

  it("пол не указан — нейтрально, без «или»", () => {
    for (const id of Object.keys(GENDER_TEXTS)) {
      const t = bankText(ask(id, null));
      expect(t, id).not.toMatch(GENDER_OR);
      expect(t, id).not.toMatch(/\sили\s/);
    }
    expect(nameStep(primaryItem("love-01", GENERAL)!, {})?.text).not.toMatch(/\sили\s/);
  });

  it("ВСЕ вопросы банка v2 всех пакетов: текст без ИИ ни при каком поле не содержит выбора «муж или жена», «дед или бабушка»", () => {
    for (const packs of ALL_PACKS) {
      for (const q of bankFor(packs, "ru", { bookAssembler: true })) {
        for (const gender of ["m", "f", null] as const) {
          const a = askable(q, { packs, spine: { gender, birth_year: 1930 } }) ?? { question: q, item: null, level: "nice" as const, gender };
          expect(bankText(a), `${packs.join("+")} ${q.id} ${gender}`).not.toMatch(GENDER_OR);
        }
      }
    }
  });

  it("кривая формулировка модели → тот же текст по полу; хорошая формулировка модели не трогается", () => {
    expect(questionText(ask("love-01", "m"), "…")).toBe("Как вы познакомились с вашей женой? Если не хочется — можно пропустить.");
    expect(questionText(ask("love-01", "m"), "Как вы встретили Валентину?")).toBe("Как вы встретили Валентину? Если не хочется — можно пропустить.");
  });

  it("Ask без поля gender (запасной путь движка) — текст банка как есть", () => {
    const q = bank.get("love-01")!;
    expect(bankText({ question: q, item: null, level: "nice" })).toBe(q.ru);
  });

  it("интервью мужчины в mock: love-01 и legacy-05 звучат по полу", async () => {
    const texts = await walk(setup(true, "m"));
    expect(texts["love-01"]).toBe("Как вы познакомились с вашей женой? Если не хочется — можно пропустить.");
    expect(texts["legacy-05"]).toMatch(/^Слова деда:/);
  });

  it("без флага — тексты прежние: банк v1 с «мужем или женой» и «деда или бабушки» как был", async () => {
    const t = setup(false, "m");
    const texts = await walk(t);
    expect(texts["love-01"]).toBe("Как вы познакомились с вашим мужем или женой?");
    expect(texts["legacy-05"]).toBe("Слова деда или бабушки: что самое важное вы хотите сказать внукам? Скажите так, как сказали бы им сами.");
    for (const c of t.calls) expect(JSON.stringify(c.input)).not.toContain("spine");
  });

  it("ключ ai_cache: без флага во входах ИИ нет ни одного варианта по полу; с флагом кандидаты next_question — текст банка как был", async () => {
    const variants = Object.values(GENDER_TEXTS).flatMap((v) => [v.m, v.f, v.n]);
    const off = setup(false, "m");
    await walk(off);
    expect(off.calls.length).toBeGreaterThan(0);
    const sentOff = JSON.stringify(off.calls.map((c) => c.input));
    for (const text of variants) expect(sentOff).not.toContain(text);

    const on = setup(true, "m");
    await walk(on);
    const candidates = on.calls
      .filter((c) => c.step === "next_question")
      .flatMap((c) => (c.input as AiInput<"next_question">).candidateQuestions.map((q) => q.text));
    expect(candidates).toContain("Как вы познакомились с вашим мужем или женой?");
    for (const text of variants) expect(candidates).not.toContain(text);

    // вход spine для next_question не получил новых полей (gender там был и до #555)
    const input = nextSpineInput([ask("love-01", "m")], { packs: GENERAL, spine: { gender: "m" } }, "love");
    expect(Object.keys(input).sort()).toEqual(["gender", "questions"]);
    expect(Object.keys(input.questions[0]!).sort()).toEqual(["empty", "id", "item", "level", "note"]);
  });
});
