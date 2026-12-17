// Л1a (флаг interview_lang_full): интервью рассказчика «По-казахски» в mock — фразы движка звучат по-казахски,
// мостики и уточнения модели заменены шаблонами каталога, вызовы ИИ (и их ключи кэша) — те же, что у русского интервью.
import { describe, expect, it } from "vitest";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import type { AiInput, AiOutput, AiStep } from "@/lib/ai/types";
import { createInterview, type AnswerResult, type QuestionView, type StartResult } from "./engine";
import { CATALOG, matchRu, phrase, placeholders, type PhraseLang } from "./phrases";
import type { SessionState } from "./policy";
import { MemoryInterviewRepo } from "./repo";

function setup(lang?: PhraseLang) {
  const router = createRouter({ store: new MemoryStore(), mode: () => "mock" });
  const calls: { step: AiStep; input: unknown }[] = [];
  /** Что модель сказала по-русски сама: мостики next_question и уточнения completeness. */
  const modelSaid: string[] = [];
  const ai = {
    async run<S extends AiStep>(step: S, input: AiInput<S>, o?: Parameters<typeof router.run>[2]): Promise<AiOutput<S>> {
      calls.push({ step, input });
      const out = await router.run(step, input, o);
      const said = out as { bridge?: string; followup?: string | null; next?: { bridge?: string } | null };
      for (const t of [said.bridge, said.followup, said.next?.bridge]) if (t && t.trim().length > 12) modelSaid.push(t.trim());
      return out;
    },
  };
  const repo = new MemoryInterviewRepo();
  repo.addFamily("fam-1", "tok-1", ["st-1"]);
  repo.names.set("st-1", "Әлия");
  repo.cards.set("st-1", { gender: "f", birthYear: 1948 });
  const interview = createInterview({ ai, repo, ...(lang ? { questionLang: async () => lang } : {}) });
  return { interview, repo, calls, modelSaid };
}

/** Один и тот же сценарий: короткие ответы (уточнения), отказ, слёзы, «позже», «пропустить» — до конца или 70 шагов. */
async function walk(interview: ReturnType<typeof setup>["interview"]) {
  const out: { start: StartResult; results: AnswerResult[] } = { start: await interview.startSession({ familyId: "fam-1", storytellerId: "st-1", mode: "family", token: "tok-1" }), results: [] };
  const id = out.start.sessionId;
  const script = (i: number) =>
    i % 7 === 3
      ? interview.submitAnswer(id, { text: "Не хочу об этом говорить." }, { token: "tok-1" })
      : i % 7 === 5
        ? interview.submitAnswer(id, { text: "(плачет) Тяжело вспоминать, простите." }, { token: "tok-1" })
        : i % 11 === 6
          ? interview.skip(id, "later", { token: "tok-1" })
          : i % 4 === 1
            ? interview.skip(id, "skip", { token: "tok-1" })
            : interview.submitAnswer(id, { text: "Да, было." }, { token: "tok-1" });
  for (let i = 0; i < 70; i++) {
    const r = await script(i);
    out.results.push(r);
    if (r.type === "finished" || ("paywall" in r && r.paywall)) break;
  }
  return out;
}

/** Всё, что движок говорит сам (вопросы банка — нет: их казахский звучит из QuestionView.kk, как до Л1a). */
function engineSaid(w: Awaited<ReturnType<typeof walk>>): string[] {
  const said: string[] = [w.start.greeting, w.start.bridge ?? "", w.start.followup?.text ?? ""];
  // шаблонный вопрос движка (имя, год, по полу) целиком — он должен стоять на языке рассказа; вопрос банка — нет
  const templated = (q: QuestionView | null | undefined) => (q && matchRu(q.ru) ? [q.ru] : []);
  for (const r of w.results) {
    const o = r as AnswerResult & { bridge?: string; message?: string; offer?: { message: string }; paywall?: { message: string } };
    said.push(o.bridge ?? "", o.message ?? "", o.offer?.message ?? "", o.paywall?.message ?? "");
    if (r.type === "followup") said.push(r.text);
  }
  said.push(...templated(w.start.question));
  for (const r of w.results) {
    if (r.type === "nextQuestion") said.push(...templated(r.question));
    if (r.type === "blockDone") said.push(...templated(r.nextQuestion));
  }
  return said.filter((t) => t.trim());
}

