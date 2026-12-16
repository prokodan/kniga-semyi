// Л1d (флаг lang_live): язык вопросов меняется посреди интервью (AI_MODE=mock) — со следующего вопроса фразы движка звучат на
// новом языке, уже записанные истории не тронуты; без флага язык остаётся тем, с которым началась сессия.
import { describe, expect, it } from "vitest";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import type { AiInput, AiOutput, AiStep } from "@/lib/ai/types";
import { createInterview, type AnswerResult } from "./engine";
import { CATALOG, phrase, type PhraseLang } from "./phrases";
import type { SessionState } from "./policy";
import { MemoryInterviewRepo } from "./repo";

const IDS = { familyId: "fam-1", storytellerId: "st-1", mode: "family" as const, token: "tok-1" };

function setup(o: { live: boolean; lang: PhraseLang }) {
  const router = createRouter({ store: new MemoryStore(), mode: () => "mock" });
  const ai = { run: <S extends AiStep>(step: S, input: AiInput<S>, opts?: Parameters<typeof router.run>[2]): Promise<AiOutput<S>> => router.run(step, input, opts) };
  const repo = new MemoryInterviewRepo();
  repo.addFamily("fam-1", "tok-1", ["st-1"]);
  repo.names.set("st-1", "Әлия");
  repo.cards.set("st-1", { gender: "f", birthYear: 1948 });
  const now = { lang: o.lang, live: o.live, reads: 0 };
  const interview = createInterview({
    ai,
    repo,
    questionLang: async () => {
      now.reads += 1;
      return now.lang;
    },
    langLive: async () => now.live,
  });
  return { interview, repo, now };
}

/** Русские куски фраз каталога (без подстановок, от 12 символов) — их не должно быть в выдаче на другом языке. */
const RU_PIECES = [...new Set(CATALOG.flatMap((p) => p.text.ru.split(/\{\w+\}/).map((s) => s.trim()).filter((s) => s.length >= 12)))];
/** Уточнения каталога на языке lang — любое уточнение движка на этом языке одно из них. */
const followups = (lang: PhraseLang) => ["followup:short", "followup:detail", "followup:feeling", "followup:who"].map((id) => phrase(id, lang));
const said = (r: AnswerResult): string[] => {
  const o = r as AnswerResult & { bridge?: string; message?: string };
  return [o.bridge ?? "", o.message ?? "", r.type === "followup" ? r.text : ""].filter((t) => t.trim());
};
const stateOf = (repo: MemoryInterviewRepo, id: string) => repo.sessions.get(id)!.state as SessionState;

/** Отвечаем коротко, пока вопрос не закончится (уточнения) и движок не перейдёт к следующему. */
async function untilNextQuestion(interview: ReturnType<typeof setup>["interview"], id: string): Promise<AnswerResult[]> {
  const out: AnswerResult[] = [];
  for (let i = 0; i < 8; i++) {
    const r = await interview.submitAnswer(id, { text: "Да, было." }, { token: "tok-1" });
    out.push(r);
    if (r.type === "nextQuestion") return out;
  }
  throw new Error("следующий вопрос не наступил за 8 ответов");
}

describe("Л1d: смена языка вопросов посреди интервью (lang_live)", () => {
  it("ru → kk: следующий вопрос — на новом языке, записанные истории не тронуты, язык лёг в состояние сессии", async () => {
    const { interview, repo, now } = setup({ live: true, lang: "ru" });
    const s = await interview.startSession(IDS);
    expect(s.greeting).toBe(phrase("engine:greeting", "ru"));
    // первый вопрос отвечен до конца — по-русски (уточнения и мостик ещё русские)
    const first = await untilNextQuestion(interview, s.sessionId);
    for (const r of first) if (r.type === "followup") expect(followups("kk")).not.toContain(r.text);
    expect(stateOf(repo, s.sessionId).phrase_lang).toBeUndefined();
    const before = structuredClone([...repo.stories.values()]);
    expect(before.length).toBeGreaterThan(0);

    now.lang = "kk"; // рассказчик выбрал «По-казахски» в листе на экране записи
    const next = await interview.submitAnswer(s.sessionId, { text: "Да, было." }, { token: "tok-1" });
    expect(stateOf(repo, s.sessionId).phrase_lang).toBe("kk");
    if (next.type === "followup") expect(followups("kk")).toContain(next.text);
    for (const t of said(next)) for (const ru of RU_PIECES) expect(t, `русская фраза после смены: «${ru}»`).not.toContain(ru);

    // записанное остаётся как есть: прежние истории не изменились, новый ответ — отдельная история
    for (const was of before) expect(repo.stories.get(was.id)).toEqual(was);
    expect(repo.stories.size).toBeGreaterThan(before.length);
  });

  it("kk → ru: возвращаем русский — поле phrase_lang убрано, уточнения снова русские", async () => {
    const { interview, repo, now } = setup({ live: true, lang: "kk" });
    const s = await interview.startSession(IDS);
    expect(stateOf(repo, s.sessionId).phrase_lang).toBe("kk");
    now.lang = "ru";
    const r = await interview.submitAnswer(s.sessionId, { text: "Да, было." }, { token: "tok-1" });
    expect(stateOf(repo, s.sessionId).phrase_lang).toBeUndefined();
    expect(r.type).toBe("followup");
    if (r.type === "followup") expect(followups("kk")).not.toContain(r.text);
  });

  it("продолженная сессия звучит на актуальном языке, а не на том, с которым была начата", async () => {
    const { interview, repo, now } = setup({ live: true, lang: "ru" });
    repo.resume = true;
    const s = await interview.startSession(IDS);
    await interview.submitAnswer(s.sessionId, { text: "Да, было." }, { token: "tok-1" });
    now.lang = "kk";
    const again = await interview.startSession(IDS);
    expect(again.resumed).toBe(true);
    expect(again.greeting).toBe(phrase("engine:welcomeBack", "kk"));
  });

  it("без флага (langLive = false) язык читается один раз на старте — смена в базе сессию не меняет, как до Л1d", async () => {
    const { interview, repo, now } = setup({ live: false, lang: "ru" });
    const s = await interview.startSession(IDS);
    const readsAtStart = now.reads;
    now.lang = "kk";
    const r = await interview.submitAnswer(s.sessionId, { text: "Да, было." }, { token: "tok-1" });
    expect(now.reads).toBe(readsAtStart); // язык заново не спрашивали
    expect(stateOf(repo, s.sessionId).phrase_lang).toBeUndefined();
    if (r.type === "followup") expect(followups("kk")).not.toContain(r.text);
  });

  it("сбой чтения языка — сессия продолжается на прежнем языке, интервью не падает", async () => {
    const router = createRouter({ store: new MemoryStore(), mode: () => "mock" });
    const repo = new MemoryInterviewRepo();
    repo.addFamily("fam-1", "tok-1", ["st-1"]);
    repo.names.set("st-1", "Әлия");
    let fail = false;
    const interview = createInterview({
      ai: { run: (step, input, opts) => router.run(step, input, opts) },
      repo,
      questionLang: async () => {
        if (fail) throw new Error("база недоступна");
        return "kk";
      },
      langLive: async () => true,
    });
    const s = await interview.startSession(IDS);
    fail = true;
    const r = await interview.submitAnswer(s.sessionId, { text: "Да, было." }, { token: "tok-1" });
    expect(r.type).toBe("followup");
    expect(stateOf(repo, s.sessionId).phrase_lang).toBe("kk");
  });
});
