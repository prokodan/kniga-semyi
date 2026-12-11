"use server";
// А5-1 (флаг staff_v1): «Перевезти семью» из карточки семьи — только суперадмин (lib/authz: move), с причиной, кодом на почту
// со свежим кодом. Сам переезд — сервис moveFamily из lib/regions (чат А6-1) через lib/regions/move-bridge.ts; пока его нет —
// понятный ответ «недоступно», в журнал ничего не пишем (ничего не произошло). Запуск переезда — строка move_request в
// access_log (семья видит в кабинете) и тревога в бот (обезличенно).
import { revalidatePath } from "next/cache";
import { appendAccessLog } from "@/lib/db/access-log";
import { isReasonCode, REASON_RU, TICKET_RE } from "@/lib/privacy/config";
import { anonLabel } from "@/lib/privacy/label";
import { pseudoSalt } from "@/lib/privacy/pseudo";
import { isFamilyId } from "@/lib/privacy/reveal";
import { envLabel, sendAccessAlert } from "@/lib/privacy/server";
import { activeRegions } from "@/lib/regions";
import { MOVE_STATE_RU, MOVE_UNAVAILABLE, moveFamilyService } from "@/lib/regions/move-bridge";
import { actorRef, backWith, superAction } from "../_lib/super";

export async function moveFamilyAction(fd: FormData) {
  const ret = typeof fd.get("return") === "string" && /^\/admin\/families(\?[^#]*)?$/.test(String(fd.get("return"))) ? String(fd.get("return")) : "/admin/families";
  const familyId = String(fd.get("family") ?? "");
  if (!isFamilyId(familyId)) backWith(ret, "err", "Неизвестная семья.");
  const anchor = `family-${familyId}`;
  const { actor, ipHash } = await superAction(ret, { action: "move", family: { id: familyId } }, { fresh: true });
  const reason = String(fd.get("reason") ?? "");
  if (!isReasonCode(reason)) backWith(ret, "err", "Выберите причину переезда.", anchor);
  const ticket = String(fd.get("ticket") ?? "").trim() || null;
  if (ticket && !TICKET_RE.test(ticket)) backWith(ret, "err", "Номер обращения — только латиница, цифры и # / . _ - (до 40 знаков).", anchor);
  const to = String(fd.get("to") ?? "");
  if (!activeRegions().some((r) => r.id === to)) backWith(ret, "err", "Переезд — только в работающий регион.", anchor);

  const service = moveFamilyService();
  if (!service) backWith(ret, "err", MOVE_UNAVAILABLE, anchor);
  const r = await service.request({ familyId, to, reasonCode: reason, ticket, actorId: actorRef(actor) });
  if (!r.ok) backWith(ret, "err", r.message, anchor);
  await appendAccessLog({ actor_kind: "superadmin", actor_id: actorRef(actor), family_id: familyId, action: "move_request", resource: `region:${r.move.from}->${r.move.to}`, reason_code: reason, ticket, ip_hash: ipHash });
  await sendAccessAlert(`🚚 Суперадминка (${envLabel()}): переезд семьи ${anonLabel(familyId, pseudoSalt())} ${r.move.from} → ${r.move.to} · причина: ${REASON_RU[reason]}`).catch(() => undefined);
  revalidatePath("/admin/families");
  backWith(ret, "ok", `Переезд ${r.move.from} → ${r.move.to}: ${MOVE_STATE_RU[r.move.state]} · запись в журнале семьи.`, anchor);
}

/**
 * А6-2 (#1115): «Отменить переезд» — суперадмин, с причиной и свежим кодом, пока старая копия есть (canRollback): книга
 * возвращается со всем, что записали после переезда, копия в новом регионе уничтожается сразу. Строка move_rollback в
 * access_log и тревога в бот (обезличенно).
 */
export async function rollbackMoveAction(fd: FormData) {
  const ret = typeof fd.get("return") === "string" && /^\/admin\/families(\?[^#]*)?$/.test(String(fd.get("return"))) ? String(fd.get("return")) : "/admin/families";
  const familyId = String(fd.get("family") ?? "");
  if (!isFamilyId(familyId)) backWith(ret, "err", "Неизвестная семья.");
  const anchor = `family-${familyId}`;
  const { actor, ipHash } = await superAction(ret, { action: "move", family: { id: familyId } }, { fresh: true });
  const reason = String(fd.get("reason") ?? "");
  if (!isReasonCode(reason)) backWith(ret, "err", "Выберите причину отмены.", anchor);
  const ticket = String(fd.get("ticket") ?? "").trim() || null;
  if (ticket && !TICKET_RE.test(ticket)) backWith(ret, "err", "Номер обращения — только латиница, цифры и # / . _ - (до 40 знаков).", anchor);

  const service = moveFamilyService();
  if (!service) backWith(ret, "err", MOVE_UNAVAILABLE, anchor);
  const r = await service.rollback({ familyId, reasonCode: reason, actorId: actorRef(actor) });
  if (!r.ok) backWith(ret, "err", r.message, anchor);
  await appendAccessLog({ actor_kind: "superadmin", actor_id: actorRef(actor), family_id: familyId, action: "move_rollback", resource: `region:${r.move.to}->${r.move.from}`, reason_code: reason, ticket, ip_hash: ipHash });
  await sendAccessAlert(`🚚 Суперадминка (${envLabel()}): отмена переезда семьи ${anonLabel(familyId, pseudoSalt())} ${r.move.to} → ${r.move.from} · причина: ${REASON_RU[reason]}`).catch(() => undefined);
  revalidatePath("/admin/families");
  backWith(ret, "ok", `Отмена переезда: книга возвращается в ${r.move.from} · запись в журнале семьи.`, anchor);
}
