// #478: оценщик ИИ «живая речь» для текстов банка — шаг quality_bank_check: контракт, порог, «Сгенерировать N»,
// очередь quality-run (автоархив только сгенерированным, предохранитель от сломанного оценщика).
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import type { AiRouter } from "@/lib/ai/router";
import { inputSchemas, outputSchemas, type AiOutput } from "@/lib/ai/types";
import { DEFAULT_ROUTES } from "@/lib/ai/config";
import { mockOutput } from "@/lib/ai/providers/mock";
import { BANK_SPEECH_MIN, judgeBankText, judgeQueue, speechLang, speechLine, speechText, type SpeechVerdict } from "./bank-judge";
import { generateBank } from "./generate";
import { MemoryQualityRepo } from "./repo";

vi.mock("server-only", () => ({}));

const LIVE =
  "Ну вот, внучата мои, расскажу, как мы с Колей в школу ходили. Четыре километра, а зимой темно ещё. Мама даст по куску хлеба — и пошли. " +
  "Апа говорила: учитесь, балам. Мы и учились. А на току после уроков помогали, все помогали, от мала до велика.";
const BOOKISH =
  "В рамках своей трудовой деятельности я осуществляла обучение детей в сельской школе, являлась классным руководителем и принимала " +
  "участие в общественной жизни колхоза, что позволило мне внести значительный вклад в развитие образования нашего района.";

type Verdict = AiOutput<"quality_bank_check">;
/** Роутер-заглушка: quality_bank_check — по функции, остальное — заглушкой провайдера mock. */
function fakeAi(judge: (text: string) => Verdict | Error) {
  const calls: { step: string; input: unknown }[] = [];
  const run = async (step: string, input: unknown) => {
    const parsed = (inputSchemas as Record<string, { parse: (v: unknown) => unknown }>)[step]!.parse(input);
    calls.push({ step, input: parsed });
    if (step === "quality_bank_check") {
      const r = judge((parsed as { text: string }).text);
      if (r instanceof Error) throw r;
      return outputSchemas.quality_bank_check.parse(r);
    }
    return mockOutput(step as never, parsed as never);
  };
  return { ai: { run } as unknown as Pick<AiRouter, "run">, calls };
}

describe("шаг quality_bank_check — контракт", () => {
  it("вход — только язык и текст (кэш по тексту); ответ: оценка 1–5 целым, причина, до трёх мест", () => {
    expect(Object.keys(inputSchemas.quality_bank_check.shape).sort()).toEqual(["lang", "text"]);
    expect(outputSchemas.quality_bank_check.parse({ score: "3,6", reason: "  гладко  ", phrases: ["а", "", 5, "б", "в", "г"] })).toEqual({ score: 4, reason: "гладко", phrases: ["а", "б", "в"] });
    expect(outputSchemas.quality_bank_check.parse({ score: 5, reason: "живо" })).toEqual({ score: 5, reason: "живо", phrases: [] });
    expect(outputSchemas.quality_bank_check.safeParse({ score: 0, reason: "x" }).success).toBe(false);
    expect(outputSchemas.quality_bank_check.safeParse({ score: 7, reason: "x" }).success).toBe(false);
    expect(outputSchemas.quality_bank_check.safeParse({ score: 4 }).success).toBe(false);
  });

  it("маршрут дешёвый: первой — Flash-Lite; промпт называет шкалу и поля ответа", () => {
    expect(DEFAULT_ROUTES.quality_bank_check.providers[0]!.model).toMatch(/flash-lite/);
    expect(DEFAULT_ROUTES.quality_bank_check.timeout_ms).toBeLessThanOrEqual(20_000);
    const prompt = readFileSync(path.join(process.cwd(), "prompts", "quality_bank_check.md"), "utf8");
    for (const key of ['"score"', '"reason"', '"phrases"', "`lang`", "`text`"]) expect(prompt).toContain(key);
    for (const n of [1, 2, 3, 4, 5]) expect(prompt).toMatch(new RegExp(`\\*\\*${n}\\*\\* —`));
  });

  it("заглушка: живой текст — 5, канцелярит — 2 с местом из текста", () => {
    expect(mockOutput("quality_bank_check", { lang: "ru", text: LIVE })).toMatchObject({ score: 5, phrases: [] });
    const bad = mockOutput("quality_bank_check", { lang: "ru", text: BOOKISH }) as Verdict;
    expect(bad.score).toBe(2);
    expect(BOOKISH).toContain(bad.phrases[0]!);
  });
});

