// S2c-0 (флаг payments_v2): GET /api/payments/halyk/back?r=<запечатано> — сюда банк возвращает человека (backLink /
// failureBackLink). В банк уходит только этот адрес: настоящий адрес возврата (в нём токен семьи) запечатан и раскрывается
// здесь — редирект только на свой сайт. Статус оплаты страница возврата не меняет: права даёт уведомление или сверка.
import { halykProvider, paymentsV2 } from "@/lib/payments/server";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const home = new Response(null, { status: 303, headers: { location: `${url.origin}/`, "cache-control": "no-store", "referrer-policy": "no-referrer" } });
  if (!paymentsV2()) return home;
  const target = halykProvider()?.backTarget(url.searchParams.get("r") ?? "", url.origin) ?? null;
  if (!target) return home;
  return new Response(null, { status: 303, headers: { location: target, "cache-control": "no-store", "referrer-policy": "no-referrer" } });
}
