// asr_v2 (флаг asr_v2): контекст в живую расшифровку и вторая расшифровка для книги (шаг transcribe_book).
// Без флага — байт в байт как раньше: вход transcribe без context, промпт без дополнения, план transcribe → edit.
import { describe, expect, it } from "vitest";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import { promptAddenda } from "@/lib/ai/prompts";
import { AiUnavailableError, inputSchemas, outputSchemas, type AiInput, type AiOutput, type AiStep } from "@/lib/ai/types";
import type { FamilyEntity, Story } from "@/lib/types";
import transcribeFixture from "@/fixtures/ai/transcribe.json";
import { head, prevAnswers, questionOf, tail, unsureOf } from "./asr-context";
import { createPipeline, needsBookAsr, nextStep } from "./engine";
import { MemoryPipelineRepo, type PipelinePatch } from "./repo";

type Override = { [S in AiStep]?: (input: AiInput<S>) => AiOutput<S> | Promise<AiOutput<S>> };

const T0 = Date.parse("2026-12-05T06:00:00Z");

function story(over: Partial<Story> = {}): Story {
  const at = new Date(T0).toISOString();
  return {
    id: "story-1",
    family_id: "fam-1",
    storyteller_id: "st-1",
    session_id: null,
    parent_story_id: null,
    question_id: "childhood-01",
    block: "childhood",
    audio_url: "fam-1/story-1.webm",
    duration_sec: 120,
    transcript: null,
    text_ru: null,
    text_ko: null,
    title: null,
    title_ko: null,
    quote: null,
    quote_ko: null,
    facts: [],
    followups: [],
    status: "uploaded",
    error: null,
    sort_order: null,
    created_at: at,
    updated_at: at,
    ...over,
  };
}

// ошибки staging 05.12 — здесь только как разные тексты двух расшифровок (качество модели проверяет eval/asr-v2-cases.ts)
const BOOK_TEXT = "Нас в тридцать седьмом году в товарняке везли, потом мы работали в совхозе.";
const LIVE_TEXT = "Нас в тридцать седьмом веке везли, потом мы работали.";

function setup(opts: { flag?: boolean; override?: Override } = {}) {
  const router = createRouter({ store: new MemoryStore(), mode: () => "mock" });
  const calls: { step: AiStep; input: unknown }[] = [];
  const ai = {
    async run<S extends AiStep>(step: S, input: AiInput<S>, o?: Parameters<typeof router.run>[2]): Promise<AiOutput<S>> {
      calls.push({ step, input });
      const fn = opts.override?.[step] as ((i: AiInput<S>) => AiOutput<S>) | undefined;
      return fn ? fn(input) : router.run(step, input, o);
    },
  };
  const repo = new MemoryPipelineRepo();
  repo.asrV2On = Boolean(opts.flag);
  repo.names.set("st-1", "Ким Ен Хо");
  repo.audio.set("fam-1/story-1.webm", { data: Buffer.from("fake-audio-bytes"), mimeType: "audio/webm;codecs=opus" });
  // прошлые ответы рассказчика (старые → новые)
  for (let i = 1; i <= 4; i++) {
    repo.add(story({ id: `old-${i}`, audio_url: null, transcript: `Прошлый ответ ${i}. Жили мы под Уштобе, в колхозе Политотдел.`, text_ru: "т", text_ko: "т", status: "ready", created_at: new Date(T0 - (10 - i) * 60_000).toISOString() }));
  }
  const updates: { id: string; patch: PipelinePatch }[] = [];
  const update = repo.updateStory.bind(repo);
  repo.updateStory = async (id, patch) => {
    updates.push({ id, patch });
    return update(id, patch);
  };
  const pipeline = createPipeline({ ai, repo });
  const inputsOf = <S extends AiStep>(step: S) => calls.filter((c) => c.step === step).map((c) => c.input as AiInput<S>);
  return { pipeline, repo, calls, updates, inputsOf };
}

const liveOverride: Override = { transcribe: () => ({ text: LIVE_TEXT, language: "ru" }) };

