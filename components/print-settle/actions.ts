"use server";
// П7 (docs/v3/PRINT.md §7): типография просит доплату. Чей заказ — из входа: чужой просто не найдётся. Нам — тревога с номером заказа, без суммы
// и причины: они на экране «Доплаты».
import { notFound, redirect } from "next/navigation";
import { AuthzError, requirePartner } from "@/lib/authz/server";
import { isPartnerId } from "@/lib/print/partners";
import { printSettle } from "@/lib/print/settle";
import { parseAmount } from "@/lib/print/settle/store";
import { sendAccessAlert } from "@/lib/privacy/server";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

export async function askSurchargeAction(fd: FormData): Promise<void> {
  const id = str(fd, "id");
  if (!isPartnerId(id)) notFound();
  let ok = false;
  try {
    const e = await requirePartner("print_chat");
    const settle = printSettle();
    const amount = parseAmount(str(fd, "amount"));
    if (settle && amount !== null) {
      ok = (await settle.ask({ printOrderId: id, partnerId: e.partner.id, amount, reason: str(fd, "reason"), by: `partner:${e.actor.accountId ?? "-"}` })) === "ok";
      if (ok) {
        const [mine] = await settle.surcharges({ printOrderId: id, partnerId: e.partner.id });
        await sendAccessAlert(`Печать: типография просит доплату по заказу №${mine?.number ?? "?"}. Решить — в админке, «Деньги печати» → «Доплаты».`).catch(() => undefined);
      }
    }
  } catch (e) {
    if (e instanceof AuthzError && (e.verdict === "no_actor" || e.verdict === "off")) redirect("/print");
    if (!(e instanceof AuthzError)) console.error("[print] просьба о доплате:", e instanceof Error ? e.name : "ошибка");
  }
  redirect(`/print/orders/${id}?s=${ok ? "asked" : "no"}#surcharge`);
}
