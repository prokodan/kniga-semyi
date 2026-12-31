import "server-only";
// П6 (docs/v3/PRINT.md §7 «Центры»): письмо руководителям центра «книга в пути» — то же, что уходило с прежней страницы «Печать». Теперь
// «Отправлен» отмечают в общей очереди, письмо ставит задание печати. В задании только id заказа: центр и номер книги читаем перед отправкой.
import { requireCenterStore } from "@/lib/db/centers";
import { requireCareStore } from "@/lib/db/centers/care";
import { centerMailUrl, sendCenterMail } from "@/lib/mail/centers/send";
import { mailManagers, type Mail } from "./mail-account";
import { centerOrders, OLD_QUEUE } from "./print-orders";

export async function mailCenterSent(i: { order: string; origin: string }, mail: Mail = sendCenterMail): Promise<{ sent: number } | { skipped: string }> {
  const orders = centerOrders();
  const o = await orders?.get(i.order);
  if (!orders || o?.source !== "center" || !o.org_print_id) return { skipped: "order" };
  // отправили в прежней очереди: оттуда письмо уже ушло
  if ((await orders.events(o.id)).find((e) => e.action === "send")?.actor === OLD_QUEUE) return { skipped: "old_queue" };
  const print = await requireCareStore().teamPrint(o.org_print_id);
  const org = print && (await requireCenterStore().org(print.org_id));
  if (!org) return { skipped: "center" };
  let failed = false;
  const watched: Mail = async (...a) => {
    try {
      return await mail(...a);
    } catch (e) {
      failed = true;
      throw e;
    }
  };
  const sent = await mailManagers(org, { kind: "print_sent", center: org.name, url: centerMailUrl("/center/print", i.origin), vars: { n: String(print.bookNumber) } }, watched);
  if (!sent && failed) throw new Error("mail_failed"); // не ушло никому — очередь повторит; ушло хоть кому-то — второй раз не шлём
  return sent ? { sent } : { skipped: "no_people" };
}