describe("asr_v2 выключен — как раньше", () => {
  it("вход transcribe без context, дополнения промпта нет, план transcribe → edit, колонок asr_v2 не пишем", async () => {
    const { pipeline, repo, inputsOf, updates } = setup({ flag: false, override: liveOverride });
    repo.add(story());
    const r = await pipeline.runStep("story-1");
    expect(r).toMatchObject({ ran: "transcribe", next: "edit" });
    const [input] = inputsOf("transcribe");
    expect(Object.keys(input!).sort()).toEqual(["audioBase64", "durationSec", "hints", "languageHint", "mimeType"]);
    expect(promptAddenda("transcribe", inputSchemas.transcribe.parse(input))).toEqual([]);
    for (const u of updates) {
      expect(u.patch).not.toHaveProperty("transcript_live");
      expect(u.patch).not.toHaveProperty("asr_unsure");
    }
    const s = (await repo.getStory("story-1"))!;
    expect(s.transcript).toBe(LIVE_TEXT);
    expect(s.transcript_live).toBeUndefined();
  });

  it("nextStep без book_asr — прежний порядок; needsBookAsr — только с флагом", () => {
    expect(nextStep({ transcript: "a", text_ru: null, text_ko: null, parent_story_id: null, audio_url: "x", transcript_live: null })).toBe("edit");
    expect(needsBookAsr({ audio_url: "x", transcript_live: null })).toBe(false);
    expect(nextStep({ transcript: "a", text_ru: null, text_ko: null, parent_story_id: null, audio_url: "x", transcript_live: null, book_asr: true, status: "transcribing" })).toBe("transcribe_book");
    // уже сделана (в том числе при сбое — transcript_live = живая), текстовый ответ, запись частями, уточнение, пересборка с edit
    expect(needsBookAsr({ book_asr: true, audio_url: "x", transcript_live: "a" })).toBe(false);
    expect(needsBookAsr({ book_asr: true, audio_url: null, transcript_live: null })).toBe(false);
    expect(needsBookAsr({ book_asr: true, audio_url: "x", transcript_live: null, audio_parts: [{ n: 1 } as never] })).toBe(false);
    expect(needsBookAsr({ book_asr: true, audio_url: "x", transcript_live: null, parent_story_id: "p" })).toBe(false);
    expect(needsBookAsr({ book_asr: true, audio_url: "x", transcript_live: null, status: "editing" })).toBe(false);
  });

  it("transcribe без context: промпт и ключ кэша прежние; с context — дополнение transcribe.context.md", () => {
    const base = inputSchemas.transcribe.parse({ audioBase64: "AA", mimeType: "audio/webm", durationSec: 10, hints: ["Уштобе"] });
    expect(promptAddenda("transcribe", base)).toEqual([]);
    expect(base).not.toHaveProperty("context");
    expect(promptAddenda("transcribe", { ...base, context: { question: "Как вас везли?" } })).toEqual(["context"]);
    expect(promptAddenda("transcribe", { ...base, context: { prev: "…жили под Уштобе" } })).toEqual(["context"]);
    expect(promptAddenda("transcribe", { ...base, context: {} })).toEqual([]);
  });
});