/** Русские куски фраз каталога (без подстановок, от 12 символов) — их не должно быть в казахской выдаче. */
const RU_PIECES = [...new Set(CATALOG.flatMap((p) => p.text.ru.split(/\{\w+\}/).map((s) => s.trim()).filter((s) => s.length >= 12)))];

describe("Л1a: интервью по-казахски с флагом interview_lang_full (AI_MODE=mock)", () => {
  it("ни одной русской фразы движка в выдаче; мостики и уточнения модели заменены шаблонами каталога", async () => {
    const { interview, modelSaid } = setup("kk");
    const w = await walk(interview);
    const said = engineSaid(w);
    expect(said.length).toBeGreaterThan(20);
    expect(w.start.greeting).toBe(phrase("engine:greeting", "kk"));
    for (const t of said) {
      for (const ru of RU_PIECES) expect(t, `русская фраза движка: «${ru}»`).not.toContain(ru);
      for (const m of modelSaid) expect(t, "реплика модели по-русски").not.toContain(m);
    }
    // в выдаче были и переходы, и уточнения, и бережная пауза — сценарий прошёл по всем видам фраз
    expect(said).toContain(phrase("engine:pause", "kk"));
    expect(said).toContain(phrase("engine:refused", "kk"));
    expect(said.some((t) => t.includes("Енді ") && t.includes("туралы сөйлесейік"))).toBe(true);
    expect(w.results.some((r) => r.type === "followup")).toBe(true);
    expect(modelSaid.length).toBeGreaterThan(0);
  });

  it("язык пишется в sessions.state.phrase_lang на старте; без флага (нет questionLang) — поля нет и выдача по-русски", async () => {
    const kk = setup("kk");
    const s = await kk.interview.startSession({ familyId: "fam-1", storytellerId: "st-1", mode: "family", token: "tok-1" });
    expect((kk.repo.sessions.get(s.sessionId)!.state as SessionState).phrase_lang).toBe("kk");
    const ru = setup();
    const r = await ru.interview.startSession({ familyId: "fam-1", storytellerId: "st-1", mode: "family", token: "tok-1" });
    expect((ru.repo.sessions.get(r.sessionId)!.state as SessionState).phrase_lang).toBeUndefined();
    expect(r.greeting).toBe(phrase("engine:greeting", "ru"));
    const ruLang = setup("ru");
    const r2 = await ruLang.interview.startSession({ familyId: "fam-1", storytellerId: "st-1", mode: "family", token: "tok-1" });
    expect((ruLang.repo.sessions.get(r2.sessionId)!.state as SessionState).phrase_lang).toBeUndefined();
  });

  it("вызовы ИИ — те же, что у русского интервью; во входе next_question / completeness — только поле lang (Л2a); состояние — то же, кроме phrase_lang", async () => {
    const kk = setup("kk");
    const ru = setup();
    const a = await walk(kk.interview);
    const b = await walk(ru.interview);
    expect(kk.calls.map((c) => c.step)).toEqual(ru.calls.map((c) => c.step));
    // Л2a: язык вопросов — во вход шагов интервью (мостик и уточнение модель пишет на нём); всё остальное — байт в байт
    const talk = kk.calls.filter((c) => c.step === "next_question" || c.step === "completeness");
    expect(talk.length).toBeGreaterThan(0);
    for (const c of talk) expect((c.input as { lang?: string }).lang, c.step).toBe("kk");
    for (const c of ru.calls) expect("lang" in (c.input as object) && c.step !== "recipe_extract", c.step).toBe(false);
    const withoutLang = (calls: typeof kk.calls) =>
      JSON.stringify(
        calls.map((c) => {
          if (c.step !== "next_question" && c.step !== "completeness") return c.input;
          const rest = { ...(c.input as Record<string, unknown>) };
          delete rest.lang;
          return rest;
        }),
      );
    expect(withoutLang(kk.calls)).toBe(withoutLang(ru.calls));
    expect(a.results.map((r) => r.type)).toEqual(b.results.map((r) => r.type));
    const { phrase_lang, ...kkState } = kk.repo.sessions.get(a.start.sessionId)!.state as SessionState;
    expect(phrase_lang).toBe("kk");
    expect(JSON.stringify(kkState)).toBe(JSON.stringify(ru.repo.sessions.get(b.start.sessionId)!.state));
  });

  it("#413 продолжили сессию на уточнении — приветствие, мостик и уточнение по-казахски (язык — из sessions.state)", async () => {
    const { interview, repo } = setup("kk");
    repo.resume = true;
    const s = await interview.startSession({ familyId: "fam-1", storytellerId: "st-1", mode: "family", token: "tok-1" });
    const f = await interview.submitAnswer(s.sessionId, { text: "Да, было." }, { token: "tok-1" });
    expect(f.type).toBe("followup");
    const again = await interview.startSession({ familyId: "fam-1", storytellerId: "st-1", mode: "family", token: "tok-1" });
    expect(again.resumed).toBe(true);
    expect(again.greeting).toBe(phrase("engine:welcomeBack", "kk"));
    expect(again.bridge?.startsWith("Тоқтаған жерімізден жалғастырайық.")).toBe(true);
    expect(again.followup?.text).toBe(f.type === "followup" ? f.text : "");
    for (const ru of RU_PIECES) expect(`${again.bridge} ${again.followup?.text}`).not.toContain(ru);
  });

  it("ko, en, uk — так же без русских фраз движка (тексты каталога, голоса пока нет)", async () => {
    for (const lang of ["ko", "en", "uk"] as const) {
      const { interview } = setup(lang);
      const said = engineSaid(await walk(interview));
      expect(said[0]).toBe(phrase("engine:greeting", lang));
      for (const t of said) for (const ru of RU_PIECES) expect(t, `${lang}: «${ru}»`).not.toContain(ru);
      if (lang !== "uk") for (const t of said) expect(t, `${lang}: кириллица`).not.toMatch(/[а-яё]{3,}/i);
    }
  });

  it("каталог покрывает плейсхолдеры движка: у каждой фразы с подстановкой — короткий вариант или подстановка, которую переводит каталог", () => {
    for (const p of CATALOG) {
      const vars = placeholders(p.text.ru);
      if (vars.includes("question") || (vars.includes("title") && !p.id.startsWith("gap:") && p.id !== "engine:blockDone")) expect(p.short, p.id).toBeTruthy();
    }
  });
});

