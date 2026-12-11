// S1а (флаг payments_v2): уведомления провайдера оплаты — POST /api/payments/webhook/<провайдер>.
// Подпись проверяет адаптер (lib/payments/providers/*); подпись неверна или заказ не наш — 400; повтор уведомления —
// 200 «принято» без новых действий (payment_events), но шаг «оплачено → права» доводится, если оборвался.
// Сырое тело не логируем и не храним (в нём бывают почта и маска карты) — только хэш в payment_events.
import { paymentsV2, serverPayments } from "@/lib/payments/server";
import { jsonResponse } from "@/lib/http/json";
import { reportServerError } from "@/lib/observability/server";

export const dynamic = "force-dynamic";

/**
 * Заголовок подписи провайдера. Настоящие эквайеры — свой заголовок или поле тела (docs/v3/PAYMENTS.md §8).
 * null — подпись в теле: Halyk ePay присылает secret_hash в JSON postLink (S2c-0, lib/payments/providers/halyk.ts).
 */
const SIGNATURE_HEADER: Record<string, string | null> = { demo: "x-demo-signature", halyk: null };

export async function POST(req: Request, ctx: { params: Promise<{ provider: string }> }) {
  if (!paymentsV2()) return jsonResponse({ ok: false, code: "disabled" }, { status: 404 });
  const { provider } = await ctx.params;
  if (!Object.hasOwn(SIGNATURE_HEADER, provider)) return jsonResponse({ ok: false, code: "unknown_provider" }, { status: 404 });
  const header = SIGNATURE_HEADER[provider];
  const rawBody = await req.text();
  if (rawBody.length > 64_000) return jsonResponse({ ok: false, code: "too_large" }, { status: 413 });
  try {
    const r = await serverPayments().handleWebhook(provider, rawBody, header ? req.headers.get(header) : null);
    // halyk без HALYK_* (или тестовый стенд в Production) — провайдер не подключён: как неизвестный, 404
    if (!r.ok && r.code === "unknown_provider") return jsonResponse({ ok: false, code: "unknown_provider" }, { status: 404 });
    if (!r.ok) {
      console.warn(`[payments] уведомление ${provider} отклонено: ${r.code}`);
      return jsonResponse({ ok: false, code: r.code }, { status: 400 });
    }
    return jsonResponse({ ok: true, status: r.status, duplicate: Boolean(r.duplicate) });
  } catch (e) {
    console.error(`[payments] уведомление ${provider}:`, e instanceof Error ? e.message : e);
    reportServerError(e, "payments-webhook", { route: "/api/payments/webhook/:provider" });
    // 500 — провайдер повторит уведомление позже; шаги идемпотентны
    return jsonResponse({ ok: false, code: "error" }, { status: 500 });
  }
}
