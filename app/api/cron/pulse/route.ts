import { NextResponse } from "next/server";
import { pulseSnapshot } from "@/lib/bot";
import { env } from "@/lib/env";
import { cronAuthorized } from "@/lib/pipeline/kick-rule";

export const dynamic = "force-dynamic";
export const maxDuration = 20;

// #907, #966: GET /api/cron/pulse — внешний пульс фона. Его раз в час зовёт GitHub Actions (cron-pulse.yml): если тик
// (/api/cron/tick, очередь jobs) умер целиком, тревоги бота молчат, а пульс — снаружи — заметит; «последний тик» — из таблицы jobs. Секрет — «Authorization: Bearer
// CRON_SECRET». От флага bot_v2 не зависит. Ничего не шлёт и не меняет. В ответе — только числа и фиксированные тексты:
// без ПД, id и токенов. ok: false — есть просрочка (issues); 503 — нет данных (базы нет).
async function handle(req: Request) {
  const secret = env.cronSecret();
  if (!secret) return json({ error: "not_configured", message: "CRON_SECRET не задан" }, 503);
  if (!cronAuthorized(req.headers.get("authorization"), secret)) return json({ error: "forbidden" }, 401);
  const started = Date.now();
  try {
    const snap = await pulseSnapshot();
    if (!snap) return json({ error: "no_data", message: "база не настроена" }, 503);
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
