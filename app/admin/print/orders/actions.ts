"use server";
// П3 (#2163): действия с заказом печати. Право — print_orders (суперадмин и поддержка): без цен и денег. Двигает заказ только
// printOrders().move (rev и ключ повтора), отмену с возвратом — только printPayments().cancel: сначала печать, потом деньги.
import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { ASK_FIRST, confirmed } from "@/app/admin/_lib/confirm";
import { backWith } from "@/app/admin/_lib/super";
import { printOrders } from "@/lib/db/print/orders";
import { formatKzt } from "@/lib/payments/plans";
import { text } from "@/lib/print/admin/forms";
import { NO_STORE, printAction, quiet } from "@/lib/print/admin/gate";
import { EVENT, REFUSAL } from "@/lib/print/admin/words";
import { printFiles } from "@/lib/print/file";
import { canMove, MOVES, PRINT_MOVES, type PrintMove } from "@/lib/print/flow";
import { printChat } from "@/lib/print/messages";
import type { NewPrintOrder, PrintAssignee, PrintOrderRow } from "@/lib/print/orders";
import { isPartnerId } from "@/lib/print/partners";
import { printPayments, printPricing } from "@/lib/print/price";

const QUEUE = "/admin/print";
/** Нажать без вопроса можно только обычный следующий шаг; остальное спрашивает экран, а сервер проверяет ответ. */
const ASKS: ReadonlySet<PrintMove> = new Set<PrintMove>(["take", "handover", "decline", "file_problem", "start_print", "defect", "reprint", "cancel"]);

async function onOrder(fd: FormData) {
  const id = text(fd, "id");
  if (!isPartnerId(id)) redirect(QUEUE);
  const path = `${QUEUE}/orders/${id}`;
  const a = await printAction(path, "print_orders");
  const orders = printOrders();
  if (!orders) backWith(path, "err", NO_STORE);
  const order = await quiet("заказ печати", () => orders.get(id));
  if (!order) backWith(QUEUE, "err", REFUSAL.not_found);
  const key = text(fd, "key");
  return { id, path, order, orders, by: a.by, key: isPartnerId(key) ? key : randomUUID() };
}

/** Последний файл книги, который семья уже подтвердила: с ним партнёр проверяет заново. Нового нет — остаётся прежний. */
async function newFile(o: PrintOrderRow): Promise<NewPrintOrder["file"] | undefined> {
  if (!o.family_id) return undefined;
  const f = await printFiles()?.current(o.family_id, o.kind);
  if (!f?.pages || f.status !== "ready" || f.stale || !f.confirmedAt || f.id === o.file_id) return undefined;
  return { id: f.id, pages: f.pages.total, bw: f.pages.bw, color: f.pages.color, photo: f.pages.photo };
}

export async function moveAction(fd: FormData): Promise<void> {
  const { id, path, order, orders, by, key } = await onOrder(fd);
  const move = PRINT_MOVES.find((m) => m === text(fd, "move"));
  if (!move || move === "cancel" || !canMove(move, order.status, "us")) backWith(path, "err", REFUSAL.not_allowed);
  if (ASKS.has(move) && !confirmed(fd)) backWith(path, "err", ASK_FIRST);
  const reason = text(fd, "reason").slice(0, 500);
  if (MOVES[move].reason && !reason) backWith(path, "err", REFUSAL.need_reason);

  let assign: PrintAssignee | undefined;
  if (move === "assign" || move === "handover") {
    const pricing = printPricing();
    if (!pricing) backWith(path, "err", "Передача партнёру ещё не подключена. Ничего не изменилось.");
    const to = text(fd, "partner");
    const list = await quiet("кому отдать", () => pricing.assignees(id));
    if (!list) backWith(path, "err", NO_STORE);
    const found = list.find((x) => x.partnerId === to);
    if (!found) backWith(path, "err", "Этому партнёру заказ сейчас не отдать: он на паузе или у него нет тарифа. Выберите другого.");
    assign = { partnerId: found.partnerId, tariffId: found.tariffId, sum: found.sum, currency: found.currency, leadDays: found.leadDays };
  }
  const file = move === "file_fixed" ? await quiet("новый файл", () => newFile(order)) : undefined;
  const r = await quiet("переход заказа", () =>
    orders.move({
      id,
      move,
      side: "us",
      key,
      rev: Number(text(fd, "rev")) || 0,
      actor: by,
      reason: reason || null,
      tracking: text(fd, "tracking").slice(0, 60) || null,
      carrier: text(fd, "carrier").slice(0, 60) || null,
      ...(assign ? { assign } : {}),
      ...(file ? { file } : {}),
    }),
  );
  if (!r) backWith(path, "err", NO_STORE);
  if (!r.ok) backWith(path, "err", REFUSAL[r.code]);
  backWith(path, "ok", move === "file_fixed" ? (file ? "Отдали партнёру новый файл. Он проверит его заново." : "Вернули партнёру на проверку тот же файл: нового, подтверждённого семьёй, нет.") : `Отметили: ${EVENT[move]?.toLowerCase() ?? move}.`);
}

const CANCEL_NO = {
  not_found: REFUSAL.not_found,
  not_allowed: "Книга уже в печати или заказ закрыт: вернуть деньги за печать нельзя.",
  refund_failed: "Печать отменена, а деньги не вернулись. Верните их в карточке семьи: Админка → Семьи.",
} as const;

export async function cancelAction(fd: FormData): Promise<void> {
  const { id, path, order, by, key } = await onOrder(fd);
  if (!confirmed(fd)) backWith(path, "err", ASK_FIRST);
  const reason = text(fd, "reason").slice(0, 500);
  if (!reason) backWith(path, "err", REFUSAL.need_reason);
  if (order.source !== "family") backWith(path, "err", "Заказ центра отменяют в очереди центров: там вернётся единица пакета.");
  const payments = printPayments();
  if (!payments) backWith(path, "err", "Отмена с возвратом ещё не подключена. Ничего не изменилось.");
  const r = await quiet("отмена с возвратом", () => payments.cancel({ printOrderId: id, reason, by, key }));
  if (!r) backWith(path, "err", "Не получилось. Обновите страницу: если заказ уже отменён, проверьте возврат.");
  if (!r.ok) backWith(path, "err", CANCEL_NO[r.code]);
  backWith(path, "ok", r.refundKzt > 0 ? `Заказ отменён, семье возвращаем ${formatKzt(r.refundKzt)}.` : "Заказ отменён. Возвращать нечего: за печать не платили или деньги уже вернули.");
}

export async function sayAction(fd: FormData): Promise<void> {
  const { id, path, order, by } = await onOrder(fd);
  const chat = printChat();
  const words = text(fd, "text");
  if (!chat || !order.partner_id) backWith(path, "err", "Написать сейчас некому: у заказа нет партнёра.", "chat");
  if (!words || words.length > 2000) backWith(path, "err", "Сообщение — до 2000 знаков.", "chat");
  const partnerId = order.partner_id;
  const ok = await quiet("сообщение партнёру", () => chat.send({ orderId: id, partnerId, side: "us", author: by, text: words, id: text(fd, "key") }));
  backWith(path, ok ? "ok" : "err", ok ? "Отправили партнёру." : "Не отправилось. Скопируйте текст и попробуйте ещё раз.", "chat");
}
