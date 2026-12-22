// Google Vertex AI (проект Google Cloud, сервисный аккаунт) — провайдер `vertex` роутера ИИ. Только шаг tts (#632).
// Зачем: у ключа Gemini API (AI Studio, Tier 1) суточный лимит — 100 запросов к модели TTS, библиотека фраз в него не
// влезает; та же модель и тот же голос через Vertex идут по квотам проекта (проба 03.12: 130 вызовов подряд без отказа,
// p50 ≈ 2,4 с на фразу ≈ 6 с). Ключ: GOOGLE_VERTEX_CREDENTIALS (JSON ключа сервисного аккаунта, можно в base64),
// проект: GOOGLE_VERTEX_PROJECT, регион: GOOGLE_VERTEX_LOCATION (по умолчанию global). Нет ключа — роутер пропускает
// провайдера («нет ключа») и идёт к следующей записи маршрута (gemini — та же модель, тот же голос).
// Без зависимостей: вход — подписанная заявка (JWT RS256) → токен доступа; вызов — generateContent.
// Секреты не печатаются: в ошибки попадают только ответы Google.
import { createSign } from "node:crypto";
import { env } from "@/lib/env";
import { ProviderError, type AiProvider, type AiStep, type ProviderCall, type TtsLang } from "../types";
import { generateContentTtsBody, toWav, TTS_TOKENS_PER_SEC, usesInteractionsTts } from "./gemini";
import { wavDurationSec } from "./wav";

export interface VertexCreds {
  client_email: string;
  private_key: string;
  project_id?: string;
  token_uri?: string;
}

/** GOOGLE_VERTEX_CREDENTIALS: JSON ключа сервисного аккаунта — как есть или в base64. Не разобрали — null. */
export function parseVertexCreds(raw: string | undefined | null): VertexCreds | null {
  const text = raw?.trim();
  if (!text) return null;
  for (const candidate of [text, Buffer.from(text, "base64").toString("utf8")]) {
    try {
      const j = JSON.parse(candidate) as Partial<VertexCreds>;
      if (typeof j.client_email === "string" && typeof j.private_key === "string" && j.private_key.includes("PRIVATE KEY")) {
        // в переменных окружения переводы строк ключа часто приходят как «\n» текстом
        return { ...j, client_email: j.client_email, private_key: j.private_key.replace(/\\n/g, "\n") };
      }
    } catch {
      // не JSON — пробуем следующий вид
    }
  }
  return null;
}

let parsed: { raw: string; creds: VertexCreds | null } | null = null;

/** Ключ, проект и регион из окружения (ключ разбираем один раз на значение переменной). */
export function vertexEnv(): { creds: VertexCreds | null; project: string | null; location: string } {
  const raw = env.vertexCredentials() ?? "";
  if (!parsed || parsed.raw !== raw) parsed = { raw, creds: parseVertexCreds(raw) };
  const creds = parsed.creds;
  const project = env.vertexProject() ?? creds?.project_id ?? null;
  return { creds, project, location: env.vertexLocation() };
}

const b64url = (b: Buffer | string) => Buffer.from(b).toString("base64url");
const TOKEN_URI = "https://oauth2.googleapis.com/token";

/** Подписанная заявка сервисного аккаунта (RS256) на токен доступа cloud-platform, на час. */
export function jwtAssertion(creds: VertexCreds, nowSec: number): string {
  const head = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = b64url(
    JSON.stringify({ iss: creds.client_email, scope: "https://www.googleapis.com/auth/cloud-platform", aud: creds.token_uri ?? TOKEN_URI, iat: nowSec, exp: nowSec + 3600 }),
  );
  const sig = createSign("RSA-SHA256").update(`${head}.${claim}`).sign(creds.private_key);
  return `${head}.${claim}.${b64url(sig)}`;
}

let cached: { email: string; token: string; until: number } | null = null;

/** Токен доступа сервисного аккаунта; держим до истечения (минус минута). */
export async function vertexToken(creds: VertexCreds, f: typeof fetch = fetch, now = Date.now(), signal?: AbortSignal): Promise<string> {
  if (cached && cached.email === creds.client_email && cached.until > now) return cached.token;
  const res = await f(creds.token_uri ?? TOKEN_URI, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: jwtAssertion(creds, Math.floor(now / 1000)) }),
    signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(10_000)]) : AbortSignal.timeout(10_000),
  });
  const j = (await res.json().catch(() => ({}))) as { access_token?: string; expires_in?: number; error?: string; error_description?: string };
  if (!res.ok || !j.access_token) throw new Error(`вход сервисным аккаунтом: HTTP ${res.status} ${j.error ?? ""} ${j.error_description ?? ""}`.trim().slice(0, 300));
  cached = { email: creds.client_email, token: j.access_token, until: now + ((j.expires_in ?? 3600) - 60) * 1000 };
  return j.access_token;
}