describe("Л2d (флаги spoken_en / spoken_uk): вопросы банка на языке рассказа — текстом пакета", () => {
  const CYR = /[Ѐ-ӿ]/u;
  const views = (w: Awaited<ReturnType<typeof walk>>) => {
    const out: QuestionView[] = [w.start.question];
    for (const r of w.results) {
      if (r.type === "nextQuestion") out.push(r.question);
      if (r.type === "blockDone" && r.nextQuestion) out.push(r.nextQuestion);
    }
    return out;
  };

  it("en: вопрос на экране — по-английски (вопрос банка, формулировка модели), без строки перевода; вызовы ИИ — как у ru", async () => {
    const ru = setup();
    const en = setup("en");
    const wr = await walk(ru.interview);
    const we = await walk(en.interview);
    const qs = views(we);
    expect(qs.length).toBeGreaterThan(3);
    for (const q of qs) {
      expect(q.ru, q.id).not.toMatch(CYR);
      expect(q.formulated, q.id).toBeUndefined();
    }
    expect(en.calls.map((c) => c.step)).toEqual(ru.calls.map((c) => c.step));
    expect(views(wr)[0]!.ru).toMatch(CYR);
  });

  it("Л4c (#1352) ko: вопрос банка — корейским текстом пакета (раньше оставался русским), без строки перевода", async () => {
    const { interview } = setup("ko");
    const qs = views(await walk(interview));
    expect(qs.length).toBeGreaterThan(3);
    for (const q of qs) {
      expect(q.ru, q.id).not.toMatch(CYR);
      expect(q.formulated, q.id).toBeUndefined();
    }
    expect(qs[0]!.ru).toMatch(/[\uAC00-\uD7AF]/u);
  });

  it("uk: первый вопрос — украинский текст банка, на «ви»", async () => {
    const { interview } = setup("uk");
    const w = await walk(interview);
    const first = w.start.question;
    expect(first.ru).not.toMatch(/[ыэъё]/iu);
    expect(first.ru).toMatch(/[іїєґ’]|ви/iu);
  });
});