describe("asr_v2 включён", () => {
  it("живая расшифровка — с вопросом и концом прошлого ответа; диалог получает её сразу, вторая — следующим шагом", async () => {
    const { pipeline, repo, inputsOf } = setup({ flag: true, override: liveOverride });
    repo.add(story());
    const r = await pipeline.runStep("story-1");
    // шаг transcribe закончился: живая уже в transcript (её читает интервью), вторая расшифровка ещё не вызывалась
    expect(r).toMatchObject({ ran: "transcribe", next: "transcribe_book", status: "transcribing" });
    expect(inputsOf("transcribe_book")).toHaveLength(0);
    const s = (await repo.getStory("story-1"))!;
    expect(s.transcript).toBe(LIVE_TEXT);
    expect(s.transcript_live).toBeUndefined();
    const [live] = inputsOf("transcribe");
    expect(live!.context?.question).toBeTruthy();
    expect(live!.context?.prev).toContain("Прошлый ответ 4");
    expect(live!.context!.prev!.length).toBeLessThanOrEqual(200);
  });

  it("книжная → transcript, живая → transcript_live, сомнения → asr_unsure; контекст — вопрос, 3 прошлых ответа, hints, словарь", async () => {
    const unsure = [{ heard: "в совхозе", suggestion: "", reason: "плохо слышно конец фразы", sentence: "Потом мы работали в совхозе." }];
    const { pipeline, repo, inputsOf } = setup({
      flag: true,
      override: { ...liveOverride, transcribe_book: () => ({ text: BOOK_TEXT, language: "ru", unsure }) },
    });
    repo.entities = [{ id: "e1", family_id: "fam-1", kind: "place", name_ru: "Уштобе", name_ko: null, description: "посёлок", source: "auto", story_ids: ["old-1"], updated_at: new Date(T0).toISOString() } as FamilyEntity];
    repo.add(story({ question_text: "Как вашу семью везли в Казахстан?" }));
    await pipeline.runStep("story-1");
    const r = await pipeline.runStep("story-1");
    expect(r).toMatchObject({ ran: "transcribe_book", next: "edit" });
    const [book] = inputsOf("transcribe_book");
    expect(book!.question).toBe("Как вашу семью везли в Казахстан?");
    expect(book!.prev).toHaveLength(3);
    expect(book!.prev![2]).toContain("Прошлый ответ 4");
    expect(book!.entities).toEqual([{ kind: "place", name: "Уштобе", about: "посёлок" }]);
    expect(book!.hints).toEqual(expect.arrayContaining(["Уштобе"]));
    expect(inputSchemas.transcribe_book.safeParse(book).success).toBe(true);
    const s = (await repo.getStory("story-1"))!;
    expect(s.transcript).toBe(BOOK_TEXT);
    expect(s.transcript_live).toBe(LIVE_TEXT);
    expect(s.asr_unsure).toEqual(unsure);
    // глава собирается из книжной расшифровки
    await pipeline.runStep("story-1");
    expect(inputsOf("edit")[0]!.transcript).toContain("товарняке");
  });

  it("сбой / ИИ недоступен / пусто — остаётся живая, конвейер идёт дальше (edit)", async () => {
    for (const fail of [
      () => {
        throw new AiUnavailableError("transcribe_book", []);
      },
      () => {
        throw new Error("timeout");
      },
      () => ({ text: "  ", language: "ru", unsure: [] }),
    ]) {
      const { pipeline, repo, inputsOf } = setup({ flag: true, override: { ...liveOverride, transcribe_book: fail as never } });
      repo.add(story());
      await pipeline.runStep("story-1");
      const r = await pipeline.runStep("story-1");
      expect(r).toMatchObject({ ran: "transcribe_book", next: "edit", queued: false });
      expect(r.status).not.toBe("failed");
      const s = (await repo.getStory("story-1"))!;
      expect(s.transcript).toBe(LIVE_TEXT);
      expect(s.transcript_live).toBe(LIVE_TEXT);
      expect(s.asr_unsure).toBeNull();
      const r3 = await pipeline.runStep("story-1");
      expect(r3.ran).toBe("edit");
      expect(inputsOf("transcribe_book")).toHaveLength(1); // второй раз не идёт
    }
  });

  it("deadline второй расшифровки — не дольше 40 с", async () => {
    let deadline: number | undefined;
    const router = createRouter({ store: new MemoryStore(), mode: () => "mock" });
    const repo = new MemoryPipelineRepo();
    repo.asrV2On = true;
    repo.audio.set("fam-1/story-1.webm", { data: Buffer.from("x"), mimeType: "audio/webm" });
    const ai = {
      async run<S extends AiStep>(step: S, input: AiInput<S>, o?: Parameters<typeof router.run>[2]): Promise<AiOutput<S>> {
        if (step === "transcribe_book") deadline = o?.deadline;
        return router.run(step, input, o);
      },
    };
    repo.add(story({ transcript: LIVE_TEXT, status: "transcribing" }));
    const t = Date.now();
    await createPipeline({ ai, repo }).runStep("story-1");
    expect(deadline).toBeDefined();
    expect(deadline! - t).toBeLessThanOrEqual(40_000 + 50);
  });

  it("интервью поправило живую, пока шла вторая (переспрос имени) — правку не теряем", async () => {
    const { pipeline, repo } = setup({ flag: true });
    repo.add(story({ transcript: LIVE_TEXT, status: "transcribing" }));
    const fixed = LIVE_TEXT.replace("веке", "году");
    const run = repo.loadAudio.bind(repo);
    repo.loadAudio = async (url) => {
      await repo.updateStory("story-1", { transcript: fixed }); // как applyName интервью
      return run(url);
    };
    await pipeline.runStep("story-1");
    const s = (await repo.getStory("story-1"))!;
    expect(s.transcript).toBe(fixed);
    expect(s.transcript_live).toBe(fixed);
  });

  it("текстовый ответ, уточнение и запись частями — второй расшифровки нет", async () => {
    const { pipeline, repo, inputsOf } = setup({ flag: true });
    repo.add(story({ audio_url: null, transcript: "Текстом ответили." }));
    expect((await pipeline.runStep("story-1")).ran).toBe("edit");
    repo.add(story({ id: "child", parent_story_id: "story-1", transcript: null }));
    await pipeline.runStep("child");
    expect(inputsOf("transcribe_book")).toHaveLength(0);
    expect(inputsOf("transcribe").at(-1)).not.toHaveProperty("context"); // уточнение — живая без контекста
  });

  it("пересборка со второй расшифровки возвращает живую в transcript и делает книжную заново", async () => {
    const { pipeline, repo, inputsOf } = setup({ flag: true, override: { ...liveOverride, transcribe_book: () => ({ text: BOOK_TEXT, language: "ru", unsure: [] }) } });
    repo.add(story());
    await pipeline.processStory("story-1");
    expect((await repo.getStory("story-1"))!.transcript).toBe(BOOK_TEXT);
    const r = await pipeline.rebuild("story-1", "transcribe_book");
    expect(r.ran).toBe("transcribe_book");
    expect(inputsOf("transcribe_book")).toHaveLength(2);
    const s = (await repo.getStory("story-1"))!;
    expect(s.transcript).toBe(BOOK_TEXT);
    expect(s.transcript_live).toBe(LIVE_TEXT);
    // пересборка с edit (поздний ответ) вторую расшифровку не повторяет
    await pipeline.rebuild("story-1", "edit");
    expect(inputsOf("transcribe_book")).toHaveLength(2);
  });
});

