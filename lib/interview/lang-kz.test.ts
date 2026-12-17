// Л4c (#1343): казахская семья (слой kz) с рассказом по-английски / по-украински — вопросы слоя kz, мостики, сообщения
// и шаблонные вопросы движка на языке рассказа, без русских фраз (раньше вопросы слоя kz шли по-русски: у них не было
// текстов en / uk). AI_MODE=mock, тексты ответов — вымышленные.
import { describe, expect, it } from "vitest";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import type { AiInput, AiOutput, AiStep } from "@/lib/ai/types";
import { createInterview } from "./engine";
import { MemoryInterviewRepo } from "./repo";

type Out = { type?: string; bridge?: string; message?: string; text?: string; question?: { id: string; ru: string }; nextQuestion?: { id: string; ru: string }; offer?: { message: string }; paywall?: { message: string } };

async function walk(lang: "en" | "uk") {
  const router = createRouter({ store: new MemoryStore(), mode: () => "mock" });
  const ai = {
    run<S extends AiStep>(step: S, input: AiInput<S>, o?: Parameters<typeof router.run>[2]): Promise<AiOutput<S>> {
      return router.run(step, input, o);
    },
  };
  const repo = new MemoryInterviewRepo();
  repo.addFamily("fam-1", "tok-1", ["st-1"]);
  repo.packs.set("fam-1", ["general", "kz"]);
  repo.names.set("st-1", "Әлия");
  repo.cards.set("st-1", { gender: "f", birthYear: 1948 });
  const interview = createInterview({ ai, repo, questionLang: async () => lang });
  const s = await interview.startSession({ familyId: "fam-1", storytellerId: "st-1", mode: "family", token: "tok-1" });
  const said: string[] = [s.greeting, s.bridge ?? "", s.question.ru];
  const ids = new Set<string>([s.question.id]);
  for (let i = 0; i < 80; i++) {
    const r = (i % 3 === 1
      ? await interview.skip(s.sessionId, "skip", { token: "tok-1" })
      : await interview.submitAnswer(s.sessionId, { text: "Да, было. Мы жили в ауле, мама пекла баурсаки." }, { token: "tok-1" })) as Out;
    said.push(r.bridge ?? "", r.message ?? "", r.text ?? "", r.question?.ru ?? "", r.nextQuestion?.ru ?? "", r.offer?.message ?? "", r.paywall?.message ?? "");
    for (const q of [r.question, r.nextQuestion]) if (q) ids.add(q.id);
    if (r.type === "finished" || r.paywall) break;
  }
  return { said: said.filter(Boolean), ids };
}

describe("Л4c (#1343): слой kz на en / uk", () => {
  it("en: ни одной русской фразы; вопросы слоя kz звучат по-английски", async () => {
    const { said, ids } = await walk("en");
    expect(said.filter((t) => /[а-яё]/iu.test(t))).toEqual([]);
    expect([...ids].some((id) => id.includes("-kz-")), "до вопроса слоя kz дошли").toBe(true);
  });

  it("uk: ни одной русской фразы (ы, э, ъ, ё); вопросы слоя kz — по-украински", async () => {
    const { said } = await walk("uk");
    expect(said.filter((t) => /[ыэъё]/iu.test(t))).toEqual([]);
    expect(said.some((t) => /жеті ата|жайлау|Науриз/u.test(t))).toBe(true);
  });
});
