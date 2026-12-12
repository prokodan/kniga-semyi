import { pulseSnapshot } from "@/lib/bot";
import { evaluateTickPulse } from "@/lib/bot/pulse";
import { getDbOrNull } from "@/lib/db";
import { botOpsData } from "@/lib/db/bot";
import { jobsOn } from "@/lib/jobs/client";
import { env } from "@/lib/env";
import { cronAuthorized } from "@/lib/pipeline/kick-rule";
import { jsonResponse } from "@/lib/http/json";
import { reportServerError } from "@/lib/observability/server";

export const dynamic = "force-dynamic";
export const maxDuration = 20;

// #907: GET /api/cron/pulse — внешний пульс pg_cron. Его раз в 2 часа зовёт GitHub Actions (cron-pulse.yml): если pg_cron
// умер целиком, тревоги бота (они идут из kick) молчат, а пульс — снаружи — заметит. Секрет — «Authorization: Bearer
// CRON_SECRET». От флага bot_v2 не зависит. Ничего не шлёт и не меняет. В ответе — только числа и фиксированные тексты:
// без ПД, id и токенов. ok: false — есть просрочка (issues); 503 — нет данных (базы нет или она не ответила).
async function handle(req: Request) {
  const secret = env.cronSecret();
  if (!secret) return json({ error: "not_configured", message: "CRON_SECRET не задан" }, 503);
  if (!cronAuthorized(req.headers.get("authorization"), secret)) return json({ error: "forbidden" }, 401);
  const started = Date.now();
  try {
    // А2б: при jobs_v2 пульс фона — очередь jobs (тик), а не pg_cron kick-stuck: после отключения pg_cron его
    // «не запланировано» и даже отсутствие функции cron_kick_status — не сбой (Т7б, #907: раньше это был 503 до проверки тика).
    // Тик жив, если задания выполнялись в последние PULSE.tickMaxMin минут (2 часа).
    const tickMode = jobsOn();
    const snap = await pulseSnapshot(new Date(), { kickOptional: tickMode });
    if (!snap) return json({ error: "no_data", message: "база не настроена или не ответила" }, 503);
    if (tickMode) {
      const data = botOpsData(getDbOrNull()); // А3-9: очередь jobs — через границу данных бота (supabase-js или Kysely)
      const jobs = data ? await data.jobStats(Date.now()) : null;
      const tick = evaluateTickPulse(jobs, new Date());
      const issues = snap.issues.filter((i) => i.key !== "kick_missing" && i.key !== "kick_stale");
      if (tick.issue) issues.push(tick.issue);
      return json({ ...snap, issues, ok: issues.length === 0, tick_age_min: tick.age, jobs_ready: jobs?.ready ?? null, jobs_dead_day: jobs?.deadDay ?? null, ms: Date.now() - started });
    }
    return json({ ...snap, ms: Date.now() - started });
  } catch (e) {
    console.error("[pulse]", (e as Error).message.slice(0, 200));
    reportServerError(e, "cron-pulse", { route: "/api/cron/pulse" });
    return json({ error: "internal" }, 500);
  }
}

function json(data: unknown, status = 200) {
  return jsonResponse(data, { status, headers: { "cache-control": "no-store" } });
}

export const GET = handle;
export const POST = handle;