/** Адрес generateContent: общий (global) — без префикса региона, региональный — <регион>-aiplatform.googleapis.com. */
export function vertexUrl(project: string, location: string, model: string): string {
  const host = location === "global" ? "aiplatform.googleapis.com" : `${location}-aiplatform.googleapis.com`;
  return `https://${host}/v1/projects/${encodeURIComponent(project)}/locations/${encodeURIComponent(location)}/publishers/google/models/${encodeURIComponent(model)}:generateContent`;
}

/**
 * Вид тела запроса. Проба 03.12: модели 3.8 на Vertex принимают v38 (130 из 130). Остальные виды — для пробы и старых моделей:
 *  v38        — стиль в speech_metadata, голос в voiceConfig.voice;
 *  v38-named  — стиль в speech_metadata, голос по-старому в prebuiltVoiceConfig.voiceName;
 *  legacy     — как для 2.5 / 3.1: стиль словами перед текстом, голос в prebuiltVoiceConfig.voiceName.
 */
export const VERTEX_SCHEMAS = ["v38", "v38-named", "legacy"] as const;
export type VertexSchema = (typeof VERTEX_SCHEMAS)[number];

/**
 * Г1: languageCode — BCP-47 язык фразы (en-US, kk-KZ…) в speechConfig.languageCode. Передаётся, только если задан: русский путь
 * и всё, что зовёт без него, шлёт прежнее тело байт в байт. Принимает ли его gemini-3.8-flash-tts на Vertex — проба
 * voice-vertex-probe mode=sample (заметки PR Г1); у legacy (2.5 / 3.1) — не передаём.
 */
export function vertexTtsBody(schema: VertexSchema, input: { text: string; voice: string; style?: string; languageCode?: string }) {
  if (schema === "legacy") return generateContentTtsBody(input);
  const style = input.style?.trim();
  const languageCode = input.languageCode?.trim();
  return {
    contents: [{ role: "user", parts: [{ text: input.text, ...(style ? { speech_metadata: { style } } : {}) }] }],
    generationConfig: {
      responseModalities: ["AUDIO"],
      speechConfig: {
        voiceConfig: schema === "v38" ? { voice: input.voice } : { prebuiltVoiceConfig: { voiceName: input.voice } },
        ...(languageCode ? { languageCode } : {}),
      },
    },
  };
}

interface VertexResponse {
  candidates?: { content?: { parts?: { inlineData?: { data?: string; mimeType?: string } }[] } }[];
  error?: { code?: number; status?: string; message?: string };
}

export interface VertexCall {
  model: string;
  location: string;
  schema: VertexSchema;
  ok: boolean;
  status: number;
  ms: number;
  /** Секунд звука и размер WAV — если ответ с аудио */
  seconds: number | null;
  bytes: number | null;
  /** Текст ошибки Google (обрезан) — если нет */
  error: string | null;
}

