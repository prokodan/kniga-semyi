// А4-2 (#1020, решение Данила): ротация FAMILY_KEK — перевыпуск обёрток ключей семей (DEK) под действующий KEK; сами файлы
// и их заголовки не трогаются, чтение не прерывается. Раз в год и по инциденту (порядок — ADR 0002 §2.2). Зовёт workflow
// kek-rotate (вход target staging | prod, по умолчанию dry run) в цикле, пока next не станет null. KEK — только в окружении
// приложения (новый — FAMILY_KEK + FAMILY_KEK_ID, прежний — FAMILY_KEK_PREV + FAMILY_KEK_PREV_ID; у региона — с префиксом).
// Секрет — «Authorization: Bearer CRON_SECRET». Тело: { apply?: boolean, region?: "eu" | "kz1" …, after?: { f, v } }.
// Ответ — только числа и id KEK (не секрет).
import { rotateStep } from "@/lib/db/keys/ops";
import { env } from "@/lib/env";
import { cronAuthorized } from "@/lib/pipeline/kick-rule";
import { isRegionId } from "@/lib/regions/registry";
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
  const body = (await req.json().catch(() => ({}))) as { apply?: unknown; region?: unknown; after?: { f?: unknown; v?: unknown } | null };
  const apply = body.apply === true;
  const region = body.region === undefined ? "eu" : body.region;
  if (!isRegionId(region)) return json({ error: "bad_region" }, 400);
  const a = body.after;
  const after = a && typeof a.f === "string" && UUID.test(a.f) && Number.isInteger(a.v) ? { familyId: a.f.toLowerCase(), keyVersion: Number(a.v) } : null;
  const started = Date.now();
  try {
    const r = await rotateStep({ apply, region, after, deadline: started + 40_000 });
    console.info(`[ops] kek-rotate ${region} ${apply ? "apply" : "dry"}: всего ${r.total}, под действующим ${r.current}, перевыпущено ${r.rewrapped}, ошибок ${r.failed}, неизвестный KEK ${r.unknownKek}${r.off ? " (KEK не настроен)" : ""}`);
    const { next, ...out } = r;
    return json({ ...out, next: next ? { f: next.familyId, v: next.keyVersion } : null, ms: Date.now() - started });
  } catch (e) {
    console.error(`[ops] kek-rotate: ${e instanceof Error ? e.name : "ошибка"}`);
    reportServerError(e, "ops-kek-rotate", { route: "/api/ops/kek-rotate" });
    return json({ error: "internal" }, 500);
  }
}
