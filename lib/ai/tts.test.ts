import { afterEach, describe, expect, it, vi } from "vitest";
import { geminiProvider, generateContentTtsBody, interactionsAudio, interactionsTtsBody, toWav, usesInteractionsTts } from "./providers/gemini";
import { openaiProvider } from "./providers/openai";
import { pcmToWav, pcmRate, silentWav, wavDurationSec } from "./providers/wav";
import { inputSchemas, NO_ROUTER_CACHE_STEPS } from "./types";

describe("#572 WAV", () => {
  it("PCM 24 кГц → RIFF; длительность по заголовку", () => {
    const pcm = Buffer.alloc(24_000 * 2); // 1 с
    const wav = pcmToWav(pcm);
    expect(wav.toString("latin1", 0, 4)).toBe("RIFF");
    expect(wavDurationSec(wav)).toBeCloseTo(1, 3);
    expect(wavDurationSec(silentWav(0.4))).toBeCloseTo(0.4, 2);
    expect(wavDurationSec(Buffer.from("not a wav file at all, just some bytes here....."))).toBeNull();
    expect(pcmRate("audio/L16;codec=pcm;rate=16000")).toBe(16_000);
    expect(pcmRate(undefined)).toBe(24_000);
  });

  it("toWav: сырой L16 заворачивается, готовый WAV — как есть", () => {
    const pcm = Buffer.alloc(4800);
    const wrapped = toWav(pcm.toString("base64"), "audio/L16;codec=pcm;rate=24000");
    expect(wrapped.toString("latin1", 0, 4)).toBe("RIFF");
    const wav = silentWav(0.3);
    expect(toWav(wav.toString("base64"), "audio/wav").equals(wav)).toBe(true);
  });
});

describe("#572 Gemini TTS: формат запроса и ответа", () => {
  it("3.8+ — Interactions API, 3.1 / 2.5 — generateContent", () => {
    expect(usesInteractionsTts("gemini-3.8-flash-tts")).toBe(true);
    expect(usesInteractionsTts("gemini-3.8-flash-lite-tts")).toBe(true);
    expect(usesInteractionsTts("gemini-4.0-flash-tts")).toBe(true);
    expect(usesInteractionsTts("gemini-3.1-flash-tts-preview")).toBe(false);
    expect(usesInteractionsTts("gemini-2.5-flash-preview-tts")).toBe(false);
  });

  it("Interactions: текст — дословно, стиль — speech_metadata, голос — speech_config, ответ WAV 24 кГц", () => {
    const b = interactionsTtsBody("gemini-3.8-flash-tts", { text: "Где вы родились?", voice: "Sulafat", style: "тепло" });
    expect(b.input[0]!.content[0]).toEqual({ type: "text", text: "Где вы родились?", annotations: [{ type: "speech_metadata", style: "тепло" }] });
    expect(b.generation_config).toEqual({ speech_config: [{ voice: "Sulafat" }] });
    expect(b.response_format).toEqual({ type: "audio", mime_type: "audio/wav", sample_rate: 24_000 });
    expect(interactionsTtsBody("m", { text: "т", voice: "v", style: " " }).input[0]!.content[0]).not.toHaveProperty("annotations");
  });

  it("generateContent: AUDIO + prebuiltVoiceConfig", () => {
    const b = generateContentTtsBody({ text: "Где вы родились?", voice: "Sulafat", style: "тепло" });
    expect(b.generationConfig).toEqual({ responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: "Sulafat" } } } });
    expect(b.contents[0]!.parts[0]!.text).toMatch(/тепло[\s\S]*Где вы родились\?$/);
  });

  it("аудио из ответа Interactions: последний audio шага model_output (или output_audio)", () => {
    expect(
      interactionsAudio({
        steps: [
          { type: "user_input", content: [{ type: "text" }] },
          { type: "model_output", content: [{ type: "audio", data: "AAA", mime_type: "audio/wav" }, { type: "audio", data: "BBB" }] },
        ],
      }),
    ).toEqual({ data: "BBB", mime: "audio/wav" });
    expect(interactionsAudio({ output_audio: { data: "CCC" } })).toEqual({ data: "CCC", mime: "audio/wav" });
    expect(interactionsAudio({ steps: [] })).toBeNull();
  });
});

