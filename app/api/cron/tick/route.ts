import { env, isSupabaseConfigured } from "@/lib/env";
import { jobStore, jobsOn, TICK_CHAIN_HEADER } from "@/lib/jobs/client";
import { tickOnce } from "@/lib/jobs/tick-run";
import { cronAuthorized } from "@/lib/pipeline/kick-rule";
import { jsonResponse } from "@/lib/http/json";
import { reportServerError } from "@/lib/observability/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// А2б (флаг jobs_v2, #953): POST|GET /api/cron/tick — единственная ручка фона. Источник тика любой, секрет один —
// «Authorization: Bearer CRON_SECRET»: Vercel Cron (vercel.json), pg_cron kick-stuck с адресом из Vault (переходный),
// cron контейнера / планировщик облака (kz1). Тик: поставить созревшие минуты расписания (каждая — один раз) → разобрать
// очередь jobs до ~50 с (до 4 заданий разом) → осталось готовое — подтолкнуть себя (не глубже 20 звеньев).
//   ?nudge=1 — подталкивание после события (отметка сборки главы): без расписания, только очередь.
//   ?dry=1   — ничего не делать, показать состояние очереди (числа).
// Флаг выключен — 200 и ничего (Vercel Cron в проде до включения безопасен). Ответ — только числа, виды и коды.
// А2д: на Vercel — 52 с (функция 60 с); в контейнере хозяин поднимает шаг тяжёлых заданий (JOBS_STEP_BUDGET_MS) — бюджет тика растёт с ним
// (lib/jobs/tick-run.ts — общий с тиком превью из /api/cron/kick, #1577).

function json(data: unknown, status = 200) {
  return jsonResponse(data, { status, headers: { "cache-control": "no-store" } });
}

async function handle(req: Request) {
  const secret = env.cronSecret();
  if (!secret) return json({ error: "not_configured", message: "CRON_SECRET не задан" }, 503);
  if (!cronAuthorized(req.headers.get("authorization"), secret)) return json({ error: "forbidden" }, 401);
  if (!jobsOn()) return json({ ok: true, skipped: "flag jobs_v2 off" });
  if (!isSupabaseConfigured()) return json({ error: "not_configured", message: "Supabase не настроен" }, 503);
  const url = new URL(req.url);
  const store = jobStore();
  try {
    if (url.searchParams.get("dry") === "1") return json({ ok: true, dry_run: true, queue: await store.stats(Date.now()) });
    const depth = Number(req.headers.get(TICK_CHAIN_HEADER) ?? 0) || 0;
    const report = await tickOnce({ origin: url.origin, depth, schedule: url.searchParams.get("nudge") !== "1", source: "tick" });
    const { ok: done, ...rest } = report;
    return json({ ok: true, done, ...rest });
  } catch (e) {
    console.error("[tick]", (e as Error).message.slice(0, 200));
    reportServerError(e, "cron-tick", { route: "/api/cron/tick" });
    return json({ error: "internal" }, 500);
  }
}

export const POST = handle;
export const GET = handle;
