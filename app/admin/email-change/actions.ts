"use server";
// Ф9 (#2042, флаг support_email_change): действия «Сменить почту человеку». Правила, журнал и лимиты — lib/staff/email-change.ts; здесь — право
// (lib/authz, service_manage) и сотрудник, вошедший кодом на почту. По запасному PIN ничего не делается. Найти, начать и подтвердить —
// со свежим кодом (≤ 10 мин); остановить можно и без него.
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { StaffOutcome } from "@/lib/staff/email-change";
import { emailChange, supportEmailOn } from "@/lib/staff/email-change-server";
import { backWith, superAction } from "../_lib/super";

const PATH = "/admin/email-change";
const str = (fd: FormData, k: string) => {
  const v = fd.get(k);
  return typeof v === "string" ? v.trim() : "";
};

/** Ответ формы: сообщение рядом с кнопкой. shown — тексты писем на тестовом сайте (адаптер dev), в проде пусто. */
export type EmailChangeAnswer = { ok: boolean; message: string; id?: string; shown?: string[] };

async function gate(o: { fresh?: boolean } = {}) {
  if (!supportEmailOn()) redirect("/admin");
  const { staff, ipHash } = await superAction(PATH, { action: "service_manage" }, o);
  const ec = emailChange(await headers());
  if (!staff) backWith(PATH, "err", "Это действие — только для сотрудника, вошедшего кодом на почту (не по PIN).");
  if (!ec) backWith(PATH, "err", "Смена почты не настроена: нужны DATABASE_URL, AUTH_PEPPER и ACCOUNT_KEY.");
  return { ec, who: { staffId: staff.row.id, ipHash } };
}
const no = (r: Extract<StaffOutcome<unknown>, { ok: false }>): EmailChangeAnswer => ({ ok: false, message: r.message });

/** Почта ищется только телом формы: в адресе страницы, истории и логах её нет — дальше идёт id аккаунта. */
export async function findAccountAction(_prev: EmailChangeAnswer | null, fd: FormData): Promise<EmailChangeAnswer | null> {
  const { ec, who } = await gate({ fresh: true });
  const r = await ec.find({ ...who, email: str(fd, "email") });
  if (!r.ok) return no(r);
  redirect(`${PATH}?account=${r.value.accountId}`);
}

export async function startChangeAction(_prev: EmailChangeAnswer | null, fd: FormData): Promise<EmailChangeAnswer | null> {
  const { ec, who } = await gate({ fresh: true });
  const r = await ec.start({ ...who, accountId: str(fd, "account"), newEmail: str(fd, "email"), basis: str(fd, "basis"), ticket: str(fd, "ticket") });
  revalidatePath(PATH);
  if (!r.ok) return no(r);
  const old = r.value.oldRejected ? "Прежний адрес письма не принимает — предупредить там некого." : "На прежний адрес ушло письмо с кнопкой «Это не я».";
  return { ok: true, message: `Заявка начата. На новую почту ушли код и ссылка, код вводит сам человек. ${old}`, id: r.value.id, shown: r.value.shown };
}

export async function resendLetterAction(_prev: EmailChangeAnswer | null, fd: FormData): Promise<EmailChangeAnswer | null> {
  const { ec, who } = await gate({ fresh: true });
  const r = await ec.resend({ ...who, id: str(fd, "id") });
  revalidatePath(PATH);
  return r.ok ? { ok: true, message: "Новое письмо отправлено. Прежние ссылка и код больше не подходят.", shown: r.value.shown } : no(r);
}

export async function approveChangeAction(_prev: EmailChangeAnswer | null, fd: FormData): Promise<EmailChangeAnswer | null> {
  const { ec, who } = await gate({ fresh: true });
  const r = await ec.approve({ ...who, id: str(fd, "id") });
  revalidatePath(PATH);
  return r.ok ? { ok: true, message: "Подтверждено. Почта сменится сама, когда пройдут 24 часа." } : no(r);
}

export async function stopChangeAction(_prev: EmailChangeAnswer | null, fd: FormData): Promise<EmailChangeAnswer | null> {
  const { ec, who } = await gate();
  const r = await ec.stopByStaff({ ...who, id: str(fd, "id") });
  revalidatePath(PATH);
  return r.ok ? { ok: true, message: "Смена остановлена, почта прежняя." } : no(r);
}
