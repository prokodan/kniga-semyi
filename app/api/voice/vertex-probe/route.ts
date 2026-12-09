import { NextResponse } from "next/server";
import { BUCKETS, getDbOrNull } from "@/lib/db";
import { getObjectStore } from "@/lib/db/storage";
import { objectStoreOrNull } from "@/lib/db/storage/server";
import { env, getVercelEnv, usageEnv } from "@/lib/env";
import { cronAuthorized } from "@/lib/pipeline/kick-rule";
import { isProbeClip, PROBE_TAKES } from "@/lib/voice/compare";
import { currentSpec } from "@/lib/voice/synth";
import { VERTEX_SCHEMAS, vertexEnv, vertexToken, vertexTts, type VertexCall, type VertexSchema } from "@/lib/ai/providers/vertex";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MODELS = ["gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts"];
const LOCATIONS = ["global", "us-central1"];
/** Фраза пробы: мостик и вопрос, ≈ 6 с звука — как живой ход интервью */
const TEXT = "Спасибо, что поделились. Расскажите, пожалуйста, где прошло ваше детство?";
const BUDGET_MS = 50_000;

function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { "cache-control": "no-store" } });
}

const pct = (v: number[], p: number) => (v.length ? [...v].sort((a, b) => a - b)[Math.max(0, Math.ceil(p * v.length) - 1)]! : null);

// #632: проба Vertex AI для озвучки (внутренний инструмент, секрет таймеров CRON_SECRET; workflow voice-vertex-probe).
// Настроек не меняет и клипов библиотеки не пишет; рабочая озвучка — провайдер vertex роутера ИИ (lib/ai/providers/vertex.ts). Ключ сервисного аккаунта — из GOOGLE_VERTEX_CREDENTIALS, проект — из
// GOOGLE_VERTEX_PROJECT (Vercel). В ответе — только замеры и тексты ошибок Google, без ключей.
//   POST ?mode=matrix (по умолчанию) — для каждой модели найти работающее сочетание «регион × вид запроса»;
//        &save=1 — положить образец в voice-public/probe/ и вернуть ссылку (послушать, тот ли голос);
//   POST ?mode=burst&model=…&location=…&schema=…&n=10 — n вызовов подряд: сколько прошло, сколько 429, p50 / p90.
//        Workflow повторяет пачки — так проверяется, есть ли на Vertex суточный потолок в 100 запросов.
//   POST ?mode=compare-cleanup — уборка пробы чата V (#762: остаёмся на v38): удалить пробные дубли (строки voice_clips
//        с номером дубля 900–902 и пометкой варианта, их MP3 и оригиналы) и настройку `compare`. Только вне Production
//        (на проде — 403; пробных дублей там и не было). Ничего не синтезирует, Vertex не зовёт; повтор — «удалено 0».
export async function POST(req: Request) {
  const secret = env.cronSecret();
  if (!secret) return json({ error: "not_configured", message: "CRON_SECRET не задан" }, 503);
  if (!cronAuthorized(req.headers.get("authorization"), secret)) return json({ error: "forbidden" }, 401);
  const started = Date.now();
  const url = new URL(req.url);
  if (url.searchParams.get("mode") === "compare-cleanup") return cleanup();
  const { creds, project } = vertexEnv();
  const present = { credentials: Boolean(process.env.GOOGLE_VERTEX_CREDENTIALS?.trim()), parsed: Boolean(creds), project: Boolean(project) };
  if (!creds || !project) {
    return json({ ok: false, env: usageEnv(), present, message: "Нет GOOGLE_VERTEX_CREDENTIALS (JSON ключа сервисного аккаунта) или GOOGLE_VERTEX_PROJECT в окружении этой выкладки" });
  }
  let token: string;
  try {
    token = await vertexToken(creds);
  } catch (e) {
    return json({ ok: false, env: usageEnv(), present, stage: "token", message: (e as Error).message });
  }
  const spec = await currentSpec().catch(() => null);
  const voice = url.searchParams.get("voice") || "Gacrux";
  const style = spec?.style;
  const common = { project, token, text: TEXT, voice, ...(style ? { style } : {}) };
  const left = () => BUDGET_MS - (Date.now() - started);

  if (url.searchParams.get("mode") === "burst") {
    const model = url.searchParams.get("model") || MODELS[0]!;
    const location = url.searchParams.get("location") || "global";
    const schema = (VERTEX_SCHEMAS as readonly string[]).includes(url.searchParams.get("schema") ?? "") ? (url.searchParams.get("schema") as VertexSchema) : "v38";
    const n = Math.max(1, Math.min(12, Number(url.searchParams.get("n")) || 10));
    const calls: VertexCall[] = [];
    for (let i = 0; i < n && left() > 9_000; i++) {
      const { wav: _wav, ...c } = await vertexTts({ ...common, model, location, schema, timeoutMs: Math.min(15_000, left() - 2_000) });
      void _wav;
      calls.push(c);
    }
    const okMs = calls.filter((c) => c.ok).map((c) => c.ms);
    return json({
      ok: true,
      env: usageEnv(),
      mode: "burst",
      model,
      location,
      schema,
      voice,
      asked: n,
      done: calls.length,
      passed: okMs.length,
      limited: calls.filter((c) => c.status === 429).length,
      failed: calls.filter((c) => !c.ok && c.status !== 429).length,
      p50_ms: pct(okMs, 0.5),
      p90_ms: pct(okMs, 0.9),
      first_error: calls.find((c) => !c.ok)?.error ?? null,
      ms: Date.now() - started,
    });
  }

  // matrix: по каждой модели — первое работающее сочетание; что не подошло — с текстом ошибки
  const save = url.searchParams.get("save") === "1";
  const results = await Promise.all(
    MODELS.map(async (model) => {
      const tried: VertexCall[] = [];
      let sample: string | null = null;
      for (const location of LOCATIONS) {
        for (const schema of VERTEX_SCHEMAS) {
          if (left() < 9_000) break;
          const { wav, ...c } = await vertexTts({ ...common, model, location, schema, timeoutMs: Math.min(15_000, left() - 2_000) });
          tried.push(c);
          if (!c.ok || !wav) continue;
          if (save) {
            const store = objectStoreOrNull();
            const path = `probe/vertex-${model}-${voice}.wav`;
            const saved = store ? await store.put(BUCKETS.voicePublic, path, wav, { contentType: "audio/wav", upsert: true, cacheControl: "60" }).then(() => true, () => false) : false;
            if (store && saved) sample = store.publicUrl(BUCKETS.voicePublic, path);
          }
          return { model, works: c, sample, tried };
        }
      }
      return { model, works: null, sample, tried };
    }),
  );
  return json({ ok: true, env: usageEnv(), mode: "matrix", voice, present, results, ms: Date.now() - started });
}

