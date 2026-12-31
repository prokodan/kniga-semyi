"use server";
// Ц8 (docs/v3/CENTERS.md §8.6): статус заявки центра на печать. Сначала строка в журнале команды, потом шаг: списание, возврат на баланс и
// строку журнала центра хранилище делает одной транзакцией.
import { headers } from "next/headers";
import { requestOrigin } from "@/lib/auth/server";
import { logTeamAction } from "@/lib/centers/events";
import { mailManagers } from "@/lib/centers/mail-account";
import { closeCenterPrint, ordersOfPrints } from "@/lib/centers/print-orders";
import { requireCenterStore } from "@/lib/db/centers";
import { requireCareStore, UUID } from "@/lib/db/centers/care";
import { centerMailUrl } from "@/lib/mail/centers/send";
import { PRINT_STATUSES, type PrintStatus } from "@/lib/types";
import { backWith } from "../../_lib/super";
import { centersAction } from "../_lib/gate";

const PAGE = "/admin/centers/print";
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const DONE: Record<PrintStatus, string> = { new: "", printing: "Заявка в печати.", sent: "Отмечено: отправлена.", handed: "Отмечено: вручена. Адрес удалён.", cancelled: "Заявка отменена." };

export async function printStatusAction(fd: FormData): Promise<void> {
  const { staff, actor } = await centersAction(PAGE, "orgs_help");
  const id = str(fd, "id");
  const to = PRINT_STATUSES.find((s) => s === str(fd, "to"));
  if (!UUID.test(id) || !to) backWith(PAGE, "err", "Такой заявки нет.");
  let r: "ok" | "bad" | "gone" | "no_book" | "led" | "fail" = "fail";
  let mailed: number | null = null;
  try {
    const store = requireCareStore();
    const print = await store.teamPrint(id);
    if (!print) r = "gone";
    else if (to !== "cancelled" && (await ordersOfPrints([id])).has(id)) r = "led"; // П6: шаги этой заявки — в заказе общей очереди
    else {
      await logTeamAction(staff, print.org_id, `print_${to}`, { ref: `print:${id}` });
      r = await store.movePrintTo(id, to, actor);
      if (r === "ok" && to === "cancelled") await closeCenterPrint(id, "us", actor.ref);
      const org = r === "ok" && (to === "sent" || to === "cancelled") ? await requireCenterStore().org(print.org_id) : null;
      if (org) mailed = await mailManagers(org, { kind: to === "sent" ? "print_sent" : "print_cancelled", center: org.name, url: centerMailUrl("/center/print", requestOrigin(await headers()) ?? ""), vars: { n: String(print.bookNumber) } });
    }
  } catch (e) {
    console.error("[centers] админка, печать:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
  }
  if (r === "ok") backWith(PAGE, "ok", `${DONE[to]}${mailed === null ? "" : mailed ? " Письмо руководителю отправлено." : " Письмо не ушло: сообщите руководителю сами."}`);
  if (r === "no_book") backWith(PAGE, "err", "Книги у центра больше нет. Заявку можно только отменить.");
  if (r === "led") backWith(PAGE, "err", "Эту заявку ведут в общей очереди: «Открыть заказ» у заявки.");
  if (r === "bad") backWith(PAGE, "err", "Статус уже изменили. Посмотрите, что сейчас у заявки.");
  backWith(PAGE, "err", r === "gone" ? "Такой заявки нет." : "Не получилось. Ничего не изменилось, попробуйте ещё раз.");
}
