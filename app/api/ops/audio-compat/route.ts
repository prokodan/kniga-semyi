// А4-4 (#1043): копии для старых iPhone (`*.aac.m4a`) уже зашифрованных записей — порция за вызов. Зовёт workflow audio-compat
// (target staging | prod, по умолчанию dry run) в цикле, пока next не станет null. Ключи семей есть только у приложения
// (ADR 0002 §4: KEK в GitHub не кладём) — поэтому перекодировка здесь (ffmpeg-static в функции, next.config.ts), а не на
// раннере. Секрет — «Authorization: Bearer CRON_SECRET».
// Тело: { apply?: boolean (по умолчанию false — только счёт), after?: курсор из прошлого ответа, scope?: "labs" | "all" | "demo" }.
// Или { story: { story, family, paths, region? } } — копия одной только что загруженной истории (сайт без очереди jobs_v2 зовёт
// ручку после загрузки записи: ffmpeg лежит здесь и в тике, а не в функции загрузки).
// Ответ — только счётчики, коды сбоев и курсор; ни путей в отчёте workflow, ни содержимого. В лог — только числа.
import { env } from "@/lib/env";
import { cronAuthorized } from "@/lib/pipeline/kick-rule";
import { jsonResponse } from "@/lib/http/json";
import { compatOne, compatStep, parseCompatCursor } from "@/lib/media/compat-ops";
import { reportServerError } from "@/lib/observability/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

const json = (body: unknown, status = 200) => jsonResponse(body, { status, headers: { "cache-control": "no-store" } });

export async function POST(req: Request) {
  const secret = env.cronSecret();
  if (!secret) return json({ error: "not_configured" }, 503);
  if (!cronAuthorized(req.headers.get("authorization"), secret)) return json({ error: "forbidden" }, 401);
  const body = (await req.json().catch(() => ({}))) as { apply?: unknown; after?: unknown; scope?: unknown; story?: unknown };
  if (body.story !== undefined) {
    const started = Date.now();
    try {
      const r = await compatOne(body.story, started + 48_000);
      if (!r) return json({ error: "bad_request" }, 400);
      if ("off" in r) return json(r);
      console.info(`[ops] audio-compat история: записей ${r.files}, сделано ${r.made}, уже ${r.exists}, ошибок ${r.failed}${r.next ? ", не успели" : ""}`);
      return json({ ...r, ms: Date.now() - started });
    } catch (e) {
      console.error(`[ops] audio-compat история: ${e instanceof Error ? e.name : "ошибка"}`);
      reportServerError(e, "ops-audio-compat", { route: "/api/ops/audio-compat" });
      return json({ error: "internal" }, 500);
    }
  }
  const apply = body.apply === true;
  const after = parseCompatCursor(body.after);
  const scope = body.scope === "all" || body.scope === "demo" ? body.scope : "labs"; // demo — демо-семьи (питч, показ на сайте)
  const started = Date.now();
  try {
    // 20 минут записи ≈ 15 с перекодировки; новая перекодировка начинается, только если до срока ≥ 30 с (lib/media/compat.ts)
    const r = await compatStep({ apply, after, scope, deadline: started + 48_000 });
    console.info(
      `[ops] audio-compat ${apply ? "apply" : "dry"}: семей ${r.families}, записей ${r.files}, нужно ${r.need}, сделано ${r.made}, уже ${r.exists}, открытых ${r.plain}, ошибок ${r.failed}${r.off ? " (files_enc выключен)" : ""}`,
    );
    return json({ ...r, ms: Date.now() - started });
  } catch (e) {
    console.error(`[ops] audio-compat: ${e instanceof Error ? e.name : "ошибка"}`);
    reportServerError(e, "ops-audio-compat", { route: "/api/ops/audio-compat" });
    return json({ error: "internal" }, 500);
  }
}
