import { describe, expect, it } from "vitest";
import { mockOutput, SHORT_ANSWER } from "./providers/mock";
import { outputSchemas, AI_STEPS, inputSchemas, type AiStep } from "./types";

const sampleInputs: Record<AiStep, unknown> = {
  transcribe: { audioBase64: "AAAA", mimeType: "audio/webm", durationSec: 30 },
  align: { audioBase64: "AAAA", mimeType: "audio/webm", durationSec: 30 },
  recipe_extract: { answers: [{ item: "steps", question: "Как готовили?", text: "Тесто месили крутое. Муку и воду мешали." }] },
  transcribe_book: { audioBase64: "AAAA", mimeType: "audio/webm", durationSec: 30, question: "Как вы попали в Уштобе?", prev: ["Родился я в Посьете."] },
  edit: { transcript: "текст", storytellerName: "Ким", questionText: "Где вы родились?", block: "childhood" },
  translate: { text_ru: "текст", title: "т", quote: "ц" },
  completeness: { questionText: "Где вы родились?", block: "childhood", minimum: ["где", "когда"], answer: "В Уштобе", followupsAsked: 0 },
  next_question: {
    storytellerName: "Ким",
    coveredBlocks: ["roots"],
    recentAnswers: [],
    candidateQuestions: [
      { id: "roots-01", block: "roots", text: "?" },
      { id: "childhood-01", block: "childhood", text: "?" },
    ],
  },
  tale: { storytellerName: "Ким", stories: [{ title: "т", text_ru: "текст" }] },
  tale_v2: { storytellerName: "Чер Су", gender: "m", grandchildren: ["Алина"], finale: true, appearance: "East Asian", stories: [{ title: "т", text_ru: "текст" }] },
  illustrate: { prompt: "boy by the canal", style: "watercolor" },
  persona_reply: { persona: "# Ким\n- Родился в 1940 году в Уштобе, в семье рисоводов колхоза.", question: "Где вы родились?", history: [] },
  judge: { storytellerName: "Ким", manner: "Говорит коротко", chapters: [{ id: "s1", transcript: "Ну, значит…", text_ru: "Я родился" }] },
  judge_pairwise: { storytellerName: "", manner: "", chapters: [], pairwise: { id: "roots", title: "Корни", a: "Я родился в Уштобе.", b: "Родился я в Уштобе.", stories: [{ id: "s1", question: "Где вы родились?", answer: "В Уштобе." }] } },
  back_translate: { chapters: [{ id: "s1", text_ru: "Я родился", text_ko: "나는 태어났다" }] },
  quality_generate: { kind: "text", pair: "ru-kk", count: 2, nuance_tags: ["kinship"], persona: { name: "Айгүл", bio: "…", speech_style: "…" } },
  quality_analyze: {
    pair: "ru-kk",
    items: [{ ref: "i0", source: "Апам пекла баурсаки.", model: "Әжем бауырсақ пісірді.", edits: [{ paragraph: 0, before: "Әжем бауырсақ пісірді.", after: "Апам бауырсақ пісірді." }], terms: [{ term: "әже", hint: "апа", fix: "апа" }] }],
  },
  touch: { questionText: "Где вы родились?", block: "roots", answer: "Родился я в Уштобе, нас четверо было: Валя, я, Коля, Люба.", spineAll: [{ id: "R2", questionId: "roots-06", block: "roots", title: "Кто был в семье", question: "Были ли у вас братья и сёстры?", need: ["имена братьев и сестёр", "кто старше, кто младше"], must: ["имена братьев и сестёр"] }] },
  quality_bank_check: { lang: "ru", text: "Ну вот, внучата мои, расскажу, как мы с Колей в школу ходили. Четыре километра, а зимой темно ещё." },
  assemble: {
    storytellerName: "Сәуле",
    gender: "f",
    block: "roots",
    chapterTitle: "Корни",
    stories: [{ id: "s1", question: "Где вы родились?", title: "Саман үй", text: "Родилась я в Үштөбе в 1949 году.", quote: "Родилась я в Үштөбе" }],
  },
  // #572: озвучка вопросов
  tts: { text: "Где вы родились?", voice: "Sulafat", style: "тепло, неспешно" },
  pronounce: { words: [{ word: "Үштөбе", kind: "place", hint: "Уштобе" }] },
  // чат D (#850): литературная запись главы
  polish: { storytellerName: "Сәуле", gender: "f", block: "roots", chapterTitle: "Корни", text: "А родилась я в Үштөбе в 1949 году. Ну, жили мы в саман үй." },
  // #614: план «Сказки 2.0»
  tale_plan: { gender: "m", stories: [{ id: "s1", part: "2 · детство", title: "т", text_ru: "текст" }, { id: "s2", part: "4 · работа и дело жизни", title: "т", text_ru: "текст" }] },
  // Г4 (#1634): судья голоса — дубль библиотеки (аудио) и текст фразы
  voice_judge: { audioBase64: "UklGRg==", mimeType: "audio/mpeg", durationSec: 2.5, lang: "en", text: "Take your time." },
};

describe("mock provider", () => {
  it.each(AI_STEPS)("шаг %s отдаёт ответ по контракту", (step) => {
    const input = inputSchemas[step].parse(sampleInputs[step]);
    const out = mockOutput(step, input as never);
    expect(outputSchemas[step].safeParse(out).success).toBe(true);
  });

  it("короткий ответ → уточнение, полный → done", () => {
    const short = mockOutput("completeness", inputSchemas.completeness.parse(sampleInputs.completeness)) as { done: boolean; followup: string | null };
    expect(short.done).toBe(false);
    expect(short.followup).toBeTruthy();
    const long = mockOutput(
      "completeness",
      inputSchemas.completeness.parse({ ...(sampleInputs.completeness as object), answer: "слово ".repeat(40) }),
    ) as { done: boolean };
    expect(long.done).toBe(true);
  });

  it("back_translate: нет корейского → флажок major; judge — оценка на каждую главу", () => {
    const bt = mockOutput(
      "back_translate",
      inputSchemas.back_translate.parse({ chapters: [{ id: "a", text_ru: "т", text_ko: "나는" }, { id: "b", text_ru: "т", text_ko: "Я родился" }] }),
    ) as { chapters: { id: string; flags: { severity: string }[] }[] };
    expect(bt.chapters.map((c) => c.flags.length)).toEqual([0, 1]);
    expect(bt.chapters[1]!.flags[0]!.severity).toBe("major");
    const j = mockOutput("judge", inputSchemas.judge.parse(sampleInputs.judge)) as { scores: { id: string }[] };
    expect(j.scores.map((s) => s.id)).toEqual(["s1"]);
  });

  it("transcribe: запись ≤ 3 с — короткий ответ (→ уточнение), длиннее — полный рассказ из фикстуры", () => {
    const at = (durationSec: number) =>
      (mockOutput("transcribe", inputSchemas.transcribe.parse({ ...(sampleInputs.transcribe as object), durationSec })) as { text: string }).text;
    expect(at(2)).toBe(SHORT_ANSWER);
    expect(at(30).split(/\s+/).length).toBeGreaterThan(25);
  });

  it("next_question выбирает непокрытый блок", () => {
    const out = mockOutput("next_question", inputSchemas.next_question.parse(sampleInputs.next_question)) as { questionId: string };
    expect(out.questionId).toBe("childhood-01");
  });
});
