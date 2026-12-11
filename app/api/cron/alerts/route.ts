import { fetchHealth, getBot } from "@/lib/bot";
import { env } from "@/lib/env";
import { jobsOn, LEGACY_SILENT } from "@/lib/jobs/client";
import { flag } from "@/lib/flags";
import { cronAuthorized } from "@/lib/pipeline/kick-rule";
import { jsonResponse } from "@/lib/http/json";
import { reportServerError } from "@/lib/observability/server";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

// P1a (флаг bot_v2): POST /api/cron/alerts — заход тревог бота. Зовёт /api/cron/kick (Supabase pg_cron раз в 5 мин),
// своей функцией и не дожидаясь ответа — kick и конвейер от тревог не зависят. Секрет — «Authorization: Bearer
// CRON_SECRET» (тот же, что у kick). Флаг выключен — 200 и ничего. ?dry=1 — посчитать, ничего не слать и не запоминать.
// В ответе — только числа.
// А2б: при флаге jobs_v2 фон ведёт очередь (/api/cron/tick, lib/jobs) — эта ручка pg_cron молчит (200 и ничего), чтобы
// задание не выполнилось дважды. ?dry=1 (только чтение) работает. Задание pg_cron удаляет Данил после проверки (PR А2б).
async function handle(req: Request) {
  const secret = env.cronSecret();
  if (!secret) return json({ error: "not_configured", message: "CRON_SECRET не задан" }, 503);
  if (!cronAuthorized(req.headers.get("authorization"), secret)) return json({ error: "forbidden" }, 401);
  if (jobsOn()) return json(LEGACY_SILENT);
  if (!flag("bot_v2")) return json({ ok: true, skipped: "flag bot_v2 off" });
  const built = getBot();
  if (!built) return json({ error: "not_configured", message: "TELEGRAM_BOT_TOKEN не задан" }, 503);
  const started = Date.now();
  try {
    // Здоровье — своего же развёртывания: на проде это прод, на staging — staging (не дублируем тревоги прода).
    const health = await fetchHealth(new URL(req.url).origin, 8_000);
    if (new URL(req.url).searchParams.get("dry") === "1") return json({ ok: true, dry_run: true, health_ok: health?.ok ?? null, ms: Date.now() - started });
    const r = await built.bot.alertsTick(health);
    if (r.sent || r.active) console.log(`[alerts] active=${r.active} sent=${r.sent}${r.reason ? ` (${r.reason})` : ""}`);
    return json({ ok: true, ...r, ms: Date.now() - started });
  } catch (e) {
    console.error("[alerts]", (e as Error).message.slice(0, 200));
    reportServerError(e, "cron-alerts", { route: "/api/cron/alerts" });
    return json({ error: "internal" }, 500);
  }
}

function json(data: unknown, status = 200) {
  return jsonResponse(data, { status, headers: { "cache-control": "no-store" } });
}

export const POST = handle;
export const GET = handle;
