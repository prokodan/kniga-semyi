import { describe, expect, it } from "vitest";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import type { AiInput, AiOutput, AiStep } from "@/lib/ai/types";
import { bankForPacks } from "./bank";
import { anketaCovered, anketaLines, anketaNote, anketaOf, asksAnketa, withoutAnketaSlots } from "./anketa";
import { createInterview } from "./engine";
import { MemoryInterviewRepo } from "./repo";

// QA-аудит 04.12, п. 1.3: интервью спрашивало год рождения, хотя он есть в анкете /start
describe("анкета — известное не спрашиваем (QA-аудит 04.12, п. 1.3)", () => {
  const a = anketaOf({ birthYear: 1946, birthPlace: " Уштобе " });

  it("строки и пункты минимума", () => {
    expect(anketaLines(a)).toEqual(["Анкета: год рождения — 1946", "Анкета: место рождения — Уштобе"]);
    expect(anketaNote(a)).toBe("Анкета: год рождения — 1946; место рождения — Уштобе.");
    expect(anketaNote(anketaOf(null))).toBeNull();
    const roots01 = { id: "roots-01", minimum: ["где родился", "примерно какой год", "кто был в семье"] };
    expect(anketaCovered(roots01, a)).toEqual(["где родился", "примерно какой год"]);
    expect(anketaCovered(roots01, anketaOf({ birthYear: 1946 }))).toEqual(["примерно какой год"]);
    // «когда» в другом вопросе — не год рождения
    expect(anketaCovered({ id: "youth-01", minimum: ["когда", "где"] }, a)).toEqual([]);
    expect(withoutAnketaSlots([{ id: "R1.year" }, { id: "R1.place" }, { id: "R3.name" }], anketaOf({ birthYear: 1946 })).map((x) => x.id)).toEqual(["R1.place", "R3.name"]);
  });

  it("уточнение о годе или месте рождения узнаётся", () => {
    expect(asksAnketa("А в каком году вы родились?", a)).toBe(true);
    expect(asksAnketa("А где вы родились и в каком году?", a)).toBe(true);
    expect(asksAnketa("А какого года вы рождения?", a)).toBe(true);
    expect(asksAnketa("А в каком году вы переехали в Алматы?", a)).toBe(false);
    expect(asksAnketa("А в каком году вы родились?", anketaOf(null))).toBe(false);
    // eval 04.12 «до»: модель обходила слово «родились»
    expect(asksAnketa("А в каком году вы появились на свет?", a)).toBe(true);
    expect(asksAnketa("А в каком году это было, не подскажете?", a, "roots-01")).toBe(true);
    expect(asksAnketa("А в каком году это было, не подскажете?", a, "youth-02")).toBe(false);
  });

  for (const flag of [false, true])
    it(`${flag ? "по костяку: анкета в spine.known" : "без костяка: анкета строкой в earlierAnswers"}; вопрос модели о годе рождения не звучит`, async () => {
      const router = createRouter({ store: new MemoryStore(), mode: () => "mock" });
      const calls: { step: AiStep; input: unknown }[] = [];
      const ai = {
        async run<S extends AiStep>(step: S, input: AiInput<S>, opts?: Parameters<typeof router.run>[2]): Promise<AiOutput<S>> {
          calls.push({ step, input });
          if (step === "completeness")
            return { covered: ["кто был в семье"], missing: ["примерно какой год"], followup: "А в каком году вы родились?", done: false, offTopicBlock: null } as AiOutput<S>;
          return router.run(step, input, opts);
        },
      };
      const repo = new MemoryInterviewRepo();
      repo.addFamily("fam", "tok", ["st"]);
      repo.names.set("st", "Ли Анна Сергеевна");
      repo.packs.set("fam", ["general", "koryo"]);
      repo.cards.set("st", { gender: "f", birthYear: 1946, birthPlace: "Уштобе" });
      const interview = createInterview({ ai, repo, bank: bankForPacks(["general", "koryo"], "ru", { bookAssembler: flag }), bookAssembler: async () => flag });
      const s = await interview.startSession({ familyId: "fam", storytellerId: "st", mode: "family", token: "tok" });
      expect(s.question.id).toMatch(/^roots-01/);
      const r = await interview.submitAnswer(s.sessionId, { text: LONG }, { token: "tok" });
      const input = calls.find((c) => c.step === "completeness")!.input as AiInput<"completeness">;
      if (flag) {
        expect(input.spine!.known).toEqual(expect.arrayContaining(["Анкета: год рождения — 1946", "Анкета: место рождения — Уштобе"]));
        expect(input.spine!.slots.map((x) => x.id)).not.toContain("R1.year");
        expect(input.spine!.slots.map((x) => x.id)).not.toContain("R1.place");
      } else expect(input.earlierAnswers?.[0]).toBe("Анкета: год рождения — 1946; место рождения — Уштобе.");
      expect(r.type === "followup" ? r.text : "").not.toMatch(/родил/i);
    });
});

const LONG = "Жили мы в саманном доме у самой станции, нас у мамы было пятеро, отец на железной дороге работал, мама дома хозяйство держала, и ещё несколько слов для длины.";
