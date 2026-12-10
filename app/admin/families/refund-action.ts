"use server";
// S1а (флаг payments_v2): «Вернуть» заказ в /admin/families. Причина обязательна → строка access_log (до возврата) →
// provider.refund (демо — сразу) → заказ «возврат», права заказа (entitlements) сняты → семья снова видит стену оплаты /
// закрытую сказку. Сумма и позиции заказа остаются (Р16). Без ПД: в журнале — № заказа и код причины.
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { env } from "@/lib/env";
import { appendAccessLog } from "@/lib/db/access-log";
import { paymentsV2, serverPayments } from "@/lib/payments/server";
import { PaymentError } from "@/lib/payments/service";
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
  if (!/^[0-9a-f-]{36}$/.test(orderId)) back(ret, "err", "Заказ не найден.");
  if (!(REFUND_REASONS as readonly string[]).includes(reason)) back(ret, "err", "Выберите причину возврата.");
  const p = serverPayments();
  const order = await p.getStatus(orderId);
  if (!order) back(ret, "err", "Заказ не найден.");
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
    const done = await p.refund(order.id, reason);
    revalidatePath("/admin/families");
    back(ret, "ok", `Заказ № ${done.number}: ${done.status === "refunded" ? "возврат проведён, права сняты" : "возврат запрошен у провайдера"}`, `family-${order.family_id}`);
  } catch (e) {
    if (e instanceof PaymentError) back(ret, "err", e.message);
    throw e;
  }
}
