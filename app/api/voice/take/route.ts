// POST /api/voice/take — выбрать дубль фразы библиотеки из /admin/voice без перезагрузки страницы (cookie админки).
// Тело: { key: ключ фразы, take: 0 | 1 | 2 }. Ответ: { ok, take }. Каждая фраза сохраняется своим запросом — выбирать
// дубли у разных фраз можно подряд, не дожидаясь ответа; у одной фразы экран шлёт запросы по очереди (последний побеждает).
import { isLab } from "@/app/admin/ai/_lib/session";
import { chooseTake } from "@/lib/voice/synth";
import { jsonResponse } from "@/lib/http/json";
import { reportServerError } from "@/lib/observability/server";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

const json = (body: object, status = 200) => jsonResponse(body, { status, headers: { "cache-control": "no-store" } });

/** Запрос пришёл с нашей же страницы: чужой сайт не может выбрать дубль от имени вошедшего админа. */
function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return req.headers.get("sec-fetch-site") === "same-origin";
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return json({ ok: false, error: "forbidden", message: "Запрос не со страницы админки." }, 403);
  if (!(await isLab())) return json({ ok: false, error: "forbidden", message: "Нужен вход в админку." }, 401);
  const body = (await req.json().catch(() => null)) as { key?: unknown; take?: unknown } | null;
  const key = typeof body?.key === "string" ? body.key : "";
  const take = typeof body?.take === "number" ? body.take : NaN;
  if (!/^[0-9a-f]{32}$/.test(key) || ![0, 1, 2].includes(take)) return json({ ok: false, error: "bad_request", message: "Нужны ключ фразы и номер дубля." }, 400);
  try {
    const ok = await chooseTake(key, take);
    return ok ? json({ ok: true, take }) : json({ ok: false, error: "not_found", message: "Не нашли фразу — обновите страницу." }, 404);
  } catch (e) {
    console.error("[voice/take]", e instanceof Error ? e.message : e);
    reportServerError(e, "voice-take", { route: "/api/voice/take" });
    return json({ ok: false, error: "internal", message: "Не удалось сохранить — попробуйте ещё раз." }, 500);
  }
}
