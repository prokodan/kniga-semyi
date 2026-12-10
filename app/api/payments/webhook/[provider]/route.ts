// S1а (флаг payments_v2): уведомления провайдера оплаты — POST /api/payments/webhook/<провайдер>.
// Подпись проверяет адаптер (lib/payments/providers/*); подпись неверна или заказ не наш — 400; повтор уведомления —
// 200 «принято» без новых действий (payment_events), но шаг «оплачено → права» доводится, если оборвался.
// Сырое тело не логируем и не храним (в нём бывают почта и маска карты) — только хэш в payment_events.
import { paymentsV2, serverPayments } from "@/lib/payments/server";
import { jsonResponse } from "@/lib/http/json";

export const dynamic = "force-dynamic";

/** Заголовок подписи провайдера. Настоящие эквайеры — свой заголовок или поле тела (docs/v3/PAYMENTS.md §8). */
const SIGNATURE_HEADER: Record<string, string> = { demo: "x-demo-signature" };

export async function POST(req: Request, ctx: { params: Promise<{ provider: string }> }) {
  if (!paymentsV2()) return jsonResponse({ ok: false, code: "disabled" }, { status: 404 });
  const { provider } = await ctx.params;
  const header = SIGNATURE_HEADER[provider];
  if (!header) return jsonResponse({ ok: false, code: "unknown_provider" }, { status: 404 });
  const rawBody = await req.text();
  if (rawBody.length > 64_000) return jsonResponse({ ok: false, code: "too_large" }, { status: 413 });
  try {
    const r = await serverPayments().handleWebhook(provider, rawBody, req.headers.get(header));
    if (!r.ok) {
      console.warn(`[payments] уведомление ${provider} отклонено: ${r.code}`);
      return jsonResponse({ ok: false, code: r.code }, { status: 400 });
    }
    return jsonResponse({ ok: true, status: r.status, duplicate: Boolean(r.duplicate) });
  } catch (e) {
    console.error(`[payments] уведомление ${provider}:`, e instanceof Error ? e.message : e);
    // 500 — провайдер повторит уведомление позже; шаги идемпотентны
    return jsonResponse({ ok: false, code: "error" }, { status: 500 });
  }
}
