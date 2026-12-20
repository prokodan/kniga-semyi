"use server";
// А-шапка (#1663, флаг account_nav): «Покупки» → «Отправить чек на почту». Право — pay у книги заказа (lib/authz,
// requireMemberAction: в кабинете это владелец); письмо — тот же шаблон receipt, что после оплаты, через порт почты владельцу.
// Демо-оплата чеком не является — для неё кнопки нет, и ручка отказывает.
// А2 (#1666): лимит — раз в 10 минут на заказ и 5 в сутки на аккаунт; сверх — «Чек уже отправлен, проверьте почту и «Спам»».
import { redirect } from "next/navigation";
import { receiptResendable } from "@/lib/account/orders";
import { accountsOn, requireAccount } from "@/lib/auth/server";
import { requireMemberAction } from "@/lib/authz/server";
import { paymentsStore } from "@/lib/db/payments";
import { flag } from "@/lib/flags";
import { mailOwner } from "@/lib/mail/recipient";
import { receiptParams } from "@/lib/payments/after-paid";

const isId = (s: string) => /^[0-9a-f-]{36}$/i.test(s);

export async function resendReceiptAction(fd: FormData) {
  if (!accountsOn() || !flag("account_nav")) redirect("/account");
  const me = await requireAccount("/account/orders");
  const familyId = String(fd.get("family") ?? "");
  const orderId = String(fd.get("order") ?? "");
  let result: "sent" | "fail" | "limit" = "fail";
  if (isId(familyId) && isId(orderId)) {
    try {
      await requireMemberAction(familyId, "pay");
      const order = await paymentsStore().getOrder(orderId);
      if (order && order.family_id === familyId && receiptResendable(order)) {
        // А2 (#1666): не чаще раза в 10 минут на заказ и не больше 5 в сутки на аккаунт (auth_rate, ключи — HMAC id)
        const rate = await me.service.receiptRate(me.accountId, orderId);
        if (!rate.ok) result = "limit";
        else if (await mailOwner(familyId, "receipt", receiptParams(order))) {
          await me.service.noteReceipt(me.accountId, orderId);
          result = "sent";
        }
      }
    } catch (e) {
      // отказ прав (AuthzError) или сбой базы — «не получилось», без подробностей; в лог — без семьи и почты
      console.warn("[account] чек повторно:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    }
  }
  redirect(`/account/orders?receipt=${result}${result !== "fail" && isId(orderId) ? `#o-${orderId}` : ""}`);
}
