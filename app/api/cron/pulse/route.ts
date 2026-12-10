import { NextResponse } from "next/server";
import { pulseSnapshot } from "@/lib/bot";
import { PULSE } from "@/lib/bot/pulse";
import { getDbOrNull } from "@/lib/db";
import { botOpsData } from "@/lib/db/bot";
import { jobsOn } from "@/lib/jobs/client";
import { env } from "@/lib/env";
import { cronAuthorized } from "@/lib/pipeline/kick-rule";

export const dynamic = "force-dynamic";
export const maxDuration = 20;

// #907: GET /api/cron/pulse — внешний пульс pg_cron. Его раз в час зовёт GitHub Actions (cron-pulse.yml): если pg_cron
// умер целиком, тревоги бота (они идут из kick) молчат, а пульс — снаружи — заметит. Секрет — «Authorization: Bearer
// CRON_SECRET». От флага bot_v2 не зависит. Ничего не шлёт и не меняет. В ответе — только числа и фиксированные тексты:
// без ПД, id и токенов. ok: false — есть просрочка (issues); 503 — нет данных (базы нет или она не ответила).
async function handle(req: Request) {
  const secret = env.cronSecret();
  if (!secret) return json({ error: "not_configured", message: "CRON_SECRET не задан" }, 503);
  if (!cronAuthorized(req.headers.get("authorization"), secret)) return json({ error: "forbidden" }, 401);
  const started = Date.now();
  try {
    const snap = await pulseSnapshot();
    if (!snap) return json({ error: "no_data", message: "база не настроена или не ответила" }, 503);
    // А2б: при jobs_v2 пульс фона — очередь jobs (тик), а не pg_cron kick-stuck: после отключения pg_cron его
    // «не запланировано» — не сбой. Тик жив, если задания расписания (*/5) выполнялись в последние 20 мин.
    if (jobsOn()) {
      const data = botOpsData(getDbOrNull()); // А3-9: очередь jobs — через границу данных бота (supabase-js или Kysely)
      const jobs = data ? await data.jobStats(Date.now()) : null;
      const issues = snap.issues.filter((i) => i.key !== "kick_missing" && i.key !== "kick_stale");
      const age = jobs?.lastFinishedAt ? Math.max(0, Math.round((Date.now() - jobs.lastFinishedAt) / 60_000)) : null;
      if (!jobs) issues.push({ key: "kick_stale", text: "Очередь jobs: таблица не читается (миграция 20261210010000 не применена?)" });
      else if (age === null || age > PULSE.kickMaxMin) issues.push({ key: "kick_stale", text: `Тик /api/cron/tick: заданий не выполнялось ${age === null ? "ни разу" : `${age} мин`} (норма — раз в 5 мин, порог ${PULSE.kickMaxMin})` });
      return json({ ...snap, issues, ok: issues.length === 0, tick_age_min: age, jobs_ready: jobs?.ready ?? null, jobs_dead_day: jobs?.deadDay ?? null, ms: Date.now() - started });
    }
    return json({ ...snap, ms: Date.now() - started });
  } catch (e) {
    console.error("[pulse]", (e as Error).message.slice(0, 200));
    return json({ error: "internal" }, 500);
  }
}

function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { "cache-control": "no-store" } });
}

export const GET = handle;
export const POST = handle;
