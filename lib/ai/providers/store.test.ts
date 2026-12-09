// А1д: принцип приватности №1 — каждый вызов Gemini API идёт с `store: false` (generateContent и Interactions), OpenAI —
// там, где параметр есть (chat/completions). Заглушка HTTP: смотрим тело каждого запроса, сеть и ключи не нужны.
import { afterEach, describe, expect, it, vi } from "vitest";
import type { AiStep, ProviderCall } from "../types";
import { geminiProvider, NO_STORE, postGemini } from "./gemini";
import { openaiProvider } from "./openai";
import { pcmToWav } from "./wav";

type Reply = { status?: number; body: unknown; raw?: boolean };
function stub(...replies: Reply[]) {
  const queue = [...replies];
  const fn = vi.fn(async () => {
    const r = queue.length > 1 ? queue.shift()! : queue[0]!;
    if (r.raw) return new Response(r.body as BodyInit, { status: r.status ?? 200 });
    return new Response(JSON.stringify(r.body), { status: r.status ?? 200, headers: { "content-type": "application/json" } });
  });
  vi.stubGlobal("fetch", fn);
  return fn;
}
const calls = (fn: ReturnType<typeof stub>) => fn.mock.calls.map((c) => c as unknown as [string, RequestInit]);
const jsonBody = (init: RequestInit) => JSON.parse(String(init.body)) as Record<string, unknown>;
const run = <S extends AiStep>(p: typeof geminiProvider, step: S, input: unknown, model: string) =>
  p.call({ step, input, model, systemPrompt: "sys", signal: new AbortController().signal } as ProviderCall<S>);

const audio = { audioBase64: "AAAA", mimeType: "audio/webm", durationSec: 3, languageHint: "ru" as const };
const textOk = { candidates: [{ content: { parts: [{ text: '{"text_ko":"가","title_ko":"나","quote_ko":"다"}' }] } }] };
const wav = pcmToWav(Buffer.alloc(24_000 * 2)); // 1 с тишины

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("А1д: Gemini — store:false в каждом запросе", () => {
  it("NO_STORE — именно store:false", () => {
    expect(NO_STORE).toEqual({ store: false });
  });

  it.each([
    ["текстовый шаг (generateContent)", "translate", { text_ru: "т", title: "т", quote: "т" }, "gemini-2.5-flash-lite", textOk],
    ["Gemini 3.x с thinkingConfig", "edit", { text: "т" }, "gemini-3.5-flash-lite", textOk],
    ["расшифровка (generateContent, аудио)", "transcribe", audio, "gemini-2.5-flash", { candidates: [{ content: { parts: [{ text: '{"text":"т"}' }] } }] }],
    ["модель расшифровки gemini-3.5-transcribe", "transcribe", audio, "gemini-3.5-transcribe", { candidates: [{ content: { parts: [{ text: "т" }] } }] }],
    ["вторая расшифровка для книги", "transcribe_book", audio, "gemini-2.5-flash", { candidates: [{ content: { parts: [{ text: '{"text":"т"}' }] } }] }],
  ] as const)("%s", async (_name, step, input, model, reply) => {
    vi.stubEnv("GEMINI_API_KEY", "test");
    const fn = stub({ body: reply });
    await run(geminiProvider, step, input, model);
    expect(calls(fn)).toHaveLength(1);
    const [url, init] = calls(fn)[0]!;
    expect(url).toContain(":generateContent");
    expect(jsonBody(init).store).toBe(false);
  });

  it("озвучка 3.8+ — Interactions API (по умолчанию store=true у Google) → store:false", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test");
    const fn = stub({ body: { steps: [{ type: "model_output", content: [{ type: "audio", data: wav.toString("base64"), mime_type: "audio/wav" }] }] } });
    await run(geminiProvider, "tts", { text: "Где вы родились?", voice: "Sulafat", style: "", lang: "ru" }, "gemini-3.8-flash-tts");
    const [url, init] = calls(fn)[0]!;
    expect(url).toBe("https://generativelanguage.googleapis.com/v1beta/interactions");
    const body = jsonBody(init);
    expect(body.store).toBe(false);
    expect(body.model).toBe("gemini-3.8-flash-tts"); // поле верхнего уровня рядом с model / input, тело прежнее
  });

  it("озвучка 2.5 / 3.1 — generateContent → store:false", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test");
    const pcm = Buffer.alloc(24_000 * 2).toString("base64");
    const fn = stub({ body: { candidates: [{ content: { parts: [{ inlineData: { mimeType: "audio/L16;codec=pcm;rate=24000", data: pcm } }] } }] } });
    await run(geminiProvider, "tts", { text: "Где вы родились?", voice: "Sulafat", style: "", lang: "ru" }, "gemini-3.1-flash-tts-preview");
    expect(jsonBody(calls(fn)[0]![1]).store).toBe(false);
  });

  it("повторы роутера тоже без хранения: 503 → повтор, thinking 400 → повтор без thinkingConfig", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test");
    vi.spyOn(globalThis, "setTimeout").mockImplementation(((cb: () => void) => (cb(), 0)) as unknown as typeof setTimeout);
    const fn = stub({ status: 503, body: { error: { message: "high demand" } } }, { status: 400, body: { error: { message: "thinking_level is not supported" } } }, { body: textOk });
    await run(geminiProvider, "translate", { text_ru: "т", title: "т", quote: "т" }, "gemini-3.5-flash-lite");
    expect(calls(fn)).toHaveLength(3);
    for (const [, init] of calls(fn)) expect(jsonBody(init).store).toBe(false);
  });

  it("модель не приняла поле store (HTTP 400 про store) — один повтор без него, запрос семьи не теряется", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const fn = stub({ status: 400, body: { error: { message: 'Invalid JSON payload received. Unknown name "store": Cannot find field.' } } }, { body: { ok: 1 } });
    const res = await postGemini("https://x/m:generateContent", "k", { contents: [] }, new AbortController().signal);
    expect(res).toEqual({ ok: 1 });
    const bodies = calls(fn).map(([, i]) => jsonBody(i));
    expect(bodies[0]).toEqual({ contents: [], store: false });
    expect(bodies[1]).toEqual({ contents: [] });
    expect(String((console.warn as unknown as ReturnType<typeof vi.fn>).mock.calls[0]?.[0])).toContain("store_unsupported");
  });

  it("другая ошибка 400 — без повтора (store не снимаем зря)", async () => {
    const fn = stub({ status: 400, body: { error: { message: "bad request" } } });
    await expect(postGemini("https://x/m:generateContent", "k", { contents: [] }, new AbortController().signal)).rejects.toMatchObject({ kind: "error" });
    expect(calls(fn)).toHaveLength(1);
  });
});

