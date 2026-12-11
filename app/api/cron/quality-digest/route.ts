import { digestNow } from "@/app/admin/quality/findings/_lib/store";
import { env } from "@/lib/env";
import { jobsOn, LEGACY_SILENT } from "@/lib/jobs/client";
import { flag } from "@/lib/flags";
import { cronAuthorized } from "@/lib/pipeline/kick-rule";
import { jsonResponse } from "@/lib/http/json";
import { reportServerError } from "@/lib/observability/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// #354: POST /api/cron/quality-digest — разбор новых отзывов проверяющих (docs/v2/QUALITY_LOOP.md §5.2).
// Вызывает Supabase pg_cron 'quality-digest' раз в час (миграция 20261128230000), секрет — «Authorization: Bearer
// CRON_SECRET» (тот же, что у kick). Флаг quality_loop выключен (прод) — 200 и ничего не делаем. В ответе — только числа.
// А2б: при флаге jobs_v2 фон ведёт очередь (/api/cron/tick, lib/jobs) — эта ручка pg_cron молчит (200 и ничего), чтобы
// задание не выполнилось дважды. ?dry=1 (только чтение) работает. Задание pg_cron удаляет Данил после проверки (PR А2б).
async function handle(req: Request) {
  const secret = env.cronSecret();
  if (!secret) return json({ error: "not_configured", message: "CRON_SECRET не задан" }, 503);
  if (!cronAuthorized(req.headers.get("authorization"), secret)) return json({ error: "forbidden" }, 401);
  if (jobsOn()) return json(LEGACY_SILENT);
  if (!flag("quality_loop")) return json({ ok: true, skipped: "flag quality_loop off" });
  const started = Date.now();
  try {
    const r = await digestNow("cron", { deadline: started + 52_000 });
    if (!r) return json({ ok: true, skipped: "flag quality_loop off" });
    console.log(`[quality-digest] ${r.status}: текстов ${r.itemsAnalyzed}/${r.itemsSeen}, новых ${r.findingsNew}, слито ${r.findingsMerged}, $${r.costUsd.toFixed(4)}`);
    return json({ ok: true, ...r, ms: Date.now() - started });
  } catch (e) {
    console.error("[quality-digest]", (e as Error).message.slice(0, 200));
    reportServerError(e, "cron-quality-digest", { route: "/api/cron/quality-digest" });
    return json({ error: "internal", message: (e as Error).message.slice(0, 200) }, 500);
  }
}

function json(data: unknown, status = 200) {
  return jsonResponse(data, { status, headers: { "cache-control": "no-store" } });
}

export const POST = handle;
export const GET = handle;