describe("контракт и помощники", () => {
  it("ответ transcribe_book: сомнения мягко — мусор выброшен, ≤ 5, поля строками", () => {
    const out = outputSchemas.transcribe_book.parse({
      text: "т",
      unsure: [{ heard: "Софрос", suggestion: "совхоз" }, { heard: "" }, null, "x", ...Array.from({ length: 6 }, (_, i) => ({ heard: `h${i}`, reason: 5 }))],
    });
    expect(out.unsure).toHaveLength(5);
    expect(out.unsure[0]).toEqual({ heard: "Софрос", suggestion: "совхоз", reason: "", sentence: "" });
    expect(outputSchemas.transcribe_book.parse({ text: "т", unsure: "нет" }).unsure).toEqual([]);
    expect(outputSchemas.transcribe_book.parse(transcribeFixture).unsure).toEqual([]);
    expect(unsureOf([])).toBeNull();
  });

  it("вопрос, хвост и начало текста, прошлые ответы по времени", () => {
    const bank = { get: (id: string) => (id === "q" ? { ru: "Где вы родились?" } : undefined) };
    expect(questionOf({ question_text: " Как вас везли? ", question_id: "q" }, bank)).toBe("Как вас везли?");
    expect(questionOf({ question_text: null, question_id: "q" }, bank)).toBe("Где вы родились?");
    expect(questionOf({ question_text: null, question_id: null }, bank)).toBeUndefined();
    const long = "слово ".repeat(100);
    expect(tail(long, 200).length).toBeLessThanOrEqual(200);
    expect(tail(long, 200).startsWith("слово")).toBe(true);
    expect(head(long, 50).endsWith("слово")).toBe(true);
    const e = (t: string, m: number) => ({ transcript: t, created_at: new Date(T0 + m).toISOString() });
    expect(prevAnswers([e("в", 3), e("а", 1), e("", 4), e("б", 2)], 2)).toEqual(["б", "в"]);
  });
});
