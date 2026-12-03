// #677 D (флаг long_record): запись частями — каждая часть расшифровывается своим вызовом с тем же входом, что и
// «по приходе» (ключ кэша), расшифровка истории — склейка; без частей шаг работает как раньше.
import { describe, expect, it } from "vitest";
import { AiUnavailableError, type AiInput, type AiOutput, type AiStep } from "@/lib/ai/types";
import type { Story } from "@/lib/types";
import { createPipeline } from "./engine";
import { toStoredParts } from "./parts";
import { MemoryPipelineRepo } from "./repo";
import { transcribePart } from "./steps/transcribe";

const PARTS = [
  { path: "fam-1/st-1/story-a.m4a", durationSec: 300 },
  { path: "fam-1/st-1/story-b.m4a", durationSec: 300.2 },
  { path: "fam-1/st-1/story-c.m4a", durationSec: 41.5 },
];

function story(over: Record<string, unknown> = {}): Story {
  const now = new Date().toISOString();
  return {
    id: "story-1",
    family_id: "fam-1",
    storyteller_id: "st-1",
    session_id: null,
    parent_story_id: "main-1", // ответ на уточнение: только расшифровка — тест не уходит в edit
    question_id: "childhood-01",
    block: "childhood",
    audio_url: PARTS[0]!.path,
    duration_sec: 641.7,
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
    created_at: now,
    updated_at: now,
    ...over,
  } as Story;
}

function setup(text: (input: AiInput<"transcribe">) => string | Promise<string>) {
  const calls: AiInput<"transcribe">[] = [];
  const ai = {
    async run<S extends AiStep>(step: S, input: AiInput<S>): Promise<AiOutput<S>> {
      if (step !== "transcribe") throw new Error(`лишний шаг ${step}`);
      calls.push(input as AiInput<"transcribe">);
      return { text: await text(input as AiInput<"transcribe">), language: "ru" } as AiOutput<S>;
    },
  };
  const repo = new MemoryPipelineRepo();
  repo.tokens.set("fam-1", "tok-1");
  for (const [i, p] of PARTS.entries()) repo.audio.set(p.path, { data: Buffer.from(`audio-${i}`), mimeType: "audio/mp4" });
  return { calls, repo, ai, pipeline: createPipeline({ ai, repo }) };
}

const byAudio = (input: AiInput<"transcribe">) => Buffer.from(input.audioBase64, "base64").toString();

