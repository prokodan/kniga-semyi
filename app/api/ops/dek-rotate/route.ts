// А4-3 (#1045): ротация DEK семей по инциденту KEK (ADR 0002 §2.2 п. 5) — порция семей за вызов. Зовёт workflow family-dek-rotate
// (вход target staging | prod, по умолчанию dry run) в цикле, пока next не станет null. Ротация = новая версия ключа семьи
// (версия + 1) и задание очереди keys.dek_rotate: оно перешифровывает файлы семьи в фоне и удаляет старую версию после окна.
// Ключи — только у приложения (KEK в GitHub не кладём). Секрет — «Authorization: Bearer CRON_SECRET».
// Тело: { apply?: boolean (по умолчанию false — только счёт), scope?: "labs" | "all", before?: ISO-время отсечки (ротируются
// семьи, чей действующий ключ создан раньше; по умолчанию — сейчас), after?: курсор из прошлого ответа, family?: uuid одной семьи }.
// Ответ — только счётчики и курсор; в лог — только числа.
import { NIL_UUID, dekRotateStep, type ReencryptScope } from "@/lib/db/keys/ops";
import { getDbOrNull } from "@/lib/db";
import { env } from "@/lib/env";
import { enqueueJob, jobsOn } from "@/lib/jobs/client";
import { cronAuthorized } from "@/lib/pipeline/kick-rule";
import { jsonResponse } from "@/lib/http/json";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const json = (body: unknown, status = 200) => jsonResponse(body, { status, headers: { "cache-control": "no-store" } });

export async function POST(req: Request) {
  const secret = env.cronSecret();
  if (!secret) return json({ error: "not_configured" }, 503);
  if (!cronAuthorized(req.headers.get("authorization"), secret)) return json({ error: "forbidden" }, 401);
  const body = (await req.json().catch(() => ({}))) as { apply?: unknown; after?: unknown; scope?: unknown; before?: unknown; family?: unknown };
  const apply = body.apply === true;
  const after = typeof body.after === "string" && UUID.test(body.after) ? body.after.toLowerCase() : null;
  const scope: ReencryptScope = body.scope === "all" ? "all" : "labs";
  const family = typeof body.family === "string" && UUID.test(body.family) ? body.family.toLowerCase() : null;
  if (body.family !== undefined && body.family !== "" && !family) return json({ error: "bad_family" }, 400);
  const started = Date.now();
  const before = typeof body.before === "string" && body.before ? Date.parse(body.before) : started;
  if (!Number.isFinite(before)) return json({ error: "bad_before" }, 400);
  try {
    const r = await dekRotateStep({
      apply,
      after: after === NIL_UUID ? null : after,
      scope,
      before,
      family,
      deadline: started + 40_000,
      queueOk: jobsOn() && Boolean(getDbOrNull()),
      enqueue: (spec) => enqueueJob(spec, { origin: new URL(req.url).origin }),
    });
    console.info(
      `[ops] dek-rotate ${apply ? "apply" : "dry"}: семей ${r.families}, ротировать ${r.toRotate}, ротировано ${r.rotated}, в ротации ${r.rotating}, ` +
        `заданий ${r.queued}, ошибок ${r.failed}${r.queueOff ? " (очередь недоступна — не ротировали)" : ""}`,
    );
    return json({ ...r, before: new Date(before).toISOString(), ms: Date.now() - started });
  } catch (e) {
    console.error(`[ops] dek-rotate: ${e instanceof Error ? e.name : "ошибка"}`);
    return json({ error: "internal" }, 500);
  }
}
