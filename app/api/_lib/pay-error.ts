import "server-only";
// П2 (#1762, флаг price_recheck): ошибка оплаты → ответ ручки. Цена изменилась — 409 { error: "price_changed", message, price: { wasKzt,
// nowKzt, why } }: экран показывает новую цену и ждёт согласия (components/pay/PriceChanged.tsx). Остальное — 400 с текстом, как раньше.
import { errorResponse, ok } from "@/app/api/_family/http";
import { AccessError } from "@/lib/db/access";
import { paymentText } from "@/lib/i18n/api";
import type { T } from "@/lib/i18n/translate";
import type { PaymentError } from "@/lib/payments/service";

export function paymentErrorResponse(t: T, e: PaymentError) {
  if (e.price) return ok({ error: "price_changed", message: paymentText(t, e), price: e.price }, 409);
  return errorResponse(new AccessError("bad_request", paymentText(t, e)));
}