/** Уборка пробы чата V: только пробные дубли (isProbeClip) — файлы, строки и настройка `compare`. Библиотеку не трогает. */
async function cleanup() {
  if (getVercelEnv() === "production") return json({ error: "forbidden", message: "Пробные дубли были только на staging — на Production убирать нечего" }, 403);
  const db = getDbOrNull();
  if (!db) return json({ error: "not_configured", message: "Supabase не настроен" }, 503);
  try {
    const found = await db.from("voice_clips").select("hash, kind, take, audio, path, public, orig_path").eq("kind", "library").in("take", [...PROBE_TAKES]);
    if (found.error) throw new Error(`voice_clips: ${found.error.message}`);
    const rows = ((found.data ?? []) as { hash: string; kind: string; take: number; audio: unknown; path: string | null; public: boolean | null; orig_path: string | null }[]).filter(isProbeClip);
    const paths = (pick: (r: (typeof rows)[number]) => string | null | false) => [...new Set(rows.map(pick).filter((p): p is string => Boolean(p)))];
    const pub = paths((r) => r.public === true && r.path);
    const priv = [...paths((r) => r.public !== true && r.path), ...paths((r) => r.orig_path)];
    const store = getObjectStore(db);
    for (const [bucket, list] of [[BUCKETS.voicePublic, pub], [BUCKETS.voice, priv]] as const) {
      if (!list.length) continue;
      await store.delete(bucket, list).catch((e: unknown) => {
        throw new Error(`storage ${bucket}: ${e instanceof Error ? e.message : String(e)}`);
      });
    }
    if (rows.length) {
      // по хэшам найденных пробных строк — под удаление не попадёт ничего, кроме них
      const del = await db.from("voice_clips").delete().in("hash", rows.map((r) => r.hash));
      if (del.error) throw new Error(`voice_clips: ${del.error.message}`);
    }
    const setting = await db.from("voice_settings").delete().eq("key", "compare").select("key");
    if (setting.error) throw new Error(`voice_settings: ${setting.error.message}`);
    console.log(`[vertex-probe] compare-cleanup: строк ${rows.length}, файлов ${pub.length + priv.length}, настройка: ${(setting.data ?? []).length}`);
    return json({ ok: true, env: usageEnv(), mode: "compare-cleanup", removed: rows.length, files: pub.length + priv.length, setting: (setting.data ?? []).length });
  } catch (e) {
    console.error("[vertex-probe] compare-cleanup:", (e as Error).message);
    return json({ ok: false, env: usageEnv(), stage: "compare-cleanup", message: (e as Error).message.slice(0, 300) }, 500);
  }
}

