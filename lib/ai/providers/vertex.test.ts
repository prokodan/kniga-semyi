// #632: Vertex AI — вход сервисным аккаунтом, адрес и тело запроса, разбор ответа, провайдер роутера (сеть — заглушка).
import { createVerify, generateKeyPairSync } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";

import { silentWav } from "./wav";
import { DEFAULT_PROVIDERS, DEFAULT_ROUTES } from "../config";
import { createRouter } from "../router";
import { MemoryStore } from "../store";
import { ProviderError, type AiProvider } from "../types";
import { jwtAssertion, parseVertexCreds, schemaFor, vertexLanguageCode, vertexProvider, vertexToken, vertexTts, vertexTtsBody, vertexUrl } from "./vertex";

const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const PEM = privateKey.export({ type: "pkcs8", format: "pem" }).toString();
const KEY = { type: "service_account", project_id: "story-book", client_email: "kniga-tts@story-book.iam.gserviceaccount.com", private_key: PEM };

describe("#632 Vertex: ключ сервисного аккаунта из переменной окружения", () => {
  it("JSON как есть, в base64 и с «\\n» текстом вместо переводов строк", () => {
    expect(parseVertexCreds(JSON.stringify(KEY))?.client_email).toBe(KEY.client_email);
    expect(parseVertexCreds(Buffer.from(JSON.stringify(KEY)).toString("base64"))?.private_key).toBe(PEM);
    const escaped = JSON.stringify({ ...KEY, private_key: PEM.replace(/\n/g, "\\n") });
    expect(parseVertexCreds(escaped)?.private_key).toBe(PEM);
  });

  it("пусто, мусор или JSON без ключа — null", () => {
    for (const raw of [undefined, "", "  ", "не ключ", "{}", JSON.stringify({ client_email: "a@b" })]) expect(parseVertexCreds(raw)).toBeNull();
  });

  it("заявка подписана ключом аккаунта: кто, на что и на час", () => {
    const jwt = jwtAssertion(KEY, 1_800_000_000);
    const [head, claim, sig] = jwt.split(".") as [string, string, string];
    expect(JSON.parse(Buffer.from(head, "base64url").toString())).toEqual({ alg: "RS256", typ: "JWT" });
    expect(JSON.parse(Buffer.from(claim, "base64url").toString())).toEqual({
      iss: KEY.client_email,
      scope: "https://www.googleapis.com/auth/cloud-platform",
      aud: "https://oauth2.googleapis.com/token",
      iat: 1_800_000_000,
      exp: 1_800_003_600,
    });
    expect(createVerify("RSA-SHA256").update(`${head}.${claim}`).verify(publicKey, Buffer.from(sig, "base64url"))).toBe(true);
  });

  it("токен берём один раз и держим до истечения; отказ — понятной ошибкой без ключа", async () => {
    let calls = 0;
    const ok = (async () => (calls++, new Response(JSON.stringify({ access_token: "tok-1", expires_in: 3600 })))) as unknown as typeof fetch;
    const who = { ...KEY, client_email: "cache@story-book.iam.gserviceaccount.com" };
    expect(await vertexToken(who, ok, 1_000_000)).toBe("tok-1");
    expect(await vertexToken(who, ok, 1_000_000 + 3_000_000)).toBe("tok-1");
    expect(calls).toBe(1);
    expect(await vertexToken(who, ok, 1_000_000 + 3_600_000)).toBe("tok-1"); // истёк — берём заново
    expect(calls).toBe(2);

    const bad = (async () => new Response(JSON.stringify({ error: "invalid_grant", error_description: "Invalid JWT Signature." }), { status: 400 })) as unknown as typeof fetch;
    const err = await vertexToken({ ...KEY, client_email: "bad@story-book.iam.gserviceaccount.com" }, bad).catch((e: Error) => e.message);
    expect(err).toContain("invalid_grant");
    expect(err).not.toContain("PRIVATE KEY");
  });
});

