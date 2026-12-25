"use server";
// Р5е (флаг rod_v1): операции по просьбе «уберите меня» — «Ответили просившему» и «Закрыть просьбу». Право — сотрудник сервиса
// (service_manage, lib/authz). Строка access_log пишется в той же транзакции, что и правка: только коды и номер просьбы.
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { requireActor } from "@/lib/authz/server";
import { rodBuilt } from "@/lib/rod/shown";
import { RequestError } from "@/lib/rod/requests";
import { clientIp } from "../ai/_lib/attempts";
import { adminActorId, ipHash } from "../_lib/privacy";
import { ASK_FIRST, confirmed } from "../_lib/confirm";
import { NO_RIGHT } from "../_lib/texts";
import { backWith } from "../_lib/super";
import { inRequestRegion } from "./_lib/load";

const PATH = "/admin/rod-requests";
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

export async function personRequestAction(fd: FormData) {
  if (!(await requireActor("staff", { action: "service_manage" }).then(() => true, () => false))) {
    backWith(PATH, "err", NO_RIGHT);
  }
  if (!rodBuilt()) backWith(PATH, "err", "Род выключен (флаг rod_v1).");
  const [id, family, region, act] = ["id", "family", "region", "act"].map((k) => String(fd.get(k) ?? ""));
  if (!UUID.test(id!) || !UUID.test(family!) || (act !== "answered" && act !== "closed")) backWith(PATH, "err", "Просьба не найдена.");
  if (act === "closed" && !confirmed(fd)) backWith(PATH, "err", ASK_FIRST);
  const who = { actor_id: await adminActorId(), ip_hash: ipHash(clientIp(await headers())) };
  let message = "Просьба не найдена.";
  let ok = false;
  try {
    ok = (await inRequestRegion(region!, async (s) => (await s.operator(id!, family!, act, who), true))) ?? false;
    if (ok) message = act === "answered" ? "Записали: просившему ответили." : "Просьба закрыта.";
  } catch (e) {
    message = e instanceof RequestError ? (e.code === "done" ? "Это уже сделано — обновите страницу." : "Просьба не найдена.") : "Не записалось — попробуйте ещё раз.";
    if (!(e instanceof RequestError)) console.error("[admin/rod-requests]", e instanceof Error ? e.name : "ошибка");
  }
  revalidatePath(PATH);
  backWith(PATH, ok ? "ok" : "err", message);
}
