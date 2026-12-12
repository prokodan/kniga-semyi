// А2з (решение Данила 11.12 по #1095, п. 1): POST /api/regions/index — выкладка региона пишет строку глобального индекса
// (family_index / token_index / account_index) через глобальный хост, а не в глобальную базу (роль region_index_reader —
// только select). Тело — JSON `{ op: family | tokens | account, … , region }` (lib/db/region-index/signing.ts), заголовки
// `x-region-timestamp` (мс) и `x-region-signature` = HMAC-SHA256(REGIONS_SECRET, "v1\n<время>\n<тело>"); срок подписи 5 мин.
// Идемпотентно: строка есть — не трогаем (регион меняет только переезд А6), повтор — тот же 200.
// Ответы: 200 { ok } | 400 invalid | 401 bad_signature | expired | 503 not_configured | 404 (флаг regions_v1 выключен
// или это не глобальная часть — выкладка региона). Приватность №1: в теле только id и HMAC; в лог — только код ошибки.
import { applyIndexWrite, checkIndexSignature, INDEX_SIGNATURE_HEADER, INDEX_TIMESTAMP_HEADER, parseIndexWrite, parseRegionsSecret, regionIndexOn } from "@/lib/db/region-index";
import { dataRegion } from "@/lib/hosting";
import { jsonResponse } from "@/lib/http/json";
import { DEFAULT_DATA_REGION, isRegionId } from "@/lib/regions";
import { reportServerError } from "@/lib/observability/server";

export const dynamic = "force-dynamic";

const json = (data: unknown, status = 200) => jsonResponse(data, { status, headers: { "cache-control": "no-store" } });

export async function POST(req: Request) {
  if (!regionIndexOn() || dataRegion() !== DEFAULT_DATA_REGION) return json({ error: "not_found" }, 404);
  const secret = parseRegionsSecret(process.env.REGIONS_SECRET);
  if (!secret) return json({ error: "not_configured", message: "REGIONS_SECRET не задан" }, 503);
  const body = await req.text();
  if (body.length > 8_192) return json({ error: "invalid" }, 400);
  const sig = checkIndexSignature({
    secret,
    body,
    ts: req.headers.get(INDEX_TIMESTAMP_HEADER),
    signature: req.headers.get(INDEX_SIGNATURE_HEADER),
    now: Date.now(),
  });
  if (!sig.ok) return json({ error: sig.error }, 401);
  let parsed: unknown;
  try {
    parsed = JSON.parse(body);
  } catch {
    return json({ error: "invalid" }, 400);
  }
  const op = parseIndexWrite(parsed);
  if (!op || !isRegionId(op.region)) return json({ error: "invalid" }, 400);
  try {
    await applyIndexWrite(op);
    return json({ ok: true });
  } catch (e) {
    console.error("[regions] запись индекса из региона:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    reportServerError(e, "regions-index", { route: "/api/regions/index" });
    return json({ error: "internal" }, 500);
  }
}
