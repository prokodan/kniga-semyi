// #632: проба Vertex AI — вход сервисным аккаунтом, адрес и тело запроса, разбор ответа (сеть — заглушка).
import { createVerify, generateKeyPairSync } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));

import { silentWav } from "@/lib/ai/providers/wav";
import { jwtAssertion, parseVertexCreds, vertexToken, vertexTts, vertexTtsBody, vertexUrl } from "./vertex";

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
