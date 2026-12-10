"use server";
// S2d (флаг accounts_v1): «Удалить по обращению» в /admin/families — тот же путь, что у владельца в кабинете: запись в access_log
// (оператор, причина, № обращения) → метка удаления → письмо владельцу (если он есть) → 7 дней на отмену → задание
// families.deletion_due удаляет ядром lib/db/family-delete. «Отменить удаление» — то же с записью delete_cancel.
// Права — lib/authz: действие семьи delete у оператора / суперадмина (по обращению, без гранта).
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { DELETE_REASONS } from "@/app/account/_lib/labels";
import { requireActor } from "@/lib/authz/server";
import { env } from "@/lib/env";
import { cabinetDeps, cabinetOn } from "@/lib/jobs/cabinet/server";
import { CabinetError, cancelDeletion, scheduleDeletion, type Actor } from "@/lib/jobs/cabinet/service";
import { TICKET_RE } from "@/lib/privacy/config";
import { clientIp } from "../ai/_lib/attempts";
import { adminActorId, ipHash } from "../_lib/privacy";

function back(raw: FormDataEntryValue | null, kind: "ok" | "err", message: string, anchor?: string): never {
  const path = typeof raw === "string" && /^\/admin\/families(\?[^#]*)?$/.test(raw) ? raw : "/admin/families";
  const u = new URL(path, "http://x");
  u.searchParams.delete("ok");
  u.searchParams.delete("err");
  u.searchParams.set(kind, message);
  redirect(`${u.pathname}${u.search}${anchor ? `#${anchor}` : ""}`);
}

const isId = (s: string) => /^[0-9a-f-]{36}$/i.test(s);

async function staff(fd: FormData, familyId: string): Promise<Actor> {
  const ret = fd.get("return");
  if (!cabinetOn()) back(ret, "err", "Удаление по обращению доступно с флагом accounts_v1.");
  if (!isId(familyId)) back(ret, "err", "Семья не найдена.");
  const a = await requireActor("staff", { action: "delete", family: { id: familyId.toLowerCase() } }).catch(() => null);
  if (!env.adminPin() || !a || (a.kind !== "operator" && a.kind !== "superadmin")) back(ret, "err", "Сессия истекла — введите PIN ещё раз в /admin.");
  return { kind: "operator", id: await adminActorId(), ipHash: ipHash(clientIp(await headers())) };
}

function origin(h: Headers): string {
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  return `${(h.get("x-forwarded-proto") ?? "https").split(",")[0]!.trim()}://${host}`;
}

export async function deleteFamilyByRequestAction(fd: FormData) {
  const ret = fd.get("return");
  const familyId = String(fd.get("family") ?? "").toLowerCase();
  const actor = await staff(fd, familyId);
  const reason = String(fd.get("reason") ?? "");
  const ticket = String(fd.get("ticket") ?? "").trim();
  if (!(DELETE_REASONS as readonly string[]).includes(reason)) back(ret, "err", "Выберите причину удаления.", `family-${familyId}`);
  if (ticket && !TICKET_RE.test(ticket)) back(ret, "err", "Номер обращения — только латиница, цифры и # / . _ -", `family-${familyId}`);
  if (fd.get("confirm") !== `УДАЛИТЬ ${familyId.slice(0, 8)}`) back(ret, "err", `Для подтверждения введите «УДАЛИТЬ ${familyId.slice(0, 8)}».`, `family-${familyId}`);
  const d = cabinetDeps(origin(await headers()));
  if (!d) back(ret, "err", "Кабинет не настроен: нужен DATABASE_URL.");
  let deleteOn: Date;
  try {
    ({ deleteOn } = await scheduleDeletion(d, { familyId, actor, reason, ticket: ticket || null }));
  } catch (e) {
    if (e instanceof CabinetError) back(ret, "err", e.message, `family-${familyId}`);
    throw e;
  }
  revalidatePath("/admin/families");
  back(ret, "ok", `Семья ${familyId.slice(0, 8)}: удаление запланировано на ${deleteOn.toISOString().slice(0, 10)} (7 дней на отмену; запись в журнале доступа).`, `family-${familyId}`);
}

export async function cancelFamilyDeletionAction(fd: FormData) {
  const ret = fd.get("return");
  const familyId = String(fd.get("family") ?? "").toLowerCase();
  const actor = await staff(fd, familyId);
  const d = cabinetDeps();
  if (!d) back(ret, "err", "Кабинет не настроен: нужен DATABASE_URL.");
  try {
    await cancelDeletion(d, { familyId, actor, reason: "family_request" });
  } catch (e) {
    if (e instanceof CabinetError) back(ret, "err", e.message);
    throw e;
  }
  revalidatePath("/admin/families");
  back(ret, "ok", `Семья ${familyId.slice(0, 8)}: удаление отменено.`);
}
