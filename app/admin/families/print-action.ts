"use server";
// S3d (#1015, #1005; флаг payments_v2): отметка печати в /admin/families — «Передано в типографию» → «Отправлено семье».
// Право — сотрудник сервиса (service_manage, lib/authz). Сначала строка access_log (№ заказа и этап, без ПД), потом отметка.
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { env } from "@/lib/env";
import { appendAccessLog } from "@/lib/db/access-log";
import { requireActor } from "@/lib/authz/server";
import { PRINT_STATUS_RU } from "@/lib/payments/print";
import { paymentsV2, serverPayments } from "@/lib/payments/server";
import { PaymentError } from "@/lib/payments/service";
import { clientIp } from "../ai/_lib/attempts";
import { adminActorId, ipHash } from "../_lib/privacy";

function back(raw: FormDataEntryValue | null, kind: "ok" | "err", message: string): never {
  const path = typeof raw === "string" && /^\/admin\/families(\?[^#]*)?$/.test(raw) ? raw : "/admin/families";
  const u = new URL(path, "http://x");
  u.searchParams.delete("ok");
  u.searchParams.delete("err");
  u.searchParams.set(kind, message);
  redirect(`${u.pathname}${u.search}#print`);
}

export async function printStageAction(fd: FormData) {
  const ret = fd.get("return");
  if (!env.adminPin() || !(await requireActor("staff", { action: "service_manage" }).then(() => true, () => false))) {
    back(ret, "err", "Сессия истекла — введите PIN ещё раз в /admin.");
  }
  if (!paymentsV2()) back(ret, "err", "Печать отмечается с флагом payments_v2.");
  const orderId = String(fd.get("order") ?? "");
  const stage = String(fd.get("stage") ?? "");
  if (!/^[0-9a-f-]{36}$/.test(orderId)) back(ret, "err", "Заказ не найден.");
  if (stage !== "sent_to_print" && stage !== "shipped") back(ret, "err", "Неизвестная отметка печати.");
  const p = serverPayments();
  const order = await p.getStatus(orderId);
  if (!order) back(ret, "err", "Заказ не найден.");
  try {
    await appendAccessLog({
      actor_kind: "operator",
      actor_id: await adminActorId(),
      family_id: order.family_id,
      action: "print_stage",
      resource: `order:${order.number}`,
      reason_code: stage,
      ticket: null,
      ip_hash: ipHash(clientIp(await headers())),
    });
  } catch {
    back(ret, "err", "Журнал доступа не записался — отметка не сделана.");
  }
  try {
    const done = await p.setPrintStage(order.id, stage);
    revalidatePath("/admin/families");
    back(ret, "ok", `Заказ № ${done.number}: печать — ${PRINT_STATUS_RU[stage]}`);
  } catch (e) {
    if (e instanceof PaymentError) back(ret, "err", e.message);
    throw e;
  }
}
