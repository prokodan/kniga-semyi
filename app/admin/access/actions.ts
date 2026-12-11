"use server";
// А5-1 (флаг staff_v1): break-glass — запрос, подтверждение, закрытие. Правила и журнал — lib/staff/breakglass.ts; права —
// lib/authz (open_grant — запрос и закрытие, approve_grant — подтверждение); только сотрудник кодом на почту со свежим кодом.
import { revalidatePath } from "next/cache";
import { clock } from "@/lib/staff/breakglass";
import { breakGlass } from "@/lib/staff/server";
import { backWith, superAction } from "../_lib/super";

const PATH = "/admin/access";
const str = (fd: FormData, k: string) => {
  const v = fd.get(k);
  return typeof v === "string" ? v.trim() : "";
};
const alertNote = (a?: { sent: boolean; reason?: string }) => (!a ? "" : a.sent ? " · тревога ушла в бот" : ` · тревога в бот НЕ ушла: ${a.reason ?? "причина неизвестна"}`);

export async function requestGrantAction(fd: FormData) {
  const { staff, ipHash } = await superAction(PATH, { action: "open_grant" }, { fresh: true });
  const bg = breakGlass();
  if (!bg || !staff) backWith(PATH, "err", "Хранилище суперадминки не настроено (DATABASE_URL).");
  const r = await bg.request({ staffId: staff.row.id, familyId: str(fd, "family"), reason: str(fd, "reason"), ticket: str(fd, "ticket"), ipHash });
  if (!r.ok) backWith(PATH, "err", r.message);
  revalidatePath(PATH);
  backWith(PATH, "ok", `Запрос записан в журнал семьи. Подтвердить сам можно с ${clock(r.value.not_before)}, если других суперадминов нет${alertNote(r.alert)}.`, `grant-${r.value.id}`);
}

export async function approveGrantAction(fd: FormData) {
  const { staff, ipHash } = await superAction(PATH, { action: "approve_grant" }, { fresh: true });
  const bg = breakGlass();
  if (!bg || !staff) backWith(PATH, "err", "Хранилище суперадминки не настроено (DATABASE_URL).");
  const r = await bg.approve({ staffId: staff.row.id, grantId: str(fd, "grant"), ipHash });
  if (!r.ok) backWith(PATH, "err", r.message);
  revalidatePath(PATH);
  revalidatePath("/admin/families");
  backWith(PATH, "ok", `Доступ открыт автору запроса до ${clock(r.value.expires_at!)}: имя, ссылки и тексты семьи в админке · запись в журнале семьи${alertNote(r.alert)}.`, `grant-${r.value.id}`);
}

export async function closeGrantAction(fd: FormData) {
  const { staff, ipHash } = await superAction(PATH, { action: "open_grant" });
  const bg = breakGlass();
  if (!bg || !staff) backWith(PATH, "err", "Закрыть может суперадмин, вошедший кодом на почту.");
  const r = await bg.close({ staffId: staff.row.id, grantId: str(fd, "grant"), ipHash });
  if (!r.ok) backWith(PATH, "err", r.message);
  revalidatePath(PATH);
  revalidatePath("/admin/families");
  const what = r.value.close_reason === "manual" ? "Доступ закрыт" : r.value.close_reason === "cancelled" ? "Запрос отменён" : "Запрос отклонён";
  backWith(PATH, "ok", `${what} · запись в журнале семьи.`);
}
