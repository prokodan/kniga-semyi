// #1914: временный сбой хранилища не роняет главу. #1925: кончился бюджет ИИ — глава ждёт без ошибки и продолжается сама.
import { describe, expect, it } from "vitest";
import { DEFAULT_PROVIDERS } from "@/lib/ai/config";
import { isBudgetRefusal } from "@/lib/ai/error-code";
import { createRouter } from "@/lib/ai/router";
import { MemoryStore } from "@/lib/ai/store";
import { AiUnavailableError, type AiInput, type AiOutput, type AiStep } from "@/lib/ai/types";
import type { AiProvider } from "@/lib/ai/types";
import type { Story } from "@/lib/types";
import { createPipeline } from "./engine";
import { AudioFileError, MemoryPipelineRepo } from "./repo";
import { BUDGET_MESSAGE, BUDGET_WAIT, isBudgetWait, publicError, STORAGE_WAIT } from "./wait-mark";

function story(over: Partial<Story> = {}): Story {
  const now = new Date().toISOString();
  return {
    id: "s1", family_id: "f1", storyteller_id: "t1", session_id: null, parent_story_id: null,
    question_id: "childhood-02", block: "childhood", audio_url: "f1/s1.webm", duration_sec: 30,
    transcript: null, text_ru: null, text_ko: null, title: null, title_ko: null,
    quote: null, quote_ko: null, facts: [], followups: [], status: "uploaded", error: null, sort_order: null,
    created_at: now, updated_at: now, ...over,
  };
}

const refusal = (step: AiStep, ...reasons: string[]) => new AiUnavailableError(step, reasons.map((reason, i) => ({ provider: "p", model: `m${i}`, reason })));

function setup(fail: { ai?: () => Error | null } = {}) {
  const router = createRouter({ store: new MemoryStore(), mode: () => "mock" });
  const ai = {
    async run<S extends AiStep>(step: S, input: AiInput<S>, opts?: Parameters<typeof router.run>[2]): Promise<AiOutput<S>> {
      const e = fail.ai?.();
      if (e) throw e;
      return router.run(step, input, opts);
    },
  };
  const repo = new MemoryPipelineRepo();
  repo.audio.set("f1/s1.webm", { data: Buffer.from("fake-audio-bytes"), mimeType: "audio/webm" });
  return { repo, pipeline: createPipeline({ ai, repo }) };
}

describe("#1914: запись не открылась", () => {
  it("хранилище не ответило → глава остаётся на шаге в очереди, без ошибки семье; ответило → собирается сама", async () => {
    const { pipeline, repo } = setup();
    repo.add(story());
    const load = repo.loadAudio.bind(repo);
    repo.loadAudio = async () => {
      throw new Error("аудио из хранилища: 503 Service Unavailable");
    };
    const r = await pipeline.runStep("s1");
    expect(r).toMatchObject({ queued: true, status: "transcribing", next: "transcribe", done: false, error: null });
    const mid = (await repo.getStory("s1"))!;
    expect(mid).toMatchObject({ status: "transcribing", error: STORAGE_WAIT, step_started_at: null });
    expect(await pipeline.view("s1")).toMatchObject({ status: "transcribing", error: null });

    repo.loadAudio = load;
    expect(await pipeline.processStory("s1")).toMatchObject({ status: "ready", error: null });
    expect((await repo.getStory("s1"))!.error).toBeNull();
  });

  it("то же у записи частями", async () => {
    const { pipeline, repo } = setup();
    repo.add(story({ audio_parts: [{ audio_url: "f1/p1.webm", duration_sec: 20 }, { audio_url: "f1/p2.webm", duration_sec: 20 }] as Story["audio_parts"] }));
    repo.loadAudio = async () => {
      throw new TypeError("fetch failed");
    };
    expect(await pipeline.runStep("s1")).toMatchObject({ queued: true, status: "transcribing", error: null });
  });

  it("файла нет, он пустой или слишком большой → failed сразу, причина простыми словами, без кодов", async () => {
    for (const plain of ["файл записи не найден", "файл записи пустой"]) {
      const { pipeline, repo } = setup();
      repo.add(story());
      repo.loadAudio = async () => {
        throw new AudioFileError("аудио из хранилища: подробность", plain);
      };
      const r = await pipeline.runStep("s1");
      expect(r).toMatchObject({ status: "failed", queued: false });
      expect(r.error).toBe(`Шаг «расшифровка»: Не удалось открыть запись: ${plain}`);
    }
    const { pipeline, repo } = setup();
    repo.add(story({ audio_url: "f1/none.webm" }));
    expect((await pipeline.runStep("s1")).error).not.toMatch(/internal|Error/);
  });
});