describe("#572 провайдеры и роутер", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("#593: OpenAI tts — кандидат голоса (снимается 06.01.2027), pronounce — берёт; tts не кэшируется в ai_cache", () => {
    expect(openaiProvider.supports("tts")).toBe(true);
    expect(openaiProvider.supports("pronounce")).toBe(true);
    expect(geminiProvider.supports("tts")).toBe(true);
    expect(NO_ROUTER_CACHE_STEPS).toEqual(["tts"]);
  });

  it("вход tts: текст обязателен и ограничен; стиль по умолчанию пустой", () => {
    expect(inputSchemas.tts.parse({ text: " Где? ", voice: "Sulafat" })).toEqual({ text: "Где?", voice: "Sulafat", style: "", lang: "ru" });
    expect(() => inputSchemas.tts.parse({ text: " ", voice: "Sulafat" })).toThrow();
  });

  it("вызов Gemini 3.8: POST /interactions, WAV в ответе → base64 WAV, токены по длительности, если usage нет", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    const wav = pcmToWav(Buffer.alloc(24_000 * 2 * 2)); // 2 с
    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify({ steps: [{ type: "model_output", content: [{ type: "audio", data: wav.toString("base64"), mime_type: "audio/wav" }] }] }), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const res = await geminiProvider.call({
      step: "tts",
      input: { text: "Где вы родились?", voice: "Sulafat", style: "тепло", lang: "ru" },
      model: "gemini-3.8-flash-tts",
      systemPrompt: "",
      signal: new AbortController().signal,
    });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://generativelanguage.googleapis.com/v1beta/interactions");
    expect((init.headers as Record<string, string>)["x-goog-api-key"]).toBe("test-key");
    const out = res.output as { audioBase64: string; mimeType: string; durationSec: number };
    expect(out.mimeType).toBe("audio/wav");
    expect(out.durationSec).toBeCloseTo(2, 1);
    expect(res.usage.outputTokens).toBe(50); // 25 токенов в секунду
  });

  it("вызов Gemini 3.1: generateContent, сырой L16 → WAV, usage из ответа", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    const pcm = Buffer.alloc(24_000 * 2); // 1 с
    const fetchMock = vi.fn(async () =>
      new Response(
        JSON.stringify({
          candidates: [{ content: { parts: [{ inlineData: { mimeType: "audio/L16;codec=pcm;rate=24000", data: pcm.toString("base64") } }] } }],
          usageMetadata: { promptTokenCount: 12, candidatesTokenCount: 25 },
        }),
        { status: 200, headers: { "content-type": "application/json" } },
      ),
    );
    vi.stubGlobal("fetch", fetchMock);
    const res = await geminiProvider.call({
      step: "tts",
      input: { text: "Где вы родились?", voice: "Sulafat", style: "", lang: "ru" },
      model: "gemini-3.1-flash-tts-preview",
      systemPrompt: "",
      signal: new AbortController().signal,
    });
    expect((fetchMock.mock.calls[0] as unknown as [string])[0]).toMatch(/gemini-3\.1-flash-tts-preview:generateContent$/);
    const wav = Buffer.from((res.output as { audioBase64: string }).audioBase64, "base64");
    expect(wav.toString("latin1", 0, 4)).toBe("RIFF");
    expect(res.usage).toMatchObject({ inputTokens: 12, outputTokens: 25 });
  });

  it("#593 вызов OpenAI gpt-4o-mini-tts: POST /audio/speech, голос и instructions, WAV в ответе", async () => {
    vi.stubEnv("OPENAI_API_KEY", "sk-test");
    const wav = pcmToWav(Buffer.alloc(24_000 * 2 * 3)); // 3 с
    const fetchMock = vi.fn(async () => new Response(new Uint8Array(wav), { status: 200, headers: { "content-type": "audio/wav" } }));
    vi.stubGlobal("fetch", fetchMock);
    const res = await openaiProvider.call({
      step: "tts",
      input: { text: "Где вы родились?", voice: "marin", style: "тепло, неспешно", lang: "ru" },
      model: "gpt-4o-mini-tts",
      systemPrompt: "",
      signal: new AbortController().signal,
    });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.openai.com/v1/audio/speech");
    expect(JSON.parse(String(init.body))).toEqual({ model: "gpt-4o-mini-tts", input: "Где вы родились?", voice: "marin", instructions: "тепло, неспешно", response_format: "wav" });
    expect((res.output as { durationSec: number }).durationSec).toBeCloseTo(3, 1);
    expect(res.usage.outputTokens).toBe(63); // ≈ 20,8 токена в секунду
  });
});
