import { getBot } from "@/lib/bot";
import { env } from "@/lib/env";
import { jobsOn, LEGACY_SILENT } from "@/lib/jobs/client";
import { cronAuthorized } from "@/lib/pipeline/kick-rule";
import { jsonResponse } from "@/lib/http/json";
import { reportServerError } from "@/lib/observability/server";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

// P1b (флаг bot_v2): POST /api/cron/weekly — недельный отчёт бота в группу. Вызывает Supabase pg_cron 'bot-weekly'
// по понедельникам в 04:00 UTC = 09:00 Алматы (миграция 20261207140000), секрет — «Authorization: Bearer CRON_SECRET».
// ?dry=1 — собрать текст и вернуть, не отправляя. Без bot_v2 — ничего не отправляет. Только агрегаты, без семей.
// А2б: при флаге jobs_v2 фон ведёт очередь (/api/cron/tick, lib/jobs) — эта ручка pg_cron молчит (200 и ничего), чтобы
// задание не выполнилось дважды. ?dry=1 (только чтение) работает. Задание pg_cron удаляет Данил после проверки (PR А2б).
async function handle(req: Request) {
  const secret = env.cronSecret();
  if (!secret) return json({ error: "not_configured", message: "CRON_SECRET не задан" }, 503);
  if (!cronAuthorized(req.headers.get("authorization"), secret)) return json({ error: "forbidden" }, 401);
  if (jobsOn() && new URL(req.url).searchParams.get("dry") !== "1") return json(LEGACY_SILENT);
  const built = getBot();
  if (!built) return json({ error: "not_configured", message: "TELEGRAM_BOT_TOKEN не задан" }, 503);
  const started = Date.now();
  try {
    if (new URL(req.url).searchParams.get("dry") === "1") {
      const text = await built.bot.weeklyText();
      return json({ ok: true, dry_run: true, text, ms: Date.now() - started });
    }
    const result = await built.bot.weekly();
    console.log(`[weekly] delivered=${result.delivered}${result.reason ? ` (${result.reason})` : ""}`);
    return json({ ok: true, ...result, ms: Date.now() - started });
  } catch (e) {
    console.error("[weekly]", (e as Error).message.slice(0, 200));
    reportServerError(e, "cron-weekly", { route: "/api/cron/weekly" });
    return json({ error: "internal" }, 500);
  }
}

function json(data: unknown, status = 200) {
  return jsonResponse(data, { status, headers: { "cache-control": "no-store" } });
}

export const POST = handle;
export const GET = handle;
