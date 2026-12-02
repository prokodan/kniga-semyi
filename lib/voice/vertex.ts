import "server-only";
// #632: проба Vertex AI для озвучки. У ключа Gemini API (AI Studio, Tier 1) суточный лимит — 100 запросов к модели TTS;
// тот же голос через Vertex AI (проект Google Cloud, сервисный аккаунт) идёт по другим квотам. Здесь — только то, что
// нужно пробе: вход сервисным аккаунтом (JWT → токен), один вызов generateContent и разбор ответа. В продукт этот путь
// пока не включён: озвучка по-прежнему ходит через роутер ИИ и ключ Gemini API. Секреты не печатаются и не возвращаются.
import { createSign } from "node:crypto";
import { generateContentTtsBody, toWav } from "@/lib/ai/providers/gemini";
import { wavDurationSec } from "@/lib/ai/providers/wav";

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

export function vertexEnv(): { creds: VertexCreds | null; project: string | null } {
  const creds = parseVertexCreds(process.env.GOOGLE_VERTEX_CREDENTIALS);
  const project = process.env.GOOGLE_VERTEX_PROJECT?.trim() || creds?.project_id || null;
  return { creds, project };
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
export async function vertexToken(creds: VertexCreds, f: typeof fetch = fetch, now = Date.now()): Promise<string> {
  if (cached && cached.email === creds.client_email && cached.until > now) return cached.token;
  const res = await f(creds.token_uri ?? TOKEN_URI, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: jwtAssertion(creds, Math.floor(now / 1000)) }),
    signal: AbortSignal.timeout(10_000),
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
 * Вид тела запроса. Какой из них Vertex принимает для моделей 3.8 — и выясняет проба:
 *  v38        — как в Gemini API для 3.8: стиль в speech_metadata, голос в voiceConfig.voice;
 *  v38-named  — стиль в speech_metadata, голос по-старому в prebuiltVoiceConfig.voiceName;
 *  legacy     — как для 2.5 / 3.1: стиль словами перед текстом, голос в prebuiltVoiceConfig.voiceName.
 */
export const VERTEX_SCHEMAS = ["v38", "v38-named", "legacy"] as const;
export type VertexSchema = (typeof VERTEX_SCHEMAS)[number];

export function vertexTtsBody(schema: VertexSchema, input: { text: string; voice: string; style?: string }) {
  if (schema === "legacy") return generateContentTtsBody(input);
  const style = input.style?.trim();
  return {
    contents: [{ role: "user", parts: [{ text: input.text, ...(style ? { speech_metadata: { style } } : {}) }] }],
    generationConfig: {
      responseModalities: ["AUDIO"],
      speechConfig: { voiceConfig: schema === "v38" ? { voice: input.voice } : { prebuiltVoiceConfig: { voiceName: input.voice } } },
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
  o: { project: string; token: string; model: string; location: string; schema: VertexSchema; text: string; voice: string; style?: string; timeoutMs?: number },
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
