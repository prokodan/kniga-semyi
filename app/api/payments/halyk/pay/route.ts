// S2c-0 (флаг payments_v2): GET /api/payments/halyk/pay?r=<запечатано> — наша страница перед оплатой Halyk ePay.
// Сюда ведёт redirectUrl заказа (адаптер lib/payments/providers/halyk.ts): страница берёт свежий токен оплаты у банка
// (банк просит токен на каждую операцию) и вызывает halyk.pay() из payment-api.js банка — дальше карта вводится у банка.
// Права: запечатанная ссылка (AES-GCM ключом HALYK_CLIENT_SECRET, срок сутки) — открыть оплату чужого заказа нельзя,
// а данных семьи здесь нет (только № счёта, сумма и описание «Книга семьи, заказ № N»).
import { halykProvider, paymentsV2 } from "@/lib/payments/server";
import { reportServerError } from "@/lib/observability/server";

export const dynamic = "force-dynamic";

const HEADERS = { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "referrer-policy": "no-referrer" };

function page(status: number, text: string): Response {
  return new Response(
    `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Оплата — Книга семьи</title></head><body style="font:18px/1.5 system-ui,sans-serif;padding:32px 20px;text-align:center"><p>${text}</p></body></html>`,
    { status, headers: HEADERS },
  );
}

export async function GET(req: Request) {
  if (!paymentsV2()) return page(404, "Страница не найдена.");
  const halyk = halykProvider();
  if (!halyk) return page(404, "Оплата картой сейчас недоступна — попробуйте, пожалуйста, позже.");
  const url = new URL(req.url);
  try {
    const r = await halyk.formPage(url.searchParams.get("r") ?? "", url.origin);
    if (!r) return page(400, "Ссылка на оплату устарела — вернитесь, пожалуйста, к заказу и нажмите «Оплатить» ещё раз.");
    return new Response(r.html, { status: 200, headers: HEADERS });
  } catch (e) {
    console.error("[payments] halyk: страница оплаты:", e instanceof Error ? e.message : "ошибка");
    reportServerError(e, "payments-halyk-pay", { route: "/api/payments/halyk/pay" });
    return page(502, "Банк не ответил — попробуйте, пожалуйста, через минуту.");
  }
}
