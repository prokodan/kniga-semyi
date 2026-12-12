import { after, NextResponse } from "next/server";
import { getAiMode } from "@/lib/ai";
import { env, isSupabaseConfigured, usageEnv } from "@/lib/env";
import { cronAuthorized } from "@/lib/pipeline/kick-rule";
import { fireLibraryBatch, getLibraryJob, jobView, runLibraryBatch } from "@/lib/voice/library-job";
import { jsonResponse } from "@/lib/http/json";
import { reportServerError } from "@/lib/observability/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Пачек в одной цепочке: 118 фраз × 3 дубля ≈ 25 пачек; запас — на повторы и ожидание лимита провайдера */
const MAX_CHAIN = 90;
/** После пачки с падениями или лимитом провайдера цепочка ждёт перед следующей (backoffMs) — но функция живёт 60 с */
const FUNCTION_MS = 57_000;

function json(data: unknown, status = 200) {
  return jsonResponse(data, { status, headers: { "cache-control": "no-store" } });
}

function guard(req: Request): NextResponse | string {
  const secret = env.cronSecret();
  if (!secret) return json({ error: "not_configured", message: "CRON_SECRET не задан" }, 503);
  if (!cronAuthorized(req.headers.get("authorization"), secret)) return json({ error: "forbidden" }, 401);
  if (!isSupabaseConfigured()) return json({ error: "not_configured", message: "Supabase не настроен" }, 503);
  return secret;
}

// #578 / #596 (флаг question_voice): генерация студийной библиотеки на сервере — одна пачка за вызов, в пределах 60 с.
// Секрет — тот же, что у /api/cron/*: «Authorization: Bearer CRON_SECRET».
//   POST                — следующая пачка (продолжает с места; упавший дубль — ещё до 2 попыток за запуск);
//   POST ?start=1       — новый запуск: упавшим дублям — попытки заново (workflow voice-library первым вызовом);
//        &takes=1|2|3   — сколько дублей на фразу делает этот запуск (по умолчанию 3; сначала первые у всех фраз);
//   POST ?chain=1       — после пачки сама позвать следующую (кнопка «Запустить на сервере» в /admin/voice);
//   GET                 — только состояние.
// Ответ — цифры (готово / упало / осталось / $), без текстов фраз и без ключей. more = звать ещё; busy = идёт другая
// пачка, подождать; backoff_ms = подождать столько перед следующей (падения — 15 с, лимит провайдера в минуту — 60 с).
// env — чья база: prod | staging.
export async function POST(req: Request) {
  const secret = guard(req);
  if (typeof secret !== "string") return secret;
  const started = Date.now();
  const url = new URL(req.url);
  try {
    const depth = Number(req.headers.get("x-voice-chain") ?? 0) || 0;
    const r = await runLibraryBatch({
      start: url.searchParams.get("start") === "1",
      takes: Number(url.searchParams.get("takes")) || undefined,
      by: url.searchParams.get("by") === "workflow" ? "workflow" : "admin",
    });
    const j = r.job;
    console.log(
      `[voice-library] пачка ${j.batches}: готово ${j.ready}/${j.total}, упало ${j.failed}, осталось ${j.remaining}; дублей +${r.batch.synthesized}, падений ${r.batch.failed}, лимит ${r.batch.limited}; ${j.status}${r.busy ? " (занято)" : ""}`,
    );
    if (url.searchParams.get("chain") === "1" && r.more && !r.busy && depth < MAX_CHAIN) {
      try {
        after(async () => {
          const wait = Math.min(r.backoffMs, FUNCTION_MS - (Date.now() - started));
          if (wait > 0) await new Promise((res) => setTimeout(res, wait));
          await fireLibraryBatch(url.origin, secret, depth + 1);
        });
      } catch {
        // вне запроса Next — продолжит кнопка «Продолжить на сервере» или workflow
      }
    }
    return json({ ok: true, env: usageEnv(), mode: getAiMode(), more: r.more, busy: r.busy, backoff_ms: r.backoffMs, batch: r.batch, job: await jobView(j), ms: Date.now() - started });
  } catch (e) {
    console.error("[voice-library]", (e as Error).message);
    reportServerError(e, "voice-library", { route: "/api/voice/library" });
    return json({ error: "internal", message: (e as Error).message.slice(0, 200) }, 500);
  }
}

export async function GET(req: Request) {
  const secret = guard(req);
  if (typeof secret !== "string") return secret;
  try {
    return json({ ok: true, env: usageEnv(), mode: getAiMode(), job: await jobView(await getLibraryJob()) });
  } catch (e) {
    return json({ error: "internal", message: (e as Error).message.slice(0, 200) }, 500);
  }
}