describe("#632 Vertex: запрос синтеза", () => {
  it("адрес: общий — без префикса региона, региональный — с префиксом", () => {
    expect(vertexUrl("story-book", "global", "gemini-3.8-flash-tts")).toBe(
      "https://aiplatform.googleapis.com/v1/projects/story-book/locations/global/publishers/google/models/gemini-3.8-flash-tts:generateContent",
    );
    expect(vertexUrl("story-book", "us-central1", "gemini-3.8-flash-tts")).toContain("https://us-central1-aiplatform.googleapis.com/v1/projects/story-book/locations/us-central1/");
  });

  it("три вида тела: стиль в speech_metadata или словами, голос — voice или prebuiltVoiceConfig", () => {
    const input = { text: "Где вы родились?", voice: "Gacrux", style: "тепло и неспешно" };
    const v38 = vertexTtsBody("v38", input) as { contents: { parts: { text: string; speech_metadata?: { style: string } }[] }[]; generationConfig: { speechConfig: { voiceConfig: unknown } } };
    expect(v38.contents[0]!.parts[0]).toEqual({ text: "Где вы родились?", speech_metadata: { style: "тепло и неспешно" } });
    expect(v38.generationConfig.speechConfig.voiceConfig).toEqual({ voice: "Gacrux" });
    const named = vertexTtsBody("v38-named", input) as typeof v38;
    expect(named.contents[0]!.parts[0]!.text).toBe("Где вы родились?");
    expect(named.generationConfig.speechConfig.voiceConfig).toEqual({ prebuiltVoiceConfig: { voiceName: "Gacrux" } });
    const legacy = vertexTtsBody("legacy", input) as typeof v38;
    expect(legacy.contents[0]!.parts[0]!.text).toContain("тепло и неспешно");
    expect(legacy.contents[0]!.parts[0]!.speech_metadata).toBeUndefined();
    // без стиля — текст дословно, лишних полей нет
    expect((vertexTtsBody("v38", { text: "Да.", voice: "Gacrux" }) as typeof v38).contents[0]!.parts[0]).toEqual({ text: "Да." });
  });

  const call = { project: "story-book", token: "tok", model: "gemini-3.8-flash-tts", location: "global", schema: "v38" as const, text: "Где вы родились?", voice: "Gacrux" };

  it("ответ с аудио — замер: секунды, размер; токен уходит заголовком", async () => {
    const wav = silentWav(1.5);
    let auth: string | null = null;
    const f = (async (_u: string, init?: RequestInit) => {
      auth = new Headers(init?.headers).get("authorization");
      return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ inlineData: { data: wav.toString("base64"), mimeType: "audio/wav" } }] } }] }));
    }) as unknown as typeof fetch;
    const r = await vertexTts(call, f);
    expect(r).toMatchObject({ ok: true, status: 200, model: "gemini-3.8-flash-tts", location: "global", schema: "v38", error: null, bytes: wav.length });
    expect(r.seconds).toBeCloseTo(1.5, 1);
    expect(auth).toBe("Bearer tok");
  });

  it("лимит, неизвестная модель, пустой ответ, обрыв сети — не бросает, отдаёт причину", async () => {
    const reply = (status: number, body: unknown) => (async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;
    expect(await vertexTts(call, reply(429, { error: { code: 429, status: "RESOURCE_EXHAUSTED", message: "Quota exceeded" } }))).toMatchObject({ ok: false, status: 429, error: "RESOURCE_EXHAUSTED Quota exceeded" });
    expect(await vertexTts(call, reply(404, { error: { status: "NOT_FOUND", message: "Publisher Model was not found" } }))).toMatchObject({ ok: false, status: 404 });
    expect(await vertexTts(call, reply(200, { candidates: [{ content: { parts: [{}] } }] }))).toMatchObject({ ok: false, status: 200, error: "в ответе нет аудио" });
    const down = (async () => {
      throw new Error("fetch failed");
    }) as unknown as typeof fetch;
    expect(await vertexTts(call, down)).toMatchObject({ ok: false, status: 0, error: "fetch failed", wav: null });
  });
});

