import "server-only";
// П7 (docs/v3/PRINT.md §6–§7): сроки, заказы удалённых книг и письма печати. Что делать — lib/print/settle/watch.ts, письма — settle/mail.ts.
import type { JobDef } from "@/lib/jobs/types";
import { printPartnersOn } from "../on";
import { CENTER_SENT_MAIL, FAMILY_MAIL, KEEP_MAIL_MS, PARTNER_MAIL, type CancelResult } from "../settle/watch";

const UUID = /^[0-9a-f-]{36}$/;
const mail = { timeoutMs: 20_000, maxAttempts: 5, backoff: { baseMs: 60_000, capMs: 60 * 60_000 }, keepKey: true, keepDoneMs: KEEP_MAIL_MS, enabled: printPartnersOn } as const;

/** Книгу удалили: деньги возвращает П1, заказ центра и заказ без оплаты просто отменяем. */
async function cancelOrphan(o: { id: string; source: "family" | "center" }): Promise<CancelResult> {
  const { printPayments } = await import("../price");
  const { printOrders } = await import("@/lib/db/print/orders");
  const key = `deleted:${o.id}`;
  const reason = "Книгу удалили до печати";
  if (o.source === "family") {
    const r = await printPayments()?.cancel({ printOrderId: o.id, reason, by: "system", key });
    if (r?.ok) return "ok";
    if (r?.code === "refund_failed") return "refund_by_hand";
  }
  const moved = await printOrders()?.move({ id: o.id, move: "cancel", side: "system", key, reason });
  return !moved?.ok ? "failed" : o.source === "family" ? "refund_by_hand" : "ok";
}

export const dueJobs = (): JobDef[] => [
  {
    name: "print.watch",
    description: "П7 (флаг print_partners_v1): сроки печати (24 рабочих часа, день готовности, два дня без трек-номера), отмена заказов удалённых книг, письма о заказах — каждое один раз; заявки центров — в общую очередь (П6)",
    schedule: "*/10 * * * *",
    timeoutMs: 40_000,
    enabled: printPartnersOn,
    async run(_p, ctx) {
      const { settleStore } = await import("@/lib/db/print/settle");
      const store = settleStore();
      if (!store) return { note: { skipped: "store" } };
      // П6: заявки центров — в очередь до сроков и писем; свои ошибки сводка пишет в лог и тик не роняет
      await (await import("@/lib/centers/print-orders")).syncCenterPrints();
      const { watchPrint } = await import("../settle/watch");
      const { sendAccessAlert } = await import("@/lib/privacy/server");
      return { note: await watchPrint({ store, enqueue: ctx.enqueue, alert: async (t) => void (await sendAccessAlert(t)), cancel: cancelOrphan }, new Date(ctx.now())) };
    },
  },
  {
    ...mail,
    name: FAMILY_MAIL,
    description: "П7: письмо семье о печатной книге — оплачена, в печати, отправлена; на языке семьи, один раз на шаг",
    async run(p, ctx) {
      const m = await import("../settle/mail");
      if (typeof p.order !== "string" || !UUID.test(p.order) || !m.isFamilyStep(p.step)) return { note: { skipped: "payload" } };
      return { note: await m.mailFamilyStep({ order: p.order, step: p.step, origin: ctx.origin }) };
    },
  },
  {
    ...mail,
    name: PARTNER_MAIL,
    description: "П7: письмо типографии — новый заказ, пропущенный срок, ответ о доплате; номер заказа и ничего больше",
    async run(p, ctx) {
      const m = await import("../settle/mail");
      if (typeof p.order !== "string" || !UUID.test(p.order) || typeof p.partner !== "string" || !UUID.test(p.partner) || !m.isPartnerStep(p.step)) return { note: { skipped: "payload" } };
      return { note: await m.mailPartnerStep({ order: p.order, partner: p.partner, step: p.step, origin: ctx.origin, ...(typeof p.due === "string" ? { due: p.due } : {}) }) };
    },
  },
  {
    ...mail,
    name: CENTER_SENT_MAIL,
    description: "П6: письмо руководителям центра — напечатанная книга в пути; один раз на заявку",
    async run(p, ctx) {
      if (typeof p.order !== "string" || !UUID.test(p.order)) return { note: { skipped: "payload" } };
      return { note: await (await import("@/lib/centers/print-mail")).mailCenterSent({ order: p.order, origin: ctx.origin }) };
    },
  },
];
