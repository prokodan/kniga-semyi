import "server-only";
// П7: письма печати из очереди. В задании — только id: номер, трек-номер и адрес читаем перед отправкой. Состояние ушло дальше — письмо
// устарело и не уходит.
import { authEnv } from "@/lib/auth/config";
import { decryptField, emailAad } from "@/lib/auth/crypto";
import { authStore } from "@/lib/db/auth";
import { printOrders } from "@/lib/db/print/orders";
import { printDesk } from "@/lib/db/print/partner";
import { centerMailUrl, sendCenterMail } from "@/lib/mail/centers/send";
import type { CenterMailKind } from "@/lib/mail/centers";
import type { PrintFamilyMail } from "@/lib/mail/print/family";
import type { PrintOrderMail } from "@/lib/mail/print/orders";
import { cabinetLoginUrl, mailOwner, ownerEmail } from "@/lib/mail/recipient";
import type { PrintOrderStatus } from "../types";
import { trackingForMail, type FamilyStep, type PartnerStep } from "./watch";

export type MailNote = { sent: number } | { skipped: string };

const FAMILY: Readonly<Record<FamilyStep, { kind: PrintFamilyMail; stale: readonly PrintOrderStatus[] }>> = {
  paid: { kind: "print_family_paid", stale: ["printing", "ready", "sent", "delivered", "defect"] },
  printing: { kind: "print_family_printing", stale: ["sent", "delivered"] },
  sent: { kind: "print_family_sent", stale: [] },
};
const PARTNER: Readonly<Record<PartnerStep, { kind: PrintOrderMail; only?: readonly PrintOrderStatus[] }>> = {
  new_order: { kind: "print_new_order", only: ["new"] },
  not_accepted: { kind: "print_not_accepted", only: ["new"] },
  late: { kind: "print_late", only: ["accepted", "file_ok", "file_problem", "printing", "ready", "defect"] },
  no_tracking: { kind: "print_no_tracking", only: ["ready"] },
  surcharge_answer: { kind: "print_surcharge_answer" },
};
export const isFamilyStep = (v: unknown): v is FamilyStep => typeof v === "string" && Object.hasOwn(FAMILY, v);
export const isPartnerStep = (v: unknown): v is PartnerStep => typeof v === "string" && Object.hasOwn(PARTNER, v);

export async function mailFamilyStep(o: { order: string; step: FamilyStep; origin: string }): Promise<MailNote> {
  const row = await printOrders()?.get(o.order);
  const { kind, stale } = FAMILY[o.step];
  if (!row?.family_id || row.source !== "family") return { skipped: "order" };
  if (row.status === "cancelled" || stale.includes(row.status)) return { skipped: "stale" };
  if (!(await ownerEmail(row.family_id))) return { skipped: "no_owner" };
  const ok = await mailOwner(row.family_id, "center_mail", { kind, center: "", url: cabinetLoginUrl(row.family_id, o.origin), vars: { n: trackingForMail(row.tracking) } });
  if (!ok) throw new Error("mail_failed"); // очередь повторит
  return { sent: 1 };
}

/** День по Алматы, «31.12.2026». */
const day = (iso: string): string => new Date(Date.parse(iso) + 5 * 3_600_000).toISOString().slice(0, 10).split("-").reverse().join(".");

export async function mailPartnerStep(o: { order: string; partner: string; step: PartnerStep; due?: string; origin: string }): Promise<MailNote> {
  const row = await printOrders()?.get(o.order);
  const { kind, only } = PARTNER[o.step];
  // заказ уже у другой типографии — о новом событии по нему прежней не пишем
  if (!row || row.partner_id !== o.partner) return { skipped: "order" };
  if (only && !only.includes(row.status)) return { skipped: "stale" };
  const e = authEnv();
  const people = e.ok ? ((await printDesk()?.people(o.partner)) ?? []) : [];
  let sent = 0;
  let failed = 0;
  for (const p of people) {
    try {
      const a = e.ok ? await authStore()?.accountById(p.accountId) : null;
      const to = e.ok && a ? decryptField(e.keys.key, a.email_enc, emailAad(a.email_hmac)) : null;
      if (!to) continue;
      // у типографии нет сохранённого языка: кабинет открывается на русском, письма — тоже
      await sendCenterMail(to, { kind: kind satisfies CenterMailKind, center: "", url: centerMailUrl(`/print/orders/${o.order}`, o.origin), vars: { n: String(row.number), date: o.due ? day(o.due) : "" } }, "ru");
      sent++;
    } catch (err) {
      failed++;
      console.error(`[print] письмо ${kind}:`, err instanceof Error ? err.message.slice(0, 80) : "ошибка");
    }
  }
  if (!sent && failed) throw new Error("mail_failed"); // не ушло никому — очередь повторит; ушло хоть кому-то — второй раз не шлём
  return sent ? { sent } : { skipped: "no_people" };
}
