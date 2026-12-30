// S2c-0 (флаг payments_v2): GET /api/payments/halyk/pay?r=<запечатано> — наша страница перед оплатой Halyk ePay.
// Сюда ведёт redirectUrl заказа (адаптер lib/payments/providers/halyk.ts): страница берёт свежий токен оплаты у банка
// (банк просит токен на каждую операцию) и вызывает halyk.pay() из payment-api.js банка — дальше карта вводится у банка.
// Права: запечатанная ссылка (AES-GCM ключом HALYK_CLIENT_SECRET, срок сутки) — открыть оплату чужого заказа нельзя,
// а данных семьи здесь нет (только № счёта, сумма и описание «Книга семьи, заказ № N»).
// П2 (#1762, флаг price_recheck): до формы банка сверяем цену заказа с сегодняшней. Другая — форму не открываем: «было, стало» и
// возврат к заказу, согласие с новой ценой — там. Заказ уже закрыт новым — тоже к заказу. Не посчиталось — платим по цене заказа.
import { getT } from "@/lib/i18n/server";
import { withoutFail } from "@/lib/payments/paths";
import { formatKzt } from "@/lib/payments/plans";
import { halykProvider, paymentsV2, priceRecheckOn, recheckOrder, serverPayments } from "@/lib/payments/server";
import { PaymentError, planOfOrderRow } from "@/lib/payments/service";
import type { HalykProvider } from "@/lib/payments/providers/halyk";
import { reportServerError } from "@/lib/observability/server";

export const dynamic = "force-dynamic";

const HEADERS = { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "referrer-policy": "no-referrer" };

function page(status: number, text: string): Response {
  return new Response(
    `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Оплата — Книга семьи</title></head><body style="font:18px/1.5 system-ui,sans-serif;padding:32px 20px;text-align:center"><p>${text}</p></body></html>`,
    { status, headers: HEADERS },
  );
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/** П2: заказ уже стоит иначе (или закрыт новым) — страница вместо формы банка; null — цена та же, форму открываем. */
async function priceStop(halyk: HalykProvider, sealed: string, origin: string): Promise<Response | null> {
  if (!priceRecheckOn()) return null;
  const ref = halyk.formOrder(sealed, origin);
  if (!ref) return null; // неверная или старая ссылка — ответит formPage
  const p = serverPayments();
  const order = await p.getStatus(ref.orderId);
  if (!order) return null;
  const change = await recheckOrder(p, order).catch((e: unknown) => {
    if (e instanceof PaymentError) return "closed" as const;
    throw e;
  });
  if (!change && order.status !== "cancelled") return null;
  const { t, locale } = await getT();
  const plan = planOfOrderRow(order);
  const back = ref.failUrl ? new URL(withoutFail(ref.failUrl)) : null; // оплата ещё не начиналась: без «деньги не списаны»
  if (back && plan) back.searchParams.set("plan", plan);
  const lines =
    change && change !== "closed"
      ? [t("pay.price.line", { was: formatKzt(change.wasKzt), now: formatKzt(change.nowKzt) }), t(`pay.price.why.${change.why}`), t("pay.price.confirm")]
      : [t("api.pay.busy")];
  const title = t("pay.price.title");
  const html = `<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title></head><body style="font:18px/1.5 system-ui,sans-serif;padding:32px 20px;max-width:32rem;margin:0 auto">${change && change !== "closed" ? `<h1 style="font-size:24px;line-height:1.3">${esc(title)}</h1>` : ""}${lines.map((l) => `<p>${esc(l)}</p>`).join("")}${back ? `<p><a data-testid="price-back" href="${esc(back.toString())}" style="display:inline-flex;align-items:center;min-height:48px">${esc(t("pay.price.back"))}</a></p>` : ""}</body></html>`;
  return new Response(html, { status: 409, headers: HEADERS });
}

export async function GET(req: Request) {
  if (!paymentsV2()) return page(404, "Страница не найдена.");
  const halyk = halykProvider();
  if (!halyk) return page(404, "Оплата картой сейчас недоступна — попробуйте, пожалуйста, позже.");
  const url = new URL(req.url);
  try {
    const stop = await priceStop(halyk, url.searchParams.get("r") ?? "", url.origin);
    if (stop) return stop;
    const r = await halyk.formPage(url.searchParams.get("r") ?? "", url.origin);
    if (!r) return page(400, "Ссылка на оплату устарела — вернитесь, пожалуйста, к заказу и нажмите «Оплатить» ещё раз.");
    return new Response(r.html, { status: 200, headers: HEADERS });
  } catch (e) {
    console.error("[payments] halyk: страница оплаты:", e instanceof Error ? e.message : "ошибка");
    reportServerError(e, "payments-halyk-pay", { route: "/api/payments/halyk/pay" });
    return page(502, "Банк не ответил — попробуйте, пожалуйста, через минуту.");
  }
}
