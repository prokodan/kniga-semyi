import { NextResponse } from "next/server";
import { BUCKETS, getDbOrNull } from "@/lib/db";
import { env, getVercelEnv, usageEnv } from "@/lib/env";
import { cronAuthorized } from "@/lib/pipeline/kick-rule";
import { compareReport } from "@/lib/voice/compare";
import { runCompare } from "@/lib/voice/compare-run";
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
//   POST ?mode=compare — чат V «голос через Vertex звучит площе»: пять фраз библиотеки × три вида запроса (v38 — как
//        сейчас, legacy — стиль словами, v38 + стиль словами) → пробные дубли рядом с прежними в /admin/voice и замер
//        «живости» (lib/voice/compare-run.ts). Только вне Production (на проде — 403). Не больше 15 синтезов за вызов,
//        готовые не повторяются; только Vertex; библиотеку, выбранные дубли и маршрут tts не меняет.
export async function POST(req: Request) {
  const secret = env.cronSecret();
  if (!secret) return json({ error: "not_configured", message: "CRON_SECRET не задан" }, 503);
  if (!cronAuthorized(req.headers.get("authorization"), secret)) return json({ error: "forbidden" }, 401);
  const started = Date.now();
  const url = new URL(req.url);
  const compare = url.searchParams.get("mode") === "compare";
  if (compare && getVercelEnv() === "production") return json({ error: "forbidden", message: "Проба сравнения пишет дубли — только staging / превью, не Production" }, 403);
  const { creds, project, location: envLocation } = vertexEnv();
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

  if (compare) {
    if (!getDbOrNull()) return json({ error: "not_configured", message: "Supabase не настроен — дубли некуда положить" }, 503);
    try {
      const r = await runCompare({
        budgetMs: left(),
        // напрямую в Vertex: вид запроса роутер ИИ не выбирает; ключ AI Studio (провайдер gemini) здесь не участвует
        synth: (o) => vertexTts({ project, token, location: envLocation, timeoutMs: 20_000, ...o }),
      });
      console.log(`[vertex-probe] compare: синтезировано ${r.synthesized}, упало ${r.failed}, уже было ${r.existed}, ещё звать: ${r.more}`);
      return json({
        ok: true,
        env: usageEnv(),
        mode: "compare",
        ...r,
        report: compareReport({ ...r, env: usageEnv() }),
        listen: `${env.prodUrl()?.replace(/\/+$/, "") ?? url.origin}/admin/voice#compare`,
        ms: Date.now() - started,
      });
    } catch (e) {
      console.error("[vertex-probe] compare:", (e as Error).message);
      return json({ ok: false, env: usageEnv(), stage: "compare", message: (e as Error).message.slice(0, 300) }, 500);
    }
  }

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
            const db = getDbOrNull();
            const path = `probe/vertex-${model}-${voice}.wav`;
            const up = db ? await db.storage.from(BUCKETS.voicePublic).upload(path, wav, { contentType: "audio/wav", upsert: true, cacheControl: "60" }) : null;
            if (db && up && !up.error) sample = db.storage.from(BUCKETS.voicePublic).getPublicUrl(path).data.publicUrl;
          }
          return { model, works: c, sample, tried };
        }
      }
      return { model, works: null, sample, tried };
    }),
  );
  return json({ ok: true, env: usageEnv(), mode: "matrix", voice, present, results, ms: Date.now() - started });
}
