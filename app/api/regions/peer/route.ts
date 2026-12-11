// А6-2 (решения Данила 11.12 по #1114 п. 1 и п. 4): POST /api/regions/peer — другой регион спрашивает этот (подпись общего
// секрета регионов REGIONS_SECRET, домен peer1, срок 5 мин; lib/regions/peer.ts). Только два вопроса и только без содержимого:
//   books      { login: HMAC почты }        → { books: [{ id, name, status, role }] } — «Мои книги» домашнего региона аккаунта;
//   paid_books { families: [id семьи, …] }  → { count } — сколько разных книг оплачено («вторая книга −20 %»).
// Ответы: 200 | 400 invalid | 401 bad_signature | expired | 503 not_configured | 404 (флаг regions_v1 выключен).
// Приватность №1: в запросе — только HMAC и id; в лог — только код ошибки.
import { regionsRouting } from "@/lib/db";
import { INDEX_SIGNATURE_HEADER, INDEX_TIMESTAMP_HEADER, parseRegionsSecret } from "@/lib/db/region-index";
import { sqlFor } from "@/lib/db/sql";
import { jsonResponse } from "@/lib/http/json";
import { paidBooksIn } from "@/lib/payments/server";
import { checkPeerSignature, parsePeerOp, peerBooks } from "@/lib/regions/peer";
import { reportServerError } from "@/lib/observability/server";

export const dynamic = "force-dynamic";

const json = (data: unknown, status = 200) => jsonResponse(data, { status, headers: { "cache-control": "no-store" } });

export async function POST(req: Request) {
  if (!regionsRouting()) return json({ error: "not_found" }, 404);
  const secret = parseRegionsSecret(process.env.REGIONS_SECRET);
  if (!secret) return json({ error: "not_configured", message: "REGIONS_SECRET не задан" }, 503);
  const body = await req.text();
  if (body.length > 16_384) return json({ error: "invalid" }, 400);
  const sig = checkPeerSignature({ secret, body, ts: req.headers.get(INDEX_TIMESTAMP_HEADER), signature: req.headers.get(INDEX_SIGNATURE_HEADER), now: Date.now() });
  if (!sig.ok) return json({ error: sig.error }, 401);
  let parsed: unknown;
  try {
    parsed = JSON.parse(body);
  } catch {
    return json({ error: "invalid" }, 400);
  }
  const op = parsePeerOp(parsed);
  if (!op) return json({ error: "invalid" }, 400);
  try {
    if (op.op === "books") {
      const db = sqlFor("auth");
      if (!db) return json({ error: "not_configured", message: "нет DATABASE_URL" }, 503);
      return json({ books: await peerBooks(db, op.login) });
    }
    return json({ count: await paidBooksIn(op.families) });
  } catch (e) {
    console.error("[regions] запрос другого региона:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    reportServerError(e, "regions-peer", { route: "/api/regions/peer" });
    return json({ error: "internal" }, 500);
  }
}