/** Один вызов синтеза через Vertex AI. Возвращает замер и, если получилось, WAV. Не бросает. */
export async function vertexTts(
  o: { project: string; token: string; model: string; location: string; schema: VertexSchema; text: string; voice: string; style?: string; languageCode?: string; timeoutMs?: number },
  f: typeof fetch = fetch,
): Promise<VertexCall & { wav: Buffer | null }> {
  const t0 = Date.now();
  const base = { model: o.model, location: o.location, schema: o.schema };
  try {
    const res = await f(vertexUrl(o.project, o.location, o.model), {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${o.token}` },
      body: JSON.stringify(vertexTtsBody(o.schema, o)),
      signal: AbortSignal.timeout(o.timeoutMs ?? 20_000),
    });
    const j = (await res.json().catch(() => ({}))) as VertexResponse;
    const ms = Date.now() - t0;
    const part = j.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)?.inlineData;
    if (!res.ok || !part?.data) {
      const why = j.error ? `${j.error.status ?? ""} ${j.error.message ?? ""}`.trim() : res.ok ? "в ответе нет аудио" : "";
      return { ...base, ok: false, status: res.status, ms, seconds: null, bytes: null, error: why.slice(0, 300) || `HTTP ${res.status}`, wav: null };
    }
    const wav = toWav(part.data, part.mimeType ?? "audio/wav");
    const seconds = wavDurationSec(wav);
    return { ...base, ok: (seconds ?? 0) >= 0.2, status: res.status, ms, seconds, bytes: wav.length, error: (seconds ?? 0) >= 0.2 ? null : "слишком короткое аудио", wav };
  } catch (e) {
    return { ...base, ok: false, status: 0, ms: Date.now() - t0, seconds: null, bytes: null, error: (e as Error).message.slice(0, 300), wav: null };
  }
}

// ---------------- провайдер роутера ----------------

/** Г3 (#1631): BCP-47 код языка фразы для speechConfig.languageCode; ru — нет кода (тело прежнее). = lib/voice/settings LANG_CODES. */
export const VERTEX_LANGUAGE_CODES: Readonly<Record<Exclude<TtsLang, "ru">, string>> = { kk: "kk-KZ", ko: "ko-KR", en: "en-US", uk: "uk-UA", tr: "tr-TR" };

/** Код языка для входа tts: ru / не задан / неизвестный — undefined (в тело не идёт). */
export function vertexLanguageCode(lang: string | undefined | null): string | undefined {
  return lang && lang !== "ru" && Object.hasOwn(VERTEX_LANGUAGE_CODES, lang) ? VERTEX_LANGUAGE_CODES[lang as Exclude<TtsLang, "ru">] : undefined;
}

/** Вид запроса по модели: 3.8+ — v38 (проверено пробой), старше — как для 2.5 / 3.1. */
export const schemaFor = (model: string): VertexSchema => (usesInteractionsTts(model) ? "v38" : "legacy");

interface VertexUsage {
  usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number };
}

const failure = (status: number, body: VertexResponse) => {
  const why = body.error ? `${body.error.status ?? ""} ${body.error.message ?? ""}`.trim() : "";
  return new ProviderError(`HTTP ${status}${why ? `: ${why.slice(0, 300)}` : ""}`, status === 429 ? "rate_limited" : "error", "vertex");
};

export const vertexProvider: AiProvider = {
  name: "vertex",
  isConfigured: () => {
    const v = vertexEnv();
    return Boolean(v.creds && v.project);
  },
  supports: (step: AiStep) => step === "tts",
  hosts: () => [new URL(vertexUrl("p", vertexEnv().location, "m")).host],

  async call<S extends AiStep>(req: ProviderCall<S>) {
    const { creds, project, location } = vertexEnv();
    if (!creds || !project) throw new ProviderError("GOOGLE_VERTEX_CREDENTIALS / GOOGLE_VERTEX_PROJECT не заданы", "unsupported", "vertex");
    if (req.step !== "tts") throw new ProviderError(`vertex не умеет шаг ${req.step}`, "unsupported", "vertex");
    const { text, voice, style, lang } = (req as ProviderCall<"tts">).input;
    const languageCode = vertexLanguageCode(lang); // Г3 (#1631): только не-ru; ru — тело байт в байт прежнее
    const timedOut = () => new ProviderError("timeout", "timeout", "vertex");

    let token: string;
    try {
      token = await vertexToken(creds, fetch, Date.now(), req.signal);
    } catch (e) {
      if (req.signal.aborted) throw timedOut();
      throw new ProviderError((e as Error).message, "error", "vertex");
    }
    const send = async () => {
      let res: Response;
      try {
        res = await fetch(vertexUrl(project, location, req.model), {
          method: "POST",
          headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
          body: JSON.stringify(vertexTtsBody(schemaFor(req.model), { text, voice, style, ...(languageCode ? { languageCode } : {}) })),
          signal: req.signal,
        });
      } catch (e) {
        if (req.signal.aborted) throw timedOut();
        throw new ProviderError(`network: ${(e as Error).message}`, "error", "vertex");
      }
      const body = (await res.json().catch(() => ({}))) as VertexResponse & VertexUsage;
      return { res, body };
    };
    let { res, body } = await send();
    // 503 / 500 — разовая перегрузка: один повтор, потом следующая запись маршрута
    if ((res.status === 503 || res.status === 500) && !req.signal.aborted) {
      await new Promise((r) => setTimeout(r, 800));
      ({ res, body } = await send());
    }
    if (!res.ok) throw failure(res.status, body);
    const part = body.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data)?.inlineData;
    if (!part?.data) throw new ProviderError("нет аудио в ответе", "bad_output", "vertex");
    const wav = toWav(part.data, part.mimeType ?? "audio/wav");
    const durationSec = wavDurationSec(wav) ?? 0;
    if (durationSec < 0.2) throw new ProviderError("слишком короткое аудио", "bad_output", "vertex");
    return {
      output: { audioBase64: wav.toString("base64"), mimeType: "audio/wav", durationSec: Math.round(durationSec * 100) / 100 },
      usage: {
        // как у gemini: нет usage в ответе — оценка (текст ≈ 4 символа на токен, звук — 25 токенов в секунду)
        inputTokens: body.usageMetadata?.promptTokenCount ?? Math.ceil(((style?.length ?? 0) + text.length) / 4),
        outputTokens: body.usageMetadata?.candidatesTokenCount ?? Math.ceil(durationSec * TTS_TOKENS_PER_SEC),
      },
    };
  },
};
