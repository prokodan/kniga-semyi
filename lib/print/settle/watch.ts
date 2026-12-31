// П7 (промпт §1.3, docs/v3/PRINT.md §6–§7): что делает задание печати за один тик — без базы и почты, всё приходит параметром.
//   1) книгу удалили до печати — заказ отменяем: висеть ему незачем;
//   2) просьбы о доплате по отменённым и переданным заказам снимаем;
//   3) сроки: одно предупреждение типографии и нам;
//   4) письма о новых событиях ставим в очередь. Ключ письма — заказ и шаг: второй тик, повтор и два тика сразу второго письма не дают.
import type { EnqueueSpec } from "@/lib/jobs/types";
import type { FreshEvent, SettleStore, WarnKind } from "./store";
import { overdue } from "./terms";

const DAY = 86_400_000;
/** Как давно событие ещё новость. Ключи писем живут дольше (keepDoneMs) — иначе письмо ушло бы второй раз */
export const FRESH_DAYS = 2;
export const KEEP_MAIL_MS = 5 * DAY;
export const FAMILY_MAIL = "print.family_mail";
export const PARTNER_MAIL = "print.partner_mail";
/** П6: руководителям центра — «книга в пути» */
export const CENTER_SENT_MAIL = "print.center_mail";

export type FamilyStep = "paid" | "printing" | "sent";
export type PartnerStep = "new_order" | "surcharge_answer" | WarnKind;

const WARN_TEXT: Readonly<Record<WarnKind, string>> = {
  not_accepted: "не принят за 24 рабочих часа",
  late: "срок прошёл",
  no_tracking: "готов больше двух дней, трек-номера нет",
};

export type CancelResult = "ok" | "refund_by_hand" | "failed";

export interface WatchDeps {
  store: SettleStore;
  enqueue(spec: EnqueueSpec): Promise<"queued" | "duplicate">;
  /** Нам: номера заказов и что случилось. Без имён и сумм */
  alert(text: string): Promise<void>;
  cancel(o: { id: string; number: number; source: "family" | "center" }): Promise<CancelResult>;
}

/** Предупреждения — днём по Алматы: ночное письмо о сроке никому не поможет. */
const dayTime = (now: Date): boolean => {
  const h = (now.getUTCHours() + 5) % 24;
  return h >= 9 && h < 21;
};

const familyStep = (e: FreshEvent): FamilyStep | null => (e.action === "create" ? "paid" : e.action === "start_print" ? "printing" : e.action === "send" ? "sent" : null);

const partnerMail = (step: PartnerStep, order: string, partner: string, tail: string): EnqueueSpec => ({ kind: PARTNER_MAIL, key: `${PARTNER_MAIL}:${order}:${step}:${tail}`, payload: { step, order, partner, ...(step === "late" ? { due: tail } : {}) } });

export async function watchPrint(d: WatchDeps, now: Date): Promise<Record<string, number>> {
  const r = { cancelled: 0, withdrawn: 0, warned: 0, mails: 0, failed: 0 };
  const put = async (spec: EnqueueSpec) => {
    if ((await d.enqueue(spec)) === "queued") r.mails++;
  };

  for (const o of await d.store.orphans()) {
    const res = await d.cancel(o).catch((): CancelResult => "failed");
    if (res === "failed") {
      r.failed++;
      continue;
    }
    r.cancelled++;
    await d.alert(`Печать: заказ №${o.number} отменён — книгу удалили до печати.${res === "refund_by_hand" ? " Деньги сами не вернулись: проверьте возврат в разделе «Заказы»." : ""}`);
  }
  r.withdrawn = await d.store.withdrawStale(now);

  if (dayTime(now)) {
    const lines: string[] = [];
    for (const o of await d.store.due()) {
      for (const w of overdue(o, now)) {
        const key = { orderId: o.id, kind: w.kind, dueAt: w.dueAt };
        if (!(await d.store.warn({ ...key, now }))) continue;
        try {
          if (o.partnerId) await put(partnerMail(w.kind, o.id, o.partnerId, w.dueAt));
        } catch (e) {
          await d.store.unwarn(key); // не встало в очередь — на следующем тике повторится
          throw e;
        }
        r.warned++;
        lines.push(`№${o.number} — ${WARN_TEXT[w.kind]}`);
      }
    }
    if (lines.length) await d.alert(`Печать, сроки: ${lines.slice(0, 20).join("; ")}${lines.length > 20 ? ` и ещё ${lines.length - 20}` : ""}. Раздел: Админка → Печать.`);
  }

  const since = new Date(now.getTime() - FRESH_DAYS * DAY);
  for (const e of await d.store.events(since)) {
    const step = familyStep(e);
    // книгу из пакета центра заказал центр: о ней он расскажет семье сам
    if (step && e.source === "family" && e.familyId) await put({ kind: FAMILY_MAIL, key: `${FAMILY_MAIL}:${e.orderId}:${step}`, payload: { step, order: e.orderId } });
    if (e.action === "send" && e.source === "center") await put({ kind: CENTER_SENT_MAIL, key: `${CENTER_SENT_MAIL}:${e.orderId}`, payload: { order: e.orderId } });
    if ((e.action === "assign" || e.action === "handover") && e.partnerId) await put(partnerMail("new_order", e.orderId, e.partnerId, String(e.eventId)));
  }
  for (const s of await d.store.decided(since)) await put(partnerMail("surcharge_answer", s.printOrderId, s.partnerId, s.id));
  return r;
}

/** Трек-номер в письме — только буквы, цифры, пробел и дефис: его вписывает типография, ссылка в письмо семье через него не попадёт. */
export const trackingForMail = (v: string | null): string => (v ?? "").replace(/[^\p{L}\d -]/gu, "").replace(/\s+/g, " ").trim().slice(0, 40) || "—";
