"use server";
// S1а (флаг payments_v2): «Вернуть» заказ в /admin/families. Причина обязательна → строка access_log (до возврата) →
// provider.refund (демо — сразу) → заказ «возврат», права заказа (entitlements) сняты → семья снова видит стену оплаты /
// закрытую сказку. Сумма и позиции заказа остаются (Р16). Без ПД: в журнале — № заказа и код причины.
// Т12 (#1126): поле amount — «Вернуть часть»: сумма ≤ остатка, заказ → «возвращено частично», права остаются; строка возврата —
// в таблице refunds (сумма, код причины, кто), запись в access_log — до возврата, как у полного.
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { env } from "@/lib/env";
import { appendAccessLog } from "@/lib/db/access-log";
import { paymentsV2, refundSecondBookOn, serverPayments } from "@/lib/payments/server";
import { rodCreditFor } from "@/lib/payments/rod/server";
import { PaymentError } from "@/lib/payments/service";
import { netPaidKzt } from "@/lib/payments/store";
import { clientIp } from "../ai/_lib/attempts";
import { requireActor } from "@/lib/authz/server";
import { adminActorId, ipHash } from "../_lib/privacy";
import { REFUND_REASONS } from "./_lib/refund";

function back(raw: FormDataEntryValue | null, kind: "ok" | "err", message: string, anchor?: string): never {
  const path = typeof raw === "string" && /^\/admin\/families(\?[^#]*)?$/.test(raw) ? raw : "/admin/families";
  const u = new URL(path, "http://x");
  u.searchParams.delete("ok");
  u.searchParams.delete("err");
  u.searchParams.set(kind, message);
  redirect(`${u.pathname}${u.search}${anchor ? `#${anchor}` : ""}`);
}

export async function refundOrderAction(fd: FormData) {
  const ret = fd.get("return");
  // S1в: возврат — действие сервиса refund (оператор / суперадмин), проверка — lib/authz
  if (!env.adminPin() || !(await requireActor("staff", { action: "refund" }).then(() => true, () => false))) {
    back(ret, "err", "Сессия истекла — введите PIN ещё раз в /admin.");
  }
  if (!paymentsV2()) back(ret, "err", "Возврат доступен с флагом payments_v2.");
  const orderId = String(fd.get("order") ?? "");
  const reason = String(fd.get("reason") ?? "");
  // Т12 (#1126): сумма — «Вернуть часть»; пусто — возврат остатка целиком (как раньше)
  const rawAmount = String(fd.get("amount") ?? "").trim();
  const amount = rawAmount === "" ? undefined : /^\d{1,9}$/.test(rawAmount) ? Number(rawAmount) : Number.NaN;
  if (amount !== undefined && (!Number.isInteger(amount) || amount <= 0)) back(ret, "err", "Сумма возврата — целое число тенге больше нуля.");
  if (!/^[0-9a-f-]{36}$/.test(orderId)) back(ret, "err", "Заказ не найден.");
  if (!(REFUND_REASONS as readonly string[]).includes(reason)) back(ret, "err", "Выберите причину возврата.");
  const p = serverPayments();
  const order = await p.getStatus(orderId);
  if (!order) back(ret, "err", "Заказ не найден.");
  // #1980: в очереди заявок сумма показана до кнопки. Пока страница была открыта, часть могли вернуть — тогда сначала показываем новую
  const shown = fd.get("left");
  if (typeof shown === "string" && Number(shown) !== netPaidKzt(order)) back(ret, "err", `Остаток заказа № ${order.number} изменился, возврат не сделан. Проверьте сумму и нажмите ещё раз.`);
  // П2 (#1055): первую книгу возвращаем за вычетом скидки второй — сначала показываем сумму, возврат по отметке
  if (refundSecondBookOn() && amount === undefined && reason === "family_request" && fd.get("net") !== "yes") {
    const plan = await p.refundPlan(order).catch(() => null);
    if (!plan) back(ret, "err", "Сумма возврата не посчиталась, возврат не сделан. Попробуйте ещё раз.", `family-${order.family_id}`);
    if (plan.withheldKzt > 0) {
      const where = plan.second ? ` (заказ № ${plan.second})` : "";
      back(ret, "err", `Заказ № ${order.number} пока не возвращён. Вернём ${plan.returnKzt} ₸, удержим ${plan.withheldKzt} ₸: на столько дешевле куплена вторая книга${where}. Согласны — отметьте «Вычет проверил» и нажмите ещё раз.`, `family-${order.family_id}`);
    }
  }
  const h = await headers();
  try {
    await appendAccessLog({
      actor_kind: "operator",
      actor_id: await adminActorId(),
      family_id: order.family_id,
      action: "refund",
      resource: `order:${order.number}`,
      reason_code: reason,
      ticket: null,
      ip_hash: ipHash(clientIp(h)),
    });
  } catch {
    back(ret, "err", "Журнал доступа не записался — возврат не сделан.");
  }
  try {
    const done = await p.refund(order.id, reason, amount, `operator:${await adminActorId()}`);
    revalidatePath("/admin/families");
    const text =
      done.status === "refunded" && done.refunded_kzt > 0 && done.refunded_kzt < done.amount_kzt
        ? `возвращено ${done.refunded_kzt} ₸ из ${done.amount_kzt} ₸, удержана скидка второй книги, права сняты`
        : done.status === "refunded"
        ? "возврат проведён, права сняты"
        : done.status === "partially_refunded"
          ? `возвращено ${done.refunded_kzt} ₸ из ${done.amount_kzt} ₸, права остаются`
          : "возврат запрошен у провайдера";
    // Р6а: зачёт за эту книгу могли потратить в другой книге того же владельца — на карточке этой семьи того заказа нет
    const credit = await rodCreditFor(order.id);
    const spent = credit?.usedOrder ? `; зачёт Рода ${credit.spentKzt} ₸ уже потрачен в заказе № ${credit.usedOrder.number}` : "";
    back(ret, "ok", `Заказ № ${done.number}: ${text}${spent}`, `family-${order.family_id}`);
  } catch (e) {
    if (e instanceof PaymentError) back(ret, "err", e.message);
    throw e;
  }
}
