// А4-2 (#1019): перешифровка старых открытых файлов семей — порция за вызов. Зовёт workflow files-reencrypt (вход target
// staging | prod, по умолчанию dry run) в цикле, пока next не станет null. Ключи семей есть только у приложения (ADR 0002
// §4: KEK в GitHub не кладём) — поэтому работа здесь, а не на раннере. Секрет — «Authorization: Bearer CRON_SECRET».
// Тело: { apply?: boolean (по умолчанию false — только счёт), after?: курсор из прошлого ответа, scope?: "labs" | "all" | "demo" }.
// Ответ — только счётчики и курсор; ни id семей в отчёте workflow, ни путей, ни содержимого. В лог — только числа.
import { NIL_UUID, reencryptStep, type ReencryptScope } from "@/lib/db/keys/ops";
import { env } from "@/lib/env";
import { cronAuthorized } from "@/lib/pipeline/kick-rule";
import { jsonResponse } from "@/lib/http/json";
import { reportServerError } from "@/lib/observability/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const json = (body: unknown, status = 200) => jsonResponse(body, { status, headers: { "cache-control": "no-store" } });

export async function POST(req: Request) {
  const secret = env.cronSecret();
  if (!secret) return json({ error: "not_configured" }, 503);
  if (!cronAuthorized(req.headers.get("authorization"), secret)) return json({ error: "forbidden" }, 401);
  const body = (await req.json().catch(() => ({}))) as { apply?: unknown; after?: unknown; scope?: unknown };
  const apply = body.apply === true;
  const after = typeof body.after === "string" && UUID.test(body.after) ? body.after.toLowerCase() : null;
  const scope: ReencryptScope = body.scope === "all" || body.scope === "demo" ? body.scope : "labs";
  const started = Date.now();
  try {
    const r = await reencryptStep({ apply, after: after === NIL_UUID ? null : after, scope, deadline: started + 40_000 });
    const out: Partial<typeof r> = { ...r };
    delete out.last; // id последней семьи — только как курсор next
    console.info(`[ops] files-reencrypt ${apply ? "apply" : "dry"}: семей ${r.families}, файлов ${r.files}, открытых ${r.plain}, зашифровано ${r.encrypted}, ошибок ${r.failed}${r.off ? " (files_enc выключен)" : ""}`);
    return json({ ...out, ms: Date.now() - started });
  } catch (e) {
    console.error(`[ops] files-reencrypt: ${e instanceof Error ? e.name : "ошибка"}`);
    reportServerError(e, "ops-files-reencrypt", { route: "/api/ops/files-reencrypt" });
    return json({ error: "internal" }, 500);
  }
}
