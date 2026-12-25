// А6-1: ручной запуск переезда семьи между регионами — зовёт workflow family-move (вход target staging | prod, по умолчанию
// dry run). Ключи регионов и базы — только у приложения, поэтому работа здесь (задание очереди family.move), а не на раннере.
// Секрет — «Authorization: Bearer CRON_SECRET» (актёр system:family-move, права — can(system, move)).
// Тело: { action: "plan" | "start" | "status" | "rollback", family: uuid, to?: регион, apply?: boolean, reason?: код }.
// #1819, центр целиком: { action: "center-plan" | "center-start" | "center-run" | "center-undo", org, from?: регион (eu), to, apply? } — один шаг
// за вызов; `again: true` в ответе — повторить через несколько минут. Полный id центра в лог не пишем: он не секрет, но и не нужен.
// apply = false (по умолчанию) — ничего не пишет: план (числа строк по таблицам и файлов) и статус.
// Ответ и лог — только счётчики, коды и короткий id семьи (8 знаков); ни имён, ни путей, ни содержимого.
import type { Actor } from "@/lib/authz";
import { appendAccessLog } from "@/lib/db/access-log";
import { env } from "@/lib/env";
import { jsonResponse } from "@/lib/http/json";
import { cronAuthorized } from "@/lib/pipeline/kick-rule";
import { moveCenter, moveFamily, moveFamilyPlan, moveStatus, rollbackFamilyMove, type CenterStep } from "@/lib/regions/move/server";
import { reportServerError } from "@/lib/observability/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const REGION = /^[a-z][a-z0-9]{1,15}$/;
const ORG = /^[a-z][a-z0-9_]{1,29}$/;
const CENTER_ACTIONS: Record<string, CenterStep> = { "center-plan": "plan", "center-start": "start", "center-run": "run", "center-undo": "undo" };
const CODE = /^[a-z0-9_]{1,40}$/;
/** Код причины, который примет access_log (проверка колонки reason_code). */
const JOURNAL_CODE = /^[a-z][a-z_]{1,29}$/;
const json = (body: unknown, status = 200) => jsonResponse(body, { status, headers: { "cache-control": "no-store" } });
const ACTOR: Actor = { kind: "system", job: "family-move" };

/** #1717: строка в журнале доступа, который видит семья, — как у кнопки в /admin/families. Не записалась — переезд уже идёт, поэтому не
 *  отказ, а предупреждение в ответе: строку надо добавить руками. */
async function journal(family: string, action: "move_request" | "move_rollback", from: string, to: string, reason: string): Promise<boolean> {
  try {
    await appendAccessLog({ actor_kind: "system", actor_id: "family-move", family_id: family, action, resource: `region:${from}->${to}`, reason_code: JOURNAL_CODE.test(reason) ? reason : null, ticket: null, ip_hash: null });
    return true;
  } catch (e) {
    console.error(`[ops] family-move ${family.slice(0, 8)}: строка журнала не записана`);
    reportServerError(e, "ops-family-move-journal", { route: "/api/ops/family-move" });
    return false;
  }
}

/** #1819: один шаг переезда центра. Без apply любой шаг — только план. */
async function center(step: CenterStep, b: { org?: unknown; from?: unknown; to?: unknown; apply?: unknown }): Promise<Response> {
  const org = typeof b.org === "string" && ORG.test(b.org.trim()) ? b.org.trim() : null;
  const from = b.from === undefined || b.from === "" ? "eu" : typeof b.from === "string" && REGION.test(b.from) ? b.from : null;
  const to = typeof b.to === "string" && REGION.test(b.to) ? b.to : null;
  if (!org || !from || !to) return json({ error: "bad_request", message: "нужны id центра (org) и регионы (from, to)" }, 400);
  const dryRun = step === "plan" || b.apply !== true;
  try {
    const a = await moveCenter(dryRun ? "plan" : step, { org, from, to });
    if (!a) return json({ error: "no_sql", message: "у сайта нет DATABASE_URL — переезд невозможен" }, 503);
    console.info(`[ops] center-move ${dryRun ? "plan" : step} ${from} → ${to}: ${a.ok ? a.state : a.reason}`);
    return json({ ...a, dryRun });
  } catch (e) {
    console.error(`[ops] center-move ${step}: ${e instanceof Error ? e.name : "ошибка"}`);
    reportServerError(e, "ops-center-move", { route: "/api/ops/family-move" });
    return json({ error: "internal" }, 500);
  }
}

export async function POST(req: Request) {
  const secret = env.cronSecret();
  if (!secret) return json({ error: "not_configured" }, 503);
  if (!cronAuthorized(req.headers.get("authorization"), secret)) return json({ error: "forbidden" }, 401);
  const b = (await req.json().catch(() => ({}))) as { action?: unknown; family?: unknown; to?: unknown; apply?: unknown; reason?: unknown; org?: unknown; from?: unknown };
  const step = typeof b.action === "string" && Object.hasOwn(CENTER_ACTIONS, b.action) ? CENTER_ACTIONS[b.action] : undefined;
  if (step) return center(step, b);
  const action = b.action === "start" || b.action === "status" || b.action === "rollback" ? b.action : "plan";
  const family = typeof b.family === "string" && UUID.test(b.family.trim()) ? b.family.trim().toLowerCase() : null;
  if (!family) return json({ error: "bad_request", message: "нужен полный id семьи (uuid)" }, 400);
  const to = typeof b.to === "string" && REGION.test(b.to) ? b.to : null;
  const reason = typeof b.reason === "string" && CODE.test(b.reason) ? b.reason : "support";
  const apply = b.apply === true;
  const id = family.slice(0, 8);
  try {
    if (action === "status") return json({ family: id, status: await moveStatus(family) });
    if (action === "rollback") {
      if (!apply) return json({ family: id, dryRun: true, status: await moveStatus(family) });
      const r = await rollbackFamilyMove(family, ACTOR, reason);
      console.info(`[ops] family-move rollback ${id}: ${r.ok ? r.status.state : r.reason}`);
      const journaled = r.ok ? await journal(family, "move_rollback", r.status.to, r.status.from, reason) : undefined;
      return json({ family: id, ...r, journaled });
    }
    if (!to) return json({ error: "bad_request", message: "нужен регион-приёмник (to)" }, 400);
    const plan = await moveFamilyPlan(family, to);
    if (!plan) return json({ error: "no_sql", message: "у сайта нет DATABASE_URL — переезд невозможен" }, 503);
    if (action === "plan" || !apply) {
      console.info(`[ops] family-move plan ${id} → ${to}: ${plan.verdict}, файлов ${plan.files}`);
      return json({ dryRun: true, plan });
    }
    const r = await moveFamily(family, to, ACTOR, reason);
    console.info(`[ops] family-move start ${id} → ${to}: ${r.ok ? `${r.status.state}${r.created ? "" : " (уже идёт)"}` : r.reason}`);
    // повтор уже идущего переезда второй строки не пишет
    const journaled = r.ok && r.created ? await journal(family, "move_request", r.status.from, r.status.to, reason) : undefined;
    return json({ family: id, plan, ...r, journaled });
  } catch (e) {
    console.error(`[ops] family-move ${id}: ${e instanceof Error ? e.name : "ошибка"}`);
    reportServerError(e, "ops-family-move", { route: "/api/ops/family-move" });
    return json({ error: "internal" }, 500);
  }
}
