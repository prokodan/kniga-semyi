import { env, isSupabaseConfigured } from "@/lib/env";
import { afterResponse, jobStore, jobsOn, nudgeTick, TICK_CHAIN_HEADER } from "@/lib/jobs/client";
import { tickBudgetMs } from "@/lib/hosting";
import { runTick } from "@/lib/jobs/queue";
import { jobRegistry } from "@/lib/jobs/registry";
import { cronAuthorized } from "@/lib/pipeline/kick-rule";
import { jsonResponse } from "@/lib/http/json";
import { regionsRouting } from "@/lib/db";
import { jobRoute } from "@/lib/regions/background";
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
// А2д: на Vercel — 52 с (функция 60 с); в контейнере хозяин поднимает шаг тяжёлых заданий (JOBS_STEP_BUDGET_MS) — бюджет тика растёт с ним.
const BUDGET_MS = tickBudgetMs();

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
    const report = await runTick({
      store,
      registry: jobRegistry(() => store),
      origin: url.origin,
      budgetMs: BUDGET_MS,
      schedule: url.searchParams.get("nudge") !== "1",
      log: (line) => console.log(line),
      // А2ж (#1070, regions_v1): задание семьи другого региона — в очередь её региона или ждёт, не в базу выкладки
      ...(regionsRouting() ? { route: jobRoute } : {}),
    });
    if (report.ran || report.scheduled.length) {
      const kinds = Object.entries(report.kinds).map(([k, n]) => `${k}×${n}`).join(", ");
      console.log(`[tick] расписание: ${report.scheduled.join(", ") || "—"}; выполнено ${report.ok}/${report.ran}${kinds ? ` (${kinds})` : ""}; повтор ${report.retried}, dead ${report.dead}${report.forwarded || report.waiting ? `; другой регион: в очередь ${report.forwarded}, ждут ${report.waiting}` : ""}${report.more ? "; осталось — дальше" : ""}`);
    }
    if (report.more) afterResponse(() => nudgeTick(url.origin, depth + 1));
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