describe("А1д: OpenAI — store:false там, где параметр есть", () => {
  it("chat/completions (текстовые шаги) → store:false", async () => {
    vi.stubEnv("OPENAI_API_KEY", "test");
    const fn = stub({ body: { choices: [{ message: { content: '{"text_ko":"가"}' } }] } });
    await run(openaiProvider, "translate", { text_ru: "т", title: "т", quote: "т" }, "gpt-5.4-mini");
    const [url, init] = calls(fn)[0]!;
    expect(url).toBe("https://api.openai.com/v1/chat/completions");
    expect(jsonBody(init).store).toBe(false);
  });

  // У /audio/transcriptions, /audio/speech и /images/generations параметра store нет (лишнее поле — 400):
  // хранение там регулирует только ZDR-заявка проекта (docs/adr/0001 §5). Проверяем, что не шлём его по ошибке.
  it("расшифровка и метки слов (multipart) — без поля store", async () => {
    vi.stubEnv("OPENAI_API_KEY", "test");
    const fn = stub({ body: { text: "т", words: [] } });
    await run(openaiProvider, "transcribe", audio, "gpt-4o-transcribe");
    await run(openaiProvider, "align", audio, "whisper-1");
    for (const [, init] of calls(fn)) expect((init.body as FormData).has("store")).toBe(false);
  });

  it("картинки и озвучка — без поля store", async () => {
    vi.stubEnv("OPENAI_API_KEY", "test");
    let fn = stub({ body: { data: [{ b64_json: "aGk=" }] } });
    await run(openaiProvider, "illustrate", { prompt: "дом", style: "акварель" }, "gpt-image-2");
    expect(jsonBody(calls(fn)[0]![1])).not.toHaveProperty("store");
    fn = stub({ raw: true, body: new Uint8Array(wav) });
    await run(openaiProvider, "tts", { text: "Где?", voice: "marin", style: "", lang: "ru" }, "gpt-4o-mini-tts");
    expect(jsonBody(calls(fn)[0]![1])).not.toHaveProperty("store");
  });
});