describe("конвейер: запись частями (#677 D)", () => {
  it("три части → три вызова transcribe (каждый ≤ 5 мин), расшифровка — склейка по порядку", async () => {
    const { pipeline, repo, calls } = setup(async (input) => {
      const n = Number(byAudio(input).slice(-1));
      await new Promise((r) => setTimeout(r, (2 - n) * 5)); // последняя часть отвечает первой — порядок всё равно по частям
      return ["Родилась я в Уштобе.", "Потом была война.", "А в шестидесятом вышла замуж."][n]!;
    });
    repo.add(story());
    await repo.updateStory("story-1", { audio_parts: toStoredParts(PARTS) });
    const r = await pipeline.runStep("story-1", { token: "tok-1" });
    expect(r).toMatchObject({ ran: "transcribe", status: "ready", done: true });
    expect(calls.map((c) => c.durationSec).sort((a, b) => a - b)).toEqual([41.5, 300, 300.2]);
    const saved = (await repo.getStory("story-1"))!;
    expect(saved.transcript).toBe("Родилась я в Уштобе. Потом была война. А в шестидесятом вышла замуж.");
    // контракт PR-0: расшифровка и статус каждой части — в stories.audio_parts
    expect(saved.audio_parts).toEqual([
      { index: 0, audio_url: PARTS[0]!.path, duration_sec: 300, transcript: "Родилась я в Уштобе.", status: "ready" },
      { index: 1, audio_url: PARTS[1]!.path, duration_sec: 300.2, transcript: "Потом была война.", status: "ready" },
      { index: 2, audio_url: PARTS[2]!.path, duration_sec: 41.5, transcript: "А в шестидесятом вышла замуж.", status: "ready" },
    ]);
  });

  it("запись 10:41 частями не упирается в лимит 10 минут одной записи; тишина в хвосте — не ошибка", async () => {
    const { pipeline, repo } = setup((input) => (byAudio(input) === "audio-2" ? "  " : "Рассказ."));
    repo.add(story());
    await repo.updateStory("story-1", { audio_parts: toStoredParts(PARTS) });
    const r = await pipeline.runStep("story-1", { token: "tok-1" });
    expect(r.status).toBe("ready");
    expect((await repo.getStory("story-1"))!.transcript).toBe("Рассказ. Рассказ.");
  });

  it("кусок «по приходе» и шаг истории дают модели одинаковый вход — повтор берётся из кэша роутера", async () => {
    const { pipeline, repo, ai, calls } = setup(() => "Рассказ.");
    await transcribePart(PARTS[0]!, { familyId: "fam-1", storytellerId: "st-1" }, { ai, repo });
    repo.add(story());
    await repo.updateStory("story-1", { audio_parts: toStoredParts(PARTS) });
    await pipeline.runStep("story-1", { token: "tok-1" });
    expect(calls).toHaveLength(4);
    expect(calls.slice(1)).toContainEqual(calls[0]);
  });

  it("модель недоступна на одной части → очередь, повтор расшифровывает и склеивает", async () => {
    let down = true;
    const { pipeline, repo } = setup((input) => {
      if (down && byAudio(input) === "audio-1") throw new AiUnavailableError("transcribe", []);
      return "Рассказ.";
    });
    repo.add(story());
    await repo.updateStory("story-1", { audio_parts: toStoredParts(PARTS) });
    const r1 = await pipeline.runStep("story-1", { token: "tok-1" });
    expect(r1).toMatchObject({ queued: true, next: "transcribe" });
    expect((await repo.getStory("story-1"))!.transcript).toBeNull();
    down = false;
    const r2 = await pipeline.runStep("story-1", { token: "tok-1" });
    expect(r2.status).toBe("ready");
    expect((await repo.getStory("story-1"))!.transcript).toBe("Рассказ. Рассказ. Рассказ.");
  });

  it("нет файла части → failed с номером части", async () => {
    const { pipeline, repo } = setup(() => "Рассказ.");
    repo.add(story());
    await repo.updateStory("story-1", { audio_parts: toStoredParts([PARTS[0]!, { path: "fam-1/st-1/story-zzz.m4a", durationSec: 10 }]) });
    const r = await pipeline.runStep("story-1", { token: "tok-1" });
    expect(r.status).toBe("failed");
    expect(r.error).toContain("часть 2");
  });

  it("без частей (обычная запись) — один вызов, как раньше", async () => {
    const { pipeline, repo, calls } = setup(() => "Рассказ.");
    repo.add(story({ duration_sec: 300 }));
    const r = await pipeline.runStep("story-1", { token: "tok-1" });
    expect(r.status).toBe("ready");
    expect(calls).toHaveLength(1);
    expect(calls[0]!.durationSec).toBe(300);
  });

  // Замер к PR: «после „Отправить“ ждём только последний кусок». Модель — заглушка с задержкой по длине записи
  // (1 мс за секунду звука) и кэшем по входу, как ai_cache роутера. Числа печатаются в лог теста.
  it("замер: 20 минут частями ждут модель не дольше, чем сегодняшняя запись 5:00", async () => {
    const cache = new Map<string, string>();
    let modelCalls = 0;
    const text = async (input: AiInput<"transcribe">) => {
      const key = JSON.stringify(input);
      const hit = cache.get(key);
      if (hit) return hit;
      modelCalls++;
      await new Promise((r) => setTimeout(r, input.durationSec));
      cache.set(key, "Рассказ.");
      return "Рассказ.";
    };
    const four = [...PARTS.slice(0, 2), { path: "fam-1/st-1/story-d.m4a", durationSec: 300 }, { path: "fam-1/st-1/story-e.m4a", durationSec: 300 }];
    const timed = async (run: () => Promise<unknown>) => {
      const t0 = performance.now();
      await run();
      return Math.round(performance.now() - t0);
    };

    // сегодня: одна запись 5:00 одним файлом
    const today = setup(text);
    today.repo.add(story({ duration_sec: 300 }));
    const baseMs = await timed(() => today.pipeline.runStep("story-1", { token: "tok-1" }));

    // long_record: три куска расшифрованы по приходе, после «Отправить» — только последний
    const long = setup(text);
    for (const p of four) long.repo.audio.set(p.path, { data: Buffer.from(`audio-${p.path}`), mimeType: "audio/mp4" });
    for (const p of four.slice(0, 3)) await transcribePart(p, { familyId: "fam-1", storytellerId: "st-1" }, { ai: long.ai, repo: long.repo });
    long.repo.add(story({ duration_sec: 1200.2 }));
    await long.repo.updateStory("story-1", { audio_parts: toStoredParts(four) });
    modelCalls = 0;
    const warmMs = await timed(() => long.pipeline.runStep("story-1", { token: "tok-1" }));
    expect(modelCalls).toBe(1); // только последний кусок
    expect((await long.repo.getStory("story-1"))!.transcript).toBe("Рассказ. Рассказ. Рассказ. Рассказ.");

    // худший случай: ни один кусок не успел в кэш (черновик восстановлен, связь пропадала) — части идут параллельно
    cache.clear();
    const cold = setup(text);
    for (const p of four) cold.repo.audio.set(p.path, { data: Buffer.from(`cold-${p.path}`), mimeType: "audio/mp4" });
    cold.repo.add(story({ duration_sec: 1200.2 }));
    await cold.repo.updateStory("story-1", { audio_parts: toStoredParts(four) });
    const coldMs = await timed(() => cold.pipeline.runStep("story-1", { token: "tok-1" }));

    console.log(`[замер #677 D] шаг transcribe: запись 5:00 одним файлом — ${baseMs} мс; 20:00 частями, куски в кэше — ${warmMs} мс; 20:00 без кэша — ${coldMs} мс (модель-заглушка: 1 мс на секунду звука)`);
    expect(warmMs).toBeLessThan(baseMs + 250);
    expect(coldMs).toBeLessThan(baseMs * 2); // параллельно, а не 4 × 300
  });
});