describe("#632 провайдер vertex роутера ИИ", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  const audio = (wav: Buffer, usage?: object) => JSON.stringify({ candidates: [{ content: { parts: [{ inlineData: { data: wav.toString("base64"), mimeType: "audio/wav" } }] } }], ...(usage ? { usageMetadata: usage } : {}) });
  const tts = { text: "Где вы родились?", voice: "Gacrux", style: "тепло", lang: "ru" as const };
  const req = (model = "gemini-3.8-flash-tts", signal = new AbortController().signal) => ({ step: "tts" as const, input: tts, model, systemPrompt: "", signal });
  /** Окружение с ключом; у каждого теста свой аккаунт — токен в памяти процесса не делится между тестами. */
  function configure(who: string) {
    vi.stubEnv("GOOGLE_VERTEX_CREDENTIALS", JSON.stringify({ ...KEY, client_email: `${who}@story-book.iam.gserviceaccount.com` }));
    vi.stubEnv("GOOGLE_VERTEX_PROJECT", "story-book");
  }
  /** Сеть: вход отдаёт токен, generateContent — ответы по очереди (последний повторяется). */
  function net(...replies: { status?: number; body: string }[]) {
    const calls: { url: string; auth: string | null; body: unknown }[] = [];
    let i = 0;
    vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
      if (String(url).includes("oauth2.googleapis.com")) return new Response(JSON.stringify({ access_token: "tok", expires_in: 3600 }));
      calls.push({ url: String(url), auth: new Headers(init?.headers).get("authorization"), body: JSON.parse(String(init?.body)) });
      const r = replies[Math.min(i++, replies.length - 1)]!;
      return new Response(r.body, { status: r.status ?? 200 });
    });
    return calls;
  }

  it("настроен — только когда есть и ключ, и проект; умеет один шаг — tts", () => {
    vi.stubEnv("GOOGLE_VERTEX_CREDENTIALS", "");
    vi.stubEnv("GOOGLE_VERTEX_PROJECT", "");
    expect(vertexProvider.isConfigured()).toBe(false);
    vi.stubEnv("GOOGLE_VERTEX_CREDENTIALS", "не ключ");
    vi.stubEnv("GOOGLE_VERTEX_PROJECT", "story-book");
    expect(vertexProvider.isConfigured()).toBe(false);
    configure("cfg");
    expect(vertexProvider.isConfigured()).toBe(true);
    // проект не задан отдельно — берём из ключа
    vi.stubEnv("GOOGLE_VERTEX_PROJECT", "");
    expect(vertexProvider.isConfigured()).toBe(true);
    expect(vertexProvider.supports("tts")).toBe(true);
    for (const step of ["edit", "transcribe", "pronounce", "illustrate"] as const) expect(vertexProvider.supports(step)).toBe(false);
    expect(schemaFor("gemini-3.8-flash-tts")).toBe("v38");
    expect(schemaFor("gemini-3.1-flash-tts-preview")).toBe("legacy");
  });

  it("вызов: общий регион, тело v38, токен заголовком; WAV и расход — из ответа", async () => {
    configure("call");
    const wav = silentWav(2);
    const calls = net({ body: audio(wav, { promptTokenCount: 12, candidatesTokenCount: 50 }) });
    const res = await vertexProvider.call(req());
    expect(calls).toHaveLength(1);
    expect(calls[0]!.url).toBe("https://aiplatform.googleapis.com/v1/projects/story-book/locations/global/publishers/google/models/gemini-3.8-flash-tts:generateContent");
    expect(calls[0]!.auth).toBe("Bearer tok");
    expect(calls[0]!.body).toEqual(vertexTtsBody("v38", tts));
    const out = res.output as { audioBase64: string; mimeType: string; durationSec: number };
    expect(Buffer.from(out.audioBase64, "base64").equals(wav)).toBe(true);
    expect(out).toMatchObject({ mimeType: "audio/wav", durationSec: 2 });
    expect(res.usage).toEqual({ inputTokens: 12, outputTokens: 50 });
  });

  it("Г3 (#1631): lang не ru — speechConfig.languageCode (en-US, kk-KZ, uk-UA, ko-KR, tr-TR); ru — тело байт в байт прежнее", async () => {
    configure("lang");
    const calls = net({ body: audio(silentWav(1)) });
    const codes = { en: "en-US", kk: "kk-KZ", uk: "uk-UA", ko: "ko-KR", tr: "tr-TR" } as const;
    for (const [lang, code] of Object.entries(codes)) {
      await vertexProvider.call({ ...req(), input: { ...tts, lang: lang as keyof typeof codes } });
      const body = calls.at(-1)!.body as { generationConfig: { speechConfig: Record<string, unknown> } };
      expect(body.generationConfig.speechConfig).toEqual({ voiceConfig: { voice: "Gacrux" }, languageCode: code });
    }
    await vertexProvider.call(req()); // lang ru
    // прежнее тело (до Г3), записанное вручную: без languageCode, тот же порядок полей
    const before = { contents: [{ role: "user", parts: [{ text: tts.text, speech_metadata: { style: "тепло" } }] }], generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { voice: "Gacrux" } } } };
    expect(JSON.stringify(calls.at(-1)!.body)).toBe(JSON.stringify(before));
    expect(vertexLanguageCode("ru")).toBeUndefined();
    expect(vertexLanguageCode(undefined)).toBeUndefined();
    expect(vertexLanguageCode("xx")).toBeUndefined();
  });

  it("регион из GOOGLE_VERTEX_LOCATION; usage нет — оценка: 25 токенов на секунду звука", async () => {
    configure("region");
    vi.stubEnv("GOOGLE_VERTEX_LOCATION", "europe-west4");
    const calls = net({ body: audio(silentWav(2)) });
    const res = await vertexProvider.call(req());
    expect(calls[0]!.url).toContain("https://europe-west4-aiplatform.googleapis.com/v1/projects/story-book/locations/europe-west4/");
    expect(res.usage).toEqual({ inputTokens: Math.ceil((tts.style.length + tts.text.length) / 4), outputTokens: 50 });
  });

  it("429 — «лимит» (роутер остудит и пойдёт дальше); 403 — ошибка с ответом Google; пустой ответ — bad_output", async () => {
    configure("errors");
    net({ status: 429, body: JSON.stringify({ error: { status: "RESOURCE_EXHAUSTED", message: "Quota exceeded" } }) });
    await expect(vertexProvider.call(req())).rejects.toMatchObject({ kind: "rate_limited", provider: "vertex" });
    net({ status: 403, body: JSON.stringify({ error: { status: "PERMISSION_DENIED", message: "Permission 'aiplatform.endpoints.predict' denied" } }) });
    const denied = await vertexProvider.call(req()).catch((e: ProviderError) => e);
    expect(denied).toMatchObject({ kind: "error", provider: "vertex" });
    expect((denied as ProviderError).message).toContain("HTTP 403: PERMISSION_DENIED");
    net({ body: JSON.stringify({ candidates: [{ content: { parts: [{}] } }] }) });
    await expect(vertexProvider.call(req())).rejects.toMatchObject({ kind: "bad_output" });
    net({ body: audio(silentWav(0.05)) });
    await expect(vertexProvider.call(req())).rejects.toMatchObject({ kind: "bad_output" });
  });

  it("503 — один повтор той же модели; второй 503 — ошибка", async () => {
    configure("retry");
    const once = net({ status: 503, body: "{}" }, { body: audio(silentWav(1)) });
    await expect(vertexProvider.call(req())).resolves.toMatchObject({ output: { mimeType: "audio/wav" } });
    expect(once).toHaveLength(2);
    const twice = net({ status: 503, body: "{}" });
    await expect(vertexProvider.call(req())).rejects.toMatchObject({ kind: "error" });
    expect(twice).toHaveLength(2);
  });

  it("вход не удался — ошибка без ключа в тексте; ключа нет — unsupported", async () => {
    configure("login");
    vi.stubGlobal("fetch", async () => new Response(JSON.stringify({ error: "invalid_grant", error_description: "account not found" }), { status: 400 }));
    const err = await vertexProvider.call(req()).catch((e: ProviderError) => e);
    expect(err).toMatchObject({ kind: "error", provider: "vertex" });
    expect((err as ProviderError).message).toContain("invalid_grant");
    expect((err as ProviderError).message).not.toContain("PRIVATE KEY");
    vi.stubEnv("GOOGLE_VERTEX_CREDENTIALS", "");
    vi.stubEnv("GOOGLE_VERTEX_PROJECT", "");
    await expect(vertexProvider.call(req())).rejects.toMatchObject({ kind: "unsupported" });
  });

  // ---- маршрут tts ----

  const ok = { audioBase64: silentWav(1).toString("base64"), mimeType: "audio/wav", durationSec: 1 };
  function fake(name: "vertex" | "gemini" | "openai", o: { configured?: boolean; fail?: ProviderError } = {}): AiProvider {
    return {
      name,
      isConfigured: () => o.configured ?? true,
      supports: (s) => s === "tts",
      call: vi.fn(async () => {
        if (o.fail) throw o.fail;
        return { output: ok, usage: { inputTokens: 10, outputTokens: 25 } };
      }),
    };
  }
  function routed(vertex: AiProvider, gemini = fake("gemini")) {
    const store = new MemoryStore();
    const openai = fake("openai");
    const router = createRouter({ store, providers: { vertex, gemini, openai }, mode: () => "auto", loadPrompt: async () => ({ text: "", version: "v1" }) });
    return { store, router, gemini, openai };
  }
  /** Как lib/voice/synth.ts → onlyModel: все модели маршрута, кроме выбранной */
  const only = (model: string) => DEFAULT_ROUTES.tts.providers.map((e) => e.model).filter((m) => m !== model);

  it("маршрут tts: первой — та же модель через vertex, следом она же через ключ Gemini API; vertex платный, со своим бюджетом", () => {
    expect(DEFAULT_ROUTES.tts.providers.slice(0, 2)).toEqual([
      { provider: "vertex", model: "gemini-3.8-flash-tts" },
      { provider: "gemini", model: "gemini-3.8-flash-tts" },
    ]);
    expect(DEFAULT_PROVIDERS.vertex).toMatchObject({ enabled: true, paid: true, daily_budget_usd: 2, monthly_budget_usd: 10 });
  });

  it("vertex настроен — синтез идёт через него, расход считается на vertex", async () => {
    const vertex = fake("vertex");
    const { router, store, gemini } = routed(vertex);
    const res = await router.runWithMeta("tts", tts, { avoidModels: only("gemini-3.8-flash-tts") });
    expect([res.provider, res.model]).toEqual(["vertex", "gemini-3.8-flash-tts"]);
    expect(gemini.call).not.toHaveBeenCalled();
    expect(store.usage.at(-1)).toMatchObject({ provider: "vertex", model: "gemini-3.8-flash-tts", status: "ok" });
    expect(store.usage.at(-1)!.cost_usd).toBeGreaterThan(0);
  });

  it("vertex без ключа — как до #632: тот же голос через ключ Gemini API", async () => {
    const vertex = fake("vertex", { configured: false });
    const { router } = routed(vertex);
    const res = await router.runWithMeta("tts", tts, { avoidModels: only("gemini-3.8-flash-tts") });
    expect([res.provider, res.model]).toEqual(["gemini", "gemini-3.8-flash-tts"]);
    expect(vertex.call).not.toHaveBeenCalled();
    expect(res.attempts).toEqual(expect.arrayContaining([{ provider: "vertex", model: "gemini-3.8-flash-tts", reason: "нет ключа" }]));
  });

  it("vertex упал — та же модель через gemini, а не другая модель маршрута (голос не меняется)", async () => {
    const vertex = fake("vertex", { fail: new ProviderError("HTTP 500", "error", "vertex") });
    const { router, openai } = routed(vertex);
    const res = await router.runWithMeta("tts", tts, { avoidModels: only("gemini-3.8-flash-tts") });
    expect([res.provider, res.model]).toEqual(["gemini", "gemini-3.8-flash-tts"]);
    expect(openai.call).not.toHaveBeenCalled();
  });

  it("vertex выключен в админке или исчерпал бюджет дня — тоже gemini; оба не могут — «ИИ недоступен» с причиной лимита", async () => {
    const off = routed(fake("vertex"));
    off.store.providers.vertex = { ...DEFAULT_PROVIDERS.vertex, enabled: false };
    expect((await off.router.runWithMeta("tts", tts, { avoidModels: only("gemini-3.8-flash-tts") })).provider).toBe("gemini");

    const spent = routed(fake("vertex"));
    spent.store.providers.vertex = { ...DEFAULT_PROVIDERS.vertex, daily_budget_usd: 0 };
    expect((await spent.router.runWithMeta("tts", tts, { avoidModels: only("gemini-3.8-flash-tts") })).provider).toBe("gemini");

    const limited = fake("gemini", { fail: new ProviderError("429 rate limited", "rate_limited", "gemini") });
    const both = routed(fake("vertex", { fail: new ProviderError("HTTP 429: RESOURCE_EXHAUSTED", "rate_limited", "vertex") }), limited);
    const err = await both.router.runWithMeta("tts", tts, { avoidModels: only("gemini-3.8-flash-tts") }).catch((e: Error) => e.message);
    expect(err).toMatch(/vertex\/gemini-3\.8-flash-tts: rate_limited/);
    expect(err).toMatch(/gemini\/gemini-3\.8-flash-tts: rate_limited/);
  });

  it("выбран другой голос (Flash-Lite) — vertex не зовём: его модели в маршруте нет", async () => {
    const vertex = fake("vertex");
    const { router } = routed(vertex);
    const res = await router.runWithMeta("tts", tts, { avoidModels: only("gemini-3.8-flash-lite-tts") });
    expect([res.provider, res.model]).toEqual(["gemini", "gemini-3.8-flash-lite-tts"]);
    expect(vertex.call).not.toHaveBeenCalled();
  });

  it("AI_MODE=mock — заглушка, vertex не трогаем (тесты и CI без ключей)", async () => {
    const vertex = fake("vertex");
    const router = createRouter({ store: new MemoryStore(), providers: { vertex }, mode: () => "mock", loadPrompt: async () => ({ text: "", version: "v1" }) });
    expect((await router.runWithMeta("tts", tts)).provider).toBe("mock");
    expect(vertex.call).not.toHaveBeenCalled();
  });
});
