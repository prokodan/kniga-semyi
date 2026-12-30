"use server";
// Ф5 (#1717, флаг regions_v1): список «Кому пора переезжать» — письмо владельцам и переезд выбранных книг. Право — как у кнопки в
// /admin/families: суперадмин со свежим кодом (lib/authz: move). Каждая книга — своя строка в журнале доступа, который видит семья; в бот —
// обезличенно. За сутки в регион уезжает не больше MOVES_PER_DAY книг.
import { revalidatePath } from "next/cache";
import { can } from "@/lib/authz";
import { appendAccessLog } from "@/lib/db/access-log";
import { mailOwner, cabinetLoginUrl } from "@/lib/mail/recipient";
import { anonLabel } from "@/lib/privacy/label";
import { pseudoSalt } from "@/lib/privacy/pseudo";
import { envLabel, sendAccessAlert } from "@/lib/privacy/server";
import { activeRegions } from "@/lib/regions";
import { moveFamilyService } from "@/lib/regions/move-bridge";
import { moveQueue } from "@/lib/regions/move/server";
import { actorRef, backWith, superAction } from "../_lib/super";
import { moveAt } from "./_lib/move-at";

const PATH = "/admin/regions";
const ANCHOR = "move";

/** Общая проверка: право, регион, выбранные книги — только из списка, который видит админ. */
async function picked(fd: FormData) {
  const who = await superAction(PATH, { action: "platform_manage" }, { fresh: true });
  const to = String(fd.get("to") ?? "");
  if (!activeRegions().some((r) => r.id === to)) backWith(PATH, "err", "Переезд — только в работающий регион.", ANCHOR);
  const queue = await moveQueue(to);
  if (!queue) backWith(PATH, "err", "У сайта нет прямого подключения к базе — список недоступен.", ANCHOR);
  const asked = new Set(fd.getAll("family").map(String));
  const rows = queue.rows.filter((r) => asked.has(r.id) && !r.heldByCenter);
  if (rows.length === 0) backWith(PATH, "err", "Выберите хотя бы одну книгу.", ANCHOR);
  if (rows.some((r) => can(who.actor, { action: "move", family: { id: r.id } }) !== "ok")) backWith(PATH, "err", "Нет права перевозить книги.", ANCHOR);
  return { ...who, to, queue, rows };
}

/** Одна форма, две кнопки: «Написать семьям» (do=notice) и «Перевезти выбранные» (do=move). */
export async function moveQueueAction(fd: FormData) {
  if (fd.get("do") === "move") return moveSelected(fd);
  return moveNotice(fd);
}

async function moveNotice(fd: FormData) {
  const { actor, ipHash, to, rows } = await picked(fd);
  const at = moveAt(String(fd.get("at") ?? ""), Date.now());
  if (!at) backWith(PATH, "err", "Укажите день и час переезда по Алматы: не раньше чем через сутки и не позже чем через месяц.", ANCHOR);
  let sent = 0;
  for (const r of rows) {
    if (!(await mailOwner(r.id, "family_move", { at, url: cabinetLoginUrl(r.id) }))) continue;
    sent++;
    // письмо уже ушло: строка журнала не записалась — не повод останавливать остальных
    await appendAccessLog({ actor_kind: "superadmin", actor_id: actorRef(actor), family_id: r.id, action: "move_notice", resource: `region:->${to}`, reason_code: null, ticket: null, ip_hash: ipHash }).catch(() => undefined);
  }
  revalidatePath(PATH);
  const missed = rows.length - sent;
  backWith(PATH, sent ? "ok" : "err", `Писем отправлено: ${sent}.${missed ? ` Не отправлено: ${missed} — у книги нет владельца с почтой или почта не ответила; напишите семье сами.` : ""}`, ANCHOR);
}

async function moveSelected(fd: FormData) {
  const { actor, ipHash, to, queue, rows } = await picked(fd);
  if (rows.length > queue.left) backWith(PATH, "err", `Сегодня можно начать ещё ${queue.left}, выбрано ${rows.length}. Больше трёх книг в сутки не перевозим: каждую нужно проверить.`, ANCHOR);
  const service = moveFamilyService();
  if (!service) backWith(PATH, "err", "Сервис переезда недоступен.", ANCHOR);
  let started = 0;
  const refused: string[] = [];
  for (const r of rows) {
    const label = anonLabel(r.id, pseudoSalt());
    const a = await service.request({ familyId: r.id, to, reasonCode: "legal", ticket: null, actorId: actorRef(actor) });
    if (!a.ok) {
      refused.push(`${label}: ${a.message}`);
      continue;
    }
    started++;
    await appendAccessLog({ actor_kind: "superadmin", actor_id: actorRef(actor), family_id: r.id, action: "move_request", resource: `region:${a.move.from}->${a.move.to}`, reason_code: "legal", ticket: null, ip_hash: ipHash });
    await sendAccessAlert(`🚚 Суперадминка (${envLabel()}): переезд семьи ${label} ${a.move.from} → ${a.move.to} · из списка`).catch(() => undefined);
  }
  revalidatePath(PATH);
  backWith(PATH, started ? "ok" : "err", `Переездов начато: ${started}.${refused.length ? ` Отказ — ${refused.join(" ")}` : ""}`, ANCHOR);
}
