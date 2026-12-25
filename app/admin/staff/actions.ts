"use server";
// А5-1 (флаг staff_v1): «Сотрудники» — добавить почту с ролью, сменить роль, выключить. Право staff_manage (суперадмин).
// Запасной PIN правит сотрудников, только пока в staff нет ни одного активного суперадмина (завести первого); дальше — только
// суперадмин кодом на почту со свежим кодом. Последнего суперадмина не снять. В бот — обезличенная строка (роль, без почты).
import { revalidatePath } from "next/cache";
import { authService } from "@/lib/auth/server";
import { staffStore } from "@/lib/db/staff";
import { envLabel, sendAccessAlert } from "@/lib/privacy/server";
import { staffHasSuperadmin } from "@/lib/staff/server";
import { isStaffRole, STAFF_ROLE_RU, type StaffRole } from "@/lib/staff/types";
import { actorRef, backWith, superAction } from "../_lib/super";

const PATH = "/admin/staff";
const str = (fd: FormData, k: string) => {
  const v = fd.get(k);
  return typeof v === "string" ? v.trim() : "";
};

async function guard() {
  const bootstrap = !(await staffHasSuperadmin());
  const r = await superAction(PATH, { action: "staff_manage" }, { fresh: !bootstrap });
  const store = staffStore();
  if (!store) backWith(PATH, "err", "Хранилище суперадминки не настроено (нужен DATABASE_URL).");
  return { ...r, store, by: actorRef(r.actor) };
}

async function ping(text: string) {
  await sendAccessAlert(`👤 Суперадминка (${envLabel()}): ${text}`).catch(() => undefined);
}

export async function addStaffAction(fd: FormData) {
  const { store, by } = await guard();
  const role = str(fd, "role");
  if (!isStaffRole(role)) backWith(PATH, "err", "Выберите роль.");
  const a = authService();
  if (!a.ok) backWith(PATH, "err", "Вход по коду не настроен (AUTH_PEPPER, ACCOUNT_KEY) — почту сотрудника не зашифровать.");
  const enc = a.service.staffEmail(str(fd, "email"));
  if (!enc) backWith(PATH, "err", "Проверьте почту: в ней должна быть «@» и домен.");
  // #1946: та же почта ещё раз меняет роль — это не должно снять последнего суперадмина
  const cur = await store.staffByHmac(enc.emailHmac);
  if (cur && (await wouldDropLastSuperadmin(store, cur.id, { role }))) backWith(PATH, "err", "Это последний суперадмин — сначала добавьте другого.");
  await store.upsertStaff({ email_hmac: enc.emailHmac, email_enc: enc.emailEnc, role, by, at: new Date().toISOString() });
  await ping(`сотрудник с ролью «${STAFF_ROLE_RU[role]}» добавлен или обновлён`);
  revalidatePath(PATH);
  backWith(PATH, "ok", `Сотрудник с ролью «${STAFF_ROLE_RU[role]}» сохранён. Он входит в /admin кодом на эту почту (/login?next=/admin).`);
}

async function wouldDropLastSuperadmin(store: NonNullable<ReturnType<typeof staffStore>>, id: string, next: { role?: StaffRole; active?: boolean }) {
  const cur = await store.staffById(id);
  if (!cur || cur.role !== "superadmin" || !cur.active) return false;
  const leaves = (next.role && next.role !== "superadmin") || next.active === false;
  return Boolean(leaves) && (await store.activeSuperadmins()) <= 1;
}

export async function setStaffRoleAction(fd: FormData) {
  const { store, by } = await guard();
  const id = str(fd, "id");
  const role = str(fd, "role");
  if (!isStaffRole(role)) backWith(PATH, "err", "Выберите роль.");
  if (await wouldDropLastSuperadmin(store, id, { role })) backWith(PATH, "err", "Это последний суперадмин — сначала добавьте другого.");
  if (!(await store.setStaff(id, { role, by, at: new Date().toISOString() }))) backWith(PATH, "err", "Сотрудник не найден.");
  await ping(`роль сотрудника изменена на «${STAFF_ROLE_RU[role]}»`);
  revalidatePath(PATH);
  backWith(PATH, "ok", `Роль изменена: «${STAFF_ROLE_RU[role]}».`);
}

export async function setStaffActiveAction(fd: FormData) {
  const { store, by } = await guard();
  const id = str(fd, "id");
  const active = str(fd, "active") === "true";
  if (await wouldDropLastSuperadmin(store, id, { active })) backWith(PATH, "err", "Это последний суперадмин — сначала добавьте другого.");
  if (!(await store.setStaff(id, { active, by, at: new Date().toISOString() }))) backWith(PATH, "err", "Сотрудник не найден.");
  await ping(active ? "сотрудник снова включён" : "сотрудник выключен");
  revalidatePath(PATH);
  backWith(PATH, "ok", active ? "Сотрудник снова может входить." : "Сотрудник выключен: вход в админку закрыт, открытые им доступы к семьям не действуют.");
}
