import { after, NextResponse } from "next/server";
import { env, isSupabaseConfigured } from "@/lib/env";
import { jobsOn, LEGACY_SILENT } from "@/lib/jobs/client";
import { cronAuthorized } from "@/lib/pipeline/kick-rule";
import { continueTale2, dueTales2 } from "@/lib/tale";
import { fireTale, TALE_CHAIN_HEADER } from "@/lib/tale/fire";
import { jsonResponse } from "@/lib/http/json";
import { reportServerError } from "@/lib/observability/server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// #651 (флаг tales_v2): POST /api/cron/tale — оплаченная «Сказка 2.0» дописывается на сервере, если семья закрыла
// вкладку между шагами задания (план → повтор плана → текст → повтор текста). Вызывает таймер конвейера (/api/cron/kick
// раз в 5 мин, тот же секрет «Authorization: Bearer CRON_SECRET»), как /api/cron/assemble:
//   без тела   — найти сказки, у которых следующий шаг ждёт дольше 30 с (dueTales2), и запустить по заходу на каждую;
//   {family}   — один шаг задания этой семьи; остался следующий шаг — он своей функцией (цепочка), пока сказка не готова.
// Страница по-прежнему может толкать шаги (action write): один шаг дважды не делается — лок по строке сказки (lib/tale).
// ?dry=1 — только показать, что сделали бы. Ответ — счётчики и начала id, без токенов и текстов.
// план → повтор плана → текст → повтор текста, и запас на шаг, который завис и начат заново
const MAX_CHAIN = 8;

/** В запросе есть непустое JSON-тело (копия запроса — само тело ниже читается как раньше) */
async function hasBody(req: Request): Promise<boolean> {
  if (req.method !== "POST") return false;
  const b = (await req.clone().json().catch(() => null)) as Record<string, unknown> | null;
  return Boolean(b && typeof b === "object" && Object.keys(b).length);
}

function json(data: unknown, status = 200) {
  return jsonResponse(data, { status, headers: { "cache-control": "no-store" } });
}

const short = (id: string) => id.slice(0, 8);

async function handle(req: Request) {
  const secret = env.cronSecret();
  if (!secret) return json({ error: "not_configured", message: "CRON_SECRET не задан" }, 503);
  if (!cronAuthorized(req.headers.get("authorization"), secret)) return json({ error: "forbidden" }, 401);
  // А2б: при jobs_v2 таймер — задание tales.due очереди: заход без тела (старый таймер kick) молчит. Заход с телом (шаг
  // главы / сказки — кнопка админки, цепочка, начатая до включения флага) работает как раньше.
  if (jobsOn() && new URL(req.url).searchParams.get("dry") !== "1" && !(await hasBody(req))) return json(LEGACY_SILENT);
  if (!isSupabaseConfigured()) return json({ error: "not_configured", message: "Supabase не настроен" }, 503);
  const started = Date.now();
  const url = new URL(req.url);
  const dry = url.searchParams.get("dry") === "1";
  try {
    const body = req.method === "POST" ? ((await req.json().catch(() => ({}))) as Record<string, unknown>) : {};
    if (typeof body.family === "string" && body.family) {
      const family = body.family;
      if (dry) return json({ ok: true, dry_run: true, tale: short(family) });
      const depth = Number(req.headers.get(TALE_CHAIN_HEADER) ?? 0) || 0;
      // первое звено — подхват таймером: только если шаг ждёт дольше 30 с (страницу закрыли); дальше по цепочке — сразу
      const res = await continueTale2(family, { first: depth === 0 });
      console.log(`[tale] ${short(family)} сервер: ${res.step ?? "—"} → ${res.status}${res.skipped ? ` (${res.skipped})` : ""}${res.more ? " (дальше)" : ""}`);
      if (res.more && depth < MAX_CHAIN) {
        try {
          after(() => fireTale(url.origin, secret, family, depth + 1));
        } catch {
          // вне запроса Next — следующий шаг сделает таймер
        }
      }
      return json({ ok: true, tale: short(family), step: res.step, status: res.status, more: res.more, ...(res.skipped ? { skipped: res.skipped } : {}), ms: Date.now() - started });
    }
    const due = await dueTales2();
    if (!dry) await Promise.all(due.map((id) => fireTale(url.origin, secret, id)));
    if (due.length) console.log(`[tale] сервер дописывает: ${due.map(short).join(", ")}`);
    return json({ ok: true, dry_run: dry, due: due.map(short), ms: Date.now() - started });
  } catch (e) {
    console.error("[tale] сервер:", (e as Error).message);
    reportServerError(e, "cron-tale", { route: "/api/cron/tale" });
    return json({ error: "internal", message: (e as Error).message.slice(0, 200) }, 500);
  }
}

export const POST = handle;
export const GET = handle;