describe("judgeBankText", () => {
  it("порог: 4 и выше — годен, ниже — брак; язык — по оригиналу пары", async () => {
    expect(BANK_SPEECH_MIN).toBe(4);
    const { ai, calls } = fakeAi((t) => ({ score: t === LIVE ? 4 : 3, reason: "r", phrases: [] }));
    expect(await judgeBankText(ai, "ru-kk", LIVE)).toMatchObject({ score: 4, ok: true });
    expect(await judgeBankText(ai, "kk-ru", BOOKISH)).toMatchObject({ score: 3, ok: false });
    expect(calls.map((c) => (c.input as { lang: string }).lang)).toEqual(["ru", "kk"]);
    expect([speechLang("ru-ko"), speechLang("ru-kk"), speechLang("kk-ru")]).toEqual(["ru", "ru", "kk"]);
  });

  it("один и тот же текст — один и тот же вход (кэш ai_cache): пробелы по краям и лишние пустые строки не в счёт", async () => {
    const { ai, calls } = fakeAi(() => ({ score: 5, reason: "r", phrases: [] }));
    await judgeBankText(ai, "ru-kk", LIVE);
    await judgeBankText(ai, "ru-ko", `\n  ${LIVE}\n\n`);
    expect(calls[0]!.input).toEqual(calls[1]!.input);
    expect(speechText("а\n\n\n\nб")).toBe("а\n\nб");
  });

  it("оценщик не ответил — null (текст не бракуем), причина — в onError", async () => {
    const { ai } = fakeAi(() => new Error("все модели заняты"));
    const errors: string[] = [];
    expect(await judgeBankText(ai, "ru-kk", LIVE, { onError: (e) => errors.push((e as Error).message) })).toBeNull();
    expect(errors).toEqual(["все модели заняты"]);
    expect(await judgeBankText(ai, "ru-kk", "коротко")).toBeNull(); // короче контракта — не зовём
  });

  it("строка для админки: оценка, причина без хвостовой точки, первое место", () => {
    expect(speechLine({ score: 2, reason: "Канцелярит,  справка.", phrases: ["в рамках своей трудовой деятельности"] })).toBe(
      "не живая речь — 2 из 5: Канцелярит, справка («в рамках своей трудовой деятельности»)",
    );
    expect(speechLine({ score: 3, reason: "Гладкое сочинение", phrases: [] })).toBe("не живая речь — 3 из 5: Гладкое сочинение");
  });
});

describe("«Сгенерировать N»: оценщик до банка", () => {
  async function bankWithPersona() {
    const repo = new MemoryQualityRepo();
    await repo.addPersona({ pair: "ru-kk", pack: "kz", name: "Айгүл", bio: "Родилась: 1949", speech_style: "неторопливо", tags: [], source: "manual" });
    return repo;
  }

  it("брак (< 4) в банк не попадает, причина — в ответе кнопки; годные — в «Новых»", async () => {
    const repo = await bankWithPersona();
    let n = 0;
    const { ai, calls } = fakeAi(() => ((n += 1) % 2 ? { score: 2, reason: "Сочинение, а не рассказ.", phrases: [] } : { score: 5, reason: "Живо.", phrases: [] }));
    const r = await generateBank(repo, ai, { kind: "text", pair: "ru-kk", n: 4, tags: ["dates"] });
    const judged = calls.filter((c) => c.step === "quality_bank_check").length;
    expect(judged).toBe(4);
    expect(r.added + r.rejected.length).toBe(4);
    expect(r.rejected).toHaveLength(2);
    expect(r.rejected[0]).toMatch(/^«Заглушка .+» — не живая речь — 2 из 5: Сочинение, а не рассказ$/);
    expect(await repo.texts("ru-kk")).toHaveLength(2);
  });

  it("оценщик недоступен — тексты кладём без оценки (их оценит quality-run); личности оценщик не трогает", async () => {
    const repo = await bankWithPersona();
    const { ai, calls } = fakeAi(() => new Error("квота"));
    expect(await generateBank(repo, ai, { kind: "text", pair: "ru-kk", n: 2, tags: [] })).toMatchObject({ added: 2, failed: 0, rejected: [] });
    calls.length = 0;
    expect(await generateBank(repo, ai, { kind: "persona", pair: "ru-kk", n: 2, tags: [] })).toMatchObject({ added: 2, rejected: [] });
    expect(calls.some((c) => c.step === "quality_bank_check")).toBe(false);
  });
});