describe("#1925: кончился бюджет ИИ", () => {
  it("isBudgetRefusal: отказ именно из-за бюджета, а не сбой моделей", () => {
    expect(isBudgetRefusal(refusal("edit", "бюджет дня $1.00"))).toBe(true);
    expect(isBudgetRefusal(refusal("edit", "бюджет дня $1.00", "нет ключа", "квота 9/10 (порог 9)"))).toBe(true);
    expect(isBudgetRefusal(refusal("edit", "бюджет месяца $5.00", "rate_limited: provider_http"))).toBe(false); // запасная модель перегружена — скоро оживёт
    expect(isBudgetRefusal(refusal("edit", "нет ключа"))).toBe(false);
    expect(isBudgetRefusal(refusal("edit"))).toBe(false);
    expect(isBudgetRefusal(new Error("бюджет дня"))).toBe(false);
  });

  it("настоящий роутер с нулевым бюджетом платных моделей даёт такой отказ", async () => {
    const store = new MemoryStore();
    for (const p of ["gemini", "openai", "vertex"] as const) store.providers[p] = { ...DEFAULT_PROVIDERS[p], paid: true, daily_budget_usd: 0 };
    const provider = (name: string) => ({ name, isConfigured: () => true, supports: () => true, call: async () => { throw new Error("не должно вызываться"); } }) as unknown as AiProvider;
    const router = createRouter({ store, providers: { gemini: provider("gemini"), openai: provider("openai"), vertex: provider("vertex") }, mode: () => "auto", loadPrompt: async () => ({ version: "t", text: "t" }) as never });
    const e = await router.run("translate", { title: "Т", text_ru: "Текст", quote: "", to: "ko" } as never).catch((x: unknown) => x);
    expect(e).toBeInstanceOf(AiUnavailableError);
    expect(isBudgetRefusal(e)).toBe(true);
  });

  it("глава остаётся на шаге с отметкой, семье — «чуть позже» без срока в минутах; бюджет вернулся — собирается сама", async () => {
    let broke = true;
    const { pipeline, repo } = setup({ ai: () => (broke ? refusal("transcribe", "бюджет дня $1.00") : null) });
    repo.add(story());
    const r = await pipeline.runStep("s1");
    expect(r).toMatchObject({ status: "transcribing", queued: true, waiting: "budget", next: "transcribe", error: null, message: BUDGET_MESSAGE });
    expect(r.retryInMinutes).toBeUndefined();
    expect(await repo.getStory("s1")).toMatchObject({ status: "transcribing", error: BUDGET_WAIT, step_started_at: null });
    expect(await pipeline.view("s1")).toMatchObject({ status: "transcribing", waiting: "budget", message: BUDGET_MESSAGE, error: null });

    broke = false;
    expect(await pipeline.processStory("s1")).toMatchObject({ status: "ready", error: null });
    const v = await pipeline.view("s1");
    expect(v).toMatchObject({ status: "ready", error: null });
    expect(v.waiting ?? null).toBeNull();
  });

  it("обычная перегрузка моделей — как раньше: очередь с минутами, отметки нет", async () => {
    const { pipeline, repo } = setup({ ai: () => refusal("transcribe", "rate_limited: x") });
    repo.add(story());
    const r = await pipeline.runStep("s1");
    expect(r).toMatchObject({ queued: true, retryInMinutes: 10 });
    expect(r.waiting).toBeUndefined();
    expect((await repo.getStory("s1"))!.error).toBeNull();
  });

  it("отметки ожидания семья не видит, настоящую причину видит", () => {
    expect(publicError(BUDGET_WAIT)).toBeNull();
    expect(publicError(STORAGE_WAIT)).toBeNull();
    expect(publicError("Шаг «редактура»: причина")).toBe("Шаг «редактура»: причина");
    expect(publicError(null)).toBeNull();
    expect(isBudgetWait(BUDGET_WAIT)).toBe(true);
    expect(isBudgetWait(STORAGE_WAIT)).toBe(false);
  });
});
