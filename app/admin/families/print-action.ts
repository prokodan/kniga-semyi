"use server";
// S3d (#1015, #1005; флаг payments_v2): отметка печати на странице «Печать» — «Передано в типографию» → «Отправлено семье».
// Право — сотрудник сервиса (service_manage, lib/authz). Сначала строка access_log (№ заказа и этап, без ПД), потом отметка.
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { appendAccessLog } from "@/lib/db/access-log";
import { requireActor } from "@/lib/authz/server";
import { PRINT_STATUS_RU } from "@/lib/payments/print";
import { paymentsV2, serverPayments } from "@/lib/payments/server";
import { PaymentError } from "@/lib/payments/service";
import type { Delivery } from "@/lib/payments/delivery";
import { printOrders } from "@/lib/db/print/orders";
import { printPartnersOn } from "@/lib/print/on";
import { eraseDelivery, readDelivery } from "@/lib/payments/delivery-server";
import type { OrderRow } from "@/lib/payments/store";
import { clientIp } from "../ai/_lib/attempts";
import { adminActorId, ipHash } from "../_lib/privacy";
import { ASK_FIRST, confirmed } from "../_lib/confirm";
import { NO_RIGHT } from "../_lib/texts";

const PAGE = "/admin/centers/print";

function back(raw: FormDataEntryValue | null, kind: "ok" | "err", message: string): never {
  const path = typeof raw === "string" && /^\/admin\/(families|centers\/print)(\?[^#]*)?$/.test(raw) ? raw : PAGE;
  const u = new URL(path, "http://x");
  u.searchParams.delete("ok");
  u.searchParams.delete("err");
  u.searchParams.set(kind, message);
  redirect(`${u.pathname}${u.search}#print`);
}

async function log(order: OrderRow, action: string, reason: string) {
  await appendAccessLog({
    actor_kind: "operator",
    actor_id: await adminActorId(),
    family_id: order.family_id,
    action,
    resource: `order:${order.number}`,
    reason_code: reason,
    ticket: null,
    ip_hash: ipHash(clientIp(await headers())),
  });
}

const staff = async () => requireActor("staff", { action: "service_manage" }).then(() => true, () => false);
const orderOf = async (id: string) => (paymentsV2() && /^[0-9a-f-]{36}$/.test(id) ? serverPayments().getStatus(id) : null);

/** П6: заказ печати этой семьи в общей очереди. null — флаг выключен или печать старая: её ведём здесь. */
const ledBy = async (orderId: string) => (printPartnersOn() ? ((await printOrders()?.byOrder(orderId)) ?? null) : null);

/** 2А (#1910): адрес доставки — по кнопке, после записи в журнал доступа семьи; ни в адрес страницы, ни в логи он не попадает. */
export async function printAddressAction(orderId: string): Promise<{ delivery: Delivery } | { error: string }> {
  if (!(await staff())) return { error: NO_RIGHT };
  const order = await orderOf(String(orderId));
  if (!order) return { error: "Заказ не найден." };
  try {
    await log(order, "print_delivery", "print");
  } catch {
    return { error: "Журнал доступа не записался — адрес не показан." };
  }
  const delivery = await readDelivery(order).catch(() => null);
  return delivery ? { delivery } : { error: "Адреса нет или он не читается — попросите семью указать его в кабинете книги." };
}

/** 2А (#1910): «Вручена» — книга у семьи, адрес больше не нужен: стереть. Только после «Отправлено семье». */
export async function printDeliveredAction(fd: FormData) {
  const ret = fd.get("return");
  if (!(await staff())) back(ret, "err", NO_RIGHT);
  if (!confirmed(fd)) back(ret, "err", ASK_FIRST); // адрес сотрётся
  const order = await orderOf(String(fd.get("order") ?? ""));
  if (!order) back(ret, "err", "Заказ не найден.");
  const led = await ledBy(order.id);
  if (led && led.status !== "delivered") back(ret, "err", `Сначала отметьте «Доставлен» в заказе печати № ${led.number}.`);
  if (order.print_stage !== "shipped") back(ret, "err", "Сначала отметьте «Отправлено семье».");
  try {
    await log(order, "print_delivered", "print");
  } catch {
    back(ret, "err", "Журнал доступа не записался — отметка не сделана.");
  }
  await eraseDelivery(order.id);
  revalidatePath(PAGE);
  back(ret, "ok", `Заказ № ${order.number}: вручена, адрес доставки стёрт`);
}

export async function printStageAction(fd: FormData) {
  const ret = fd.get("return");
  if (!(await staff())) back(ret, "err", NO_RIGHT);
  if (!paymentsV2()) back(ret, "err", "Печать отмечается с флагом payments_v2.");
  const orderId = String(fd.get("order") ?? "");
  const stage = String(fd.get("stage") ?? "");
  if (!/^[0-9a-f-]{36}$/.test(orderId)) back(ret, "err", "Заказ не найден.");
  if (stage !== "sent_to_print" && stage !== "shipped") back(ret, "err", "Неизвестная отметка печати.");
  if (stage === "sent_to_print" && !confirmed(fd)) back(ret, "err", ASK_FIRST); // семья теряет возврат за печать
  const p = serverPayments();
  const order = await p.getStatus(orderId);
  if (!order) back(ret, "err", "Заказ не найден.");
  const led = await ledBy(order.id);
  if (led) back(ret, "err", `Этот заказ ведёт общая очередь: откройте заказ печати № ${led.number}.`);
  try {
    await log(order, "print_stage", stage);
  } catch {
    back(ret, "err", "Журнал доступа не записался — отметка не сделана.");
  }
  try {
    const done = await p.setPrintStage(order.id, stage);
    revalidatePath(PAGE);
    back(ret, "ok", `Заказ № ${done.number}: печать — ${PRINT_STATUS_RU[stage]}`);
  } catch (e) {
    if (e instanceof PaymentError) back(ret, "err", e.message);
    throw e;
  }
}