describe("очередь quality-run", () => {
  const t = (id: string, source: string) => ({ id, source, text_src: id });
  const by = (m: Record<string, number | null>) => async (x: { id: string }): Promise<SpeechVerdict | null> => {
    const score = m[x.id];
    return score == null ? null : { score, reason: "причина", phrases: [], ok: score >= BANK_SPEECH_MIN };
  };

  it("брак: сгенерированный — в архив, сидовый и ручной — только предупреждение и всё равно в прогон", async () => {
    const texts = [t("g-ok", "generated"), t("g-bad", "generated"), t("seed-bad", "seed"), t("manual-ok", "manual"), t("g-ok2", "generated"), t("g-ok3", "generated")];
    const plan = await judgeQueue(texts, by({ "g-ok": 5, "g-bad": 2, "seed-bad": 3, "manual-ok": 4, "g-ok2": 5, "g-ok3": 4 }));
    expect(plan.archive.map((a) => a.text.id)).toEqual(["g-bad"]);
    expect(plan.archive[0]!.why).toBe("не живая речь — 2 из 5: причина");
    expect(plan.warn.map((w) => w.text.id)).toEqual(["seed-bad"]);
    expect(plan.pass.map((x) => x.id)).toEqual(["g-ok", "seed-bad", "manual-ok", "g-ok2", "g-ok3"]);
    expect(plan).toMatchObject({ judged: 6, unjudged: 0, distrust: false });
  });

  it("оценщик не ответил — текст идёт в прогон без оценки; набрали нужное число годных — дальше не зовём", async () => {
    const seen: string[] = [];
    const judge = by({ a: null, b: 5, c: 5, d: 1 });
    const plan = await judgeQueue([t("a", "generated"), t("b", "generated"), t("c", "generated"), t("d", "generated")], (x) => (seen.push(x.id), judge(x)), 3);
    expect(plan.pass.map((x) => x.id)).toEqual(["a", "b", "c"]);
    expect(plan).toMatchObject({ judged: 2, unjudged: 1, archive: [] });
    expect(seen).toEqual(["a", "b", "c"]);
  });

  it("предохранитель: оценщик забраковал больше половины — не верим, никого не архивируем", async () => {
    const texts = ["a", "b", "c", "d", "e"].map((id) => t(id, "generated"));
    const plan = await judgeQueue(texts, by({ a: 2, b: 2, c: 5, d: 1, e: 3 }));
    expect(plan.distrust).toBe(true);
    expect(plan.archive).toEqual([]);
    expect(plan.pass.map((x) => x.id).sort()).toEqual(["a", "b", "c", "d", "e"]);
    expect(plan.warn).toHaveLength(4);
    // ровно половина и мало оценённых — ещё верим
    expect((await judgeQueue(texts.slice(0, 4), by({ a: 2, b: 2, c: 5, d: 5 }))).distrust).toBe(false);
    expect((await judgeQueue(texts.slice(0, 3), by({ a: 2, b: 2, c: 5 }))).distrust).toBe(false);
  });
});
