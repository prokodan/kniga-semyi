// П0: правила перехода заказа печати — одни для памяти и Kysely. Чистые функции: хранилище читает строку под замком, спрашивает здесь
// и записывает ответ.
import { cancellable, canMove, dueAt, MOVES, stageOf } from "@/lib/print/flow";
import type { PrintMoveInput, PrintMoveRefusal, PrintOrderRow } from "@/lib/print/orders";

export type OrderPatch = Partial<Omit<PrintOrderRow, "id" | "number">>;

const clip = (v: string | null | undefined, max: number): string | null => v?.trim().slice(0, max) || null;

export function planMove(o: PrintOrderRow, i: PrintMoveInput, now: Date): { ok: true; patch: OrderPatch; reason: string | null } | { ok: false; code: PrintMoveRefusal } {
  if (i.partnerId !== undefined && o.partner_id !== i.partnerId) return { ok: false, code: "not_found" };
  if (i.side === "partner" && i.partnerId === undefined) return { ok: false, code: "not_found" }; // партнёр без своего id не ходит
  if (i.rev !== undefined && i.rev !== o.rev) return { ok: false, code: "stale" };
  if (!canMove(i.move, o.status, i.side)) return { ok: false, code: "not_allowed" };
  const reason = clip(i.reason, 500);
  if (MOVES[i.move].reason && !reason) return { ok: false, code: "need_reason" };

  const at = now.toISOString();
  const patch: OrderPatch = { status: MOVES[i.move].to, rev: o.rev + 1, changed_at: at };
  switch (i.move) {
    case "assign":
    case "handover": {
      const a = i.assign;
      if (!a) return { ok: false, code: "need_partner" };
      Object.assign(patch, {
        partner_id: a.partnerId,
        tariff_id: a.tariffId,
        partner_sum: a.sum,
        partner_currency: a.currency,
        lead_days: a.leadDays,
        assigned_at: at,
        accepted_at: null,
        due_at: null,
      } satisfies OrderPatch);
      break;
    }
    case "take":
      Object.assign(patch, { partner_id: null, tariff_id: null, partner_sum: null, partner_currency: null, lead_days: null, assigned_at: null, accepted_at: at, due_at: null } satisfies OrderPatch);
      break;
    case "accept":
      Object.assign(patch, { accepted_at: at, due_at: o.lead_days ? dueAt(now, o.lead_days).toISOString() : null } satisfies OrderPatch);
      break;
    case "file_fixed":
      if (i.file) Object.assign(patch, { file_id: i.file.id, pages: i.file.pages, pages_bw: i.file.bw, pages_color: i.file.color, pages_photo: i.file.photo } satisfies OrderPatch);
      break;
    case "start_print":
      patch.printing_at = at;
      break;
    case "ready":
      patch.ready_at = at;
      break;
    case "send": {
      const tracking = clip(i.tracking, 60);
      if (!tracking) return { ok: false, code: "need_tracking" };
      Object.assign(patch, { tracking, carrier: clip(i.carrier, 60), sent_at: at } satisfies OrderPatch);
      break;
    }
    case "deliver":
      patch.delivered_at = at;
      break;
    case "reprint":
      // та же строка, денег второй раз не берём; прежний трек больше не про эту книгу
      Object.assign(patch, { reprints: o.reprints + 1, printing_at: at, ready_at: null, sent_at: null, delivered_at: null, tracking: null, carrier: null, due_at: o.lead_days ? dueAt(now, o.lead_days).toISOString() : null } satisfies OrderPatch);
      break;
  }
  return { ok: true, patch, reason };
}

/**
 * П6: отметка заказа оплаты за этим переходом. Перепечатка уже отправленной книги обновляет день отметки: адрес семьи живёт 30 дней от неё
 * (lib/payments/delivery-server.ts), и новой посылке он ещё понадобится.
 */
export const paymentStage = (o: Pick<PrintOrderRow, "sent_at">, m: PrintMoveInput["move"]): ReturnType<typeof stageOf> => (m === "reprint" && o.sent_at ? "shipped" : stageOf(m));

/** П6: куда за этим переходом идёт заявка центра (org_prints). Брак и перепечатка её не трогают: единицы уже потрачены один раз. */
export const centerStep = (m: PrintMoveInput["move"]): "printing" | "sent" | "handed" | "cancelled" | null =>
  m === "start_print" ? "printing" : m === "send" ? "sent" : m === "deliver" ? "handed" : m === "cancel" ? "cancelled" : null;
/** Центр не согласен — перехода нет: печатать нечего или отменять поздно. «Отправлен» и «Доставлен» не держим: книга уже в пути. */
export const centerRefusal = (step: ReturnType<typeof centerStep>): "order_closed" | "not_allowed" | null => (step === "printing" ? "order_closed" : step === "cancelled" ? "not_allowed" : null);
/** Кто сделал — для журнала центра. Партнёра центр не видит: для него это команда. */
export const centerActor = (i: Pick<PrintMoveInput, "side" | "actor">): { kind: "support" | "job"; ref: string | null } => (i.side === "system" ? { kind: "job", ref: null } : { kind: "support", ref: i.side === "us" ? (i.actor ?? null) : null });

/** П6: файл появился у заказа позже самого заказа. Дополняем строку, пока файла нет и печать не началась. */
export function planFile(o: PrintOrderRow, f: NonNullable<PrintMoveInput["file"]>, overPackage: boolean, now: Date): OrderPatch | null {
  if (o.file_id !== null || !cancellable(o.status)) return null;
  return { file_id: f.id, pages: f.pages, pages_bw: f.bw, pages_color: f.color, pages_photo: f.photo, over_package: overPackage, rev: o.rev + 1, changed_at: now.toISOString() };
}

/** Сначала срок (ближайшие и просроченные), потом без срока; при равенстве — старые первыми. */
export function byDue(a: PrintOrderRow, b: PrintOrderRow): number {
  if (a.due_at !== b.due_at) {
    if (a.due_at === null) return 1;
    if (b.due_at === null) return -1;
    return a.due_at < b.due_at ? -1 : 1;
  }
  return a.number - b.number;
}
