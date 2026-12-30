import "server-only";
// А5-1 (флаг staff_v1): общие проверки экранов суперадминки — «Сотрудники», «Открыть данные семьи», «Провайдеры», регион по стране,
// «Перевезти семью». Права — только через lib/authz (requireActor), сотрудник — lib/staff/server.
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { requireActor } from "@/lib/authz/server";
import type { Actor, Need } from "@/lib/authz/types";
import { currentStaff, staffOn, type CurrentStaff } from "@/lib/staff/server";
import { clientIp } from "../ai/_lib/attempts";
import { ipHash } from "./privacy";

export function backWith(path: string, kind: "ok" | "err", message: string, anchor?: string): never {
  const u = new URL(path, "http://x");
  u.searchParams.delete("ok");
  u.searchParams.delete("err");
  u.searchParams.set(kind, message);
  redirect(`${u.pathname}${u.search}${anchor ? `#${anchor}` : ""}`);
}

/** Страница суперадминки: флаг включён и право есть; иначе — на /admin. */
export async function superPage(need: Need): Promise<Actor> {
  if (!staffOn()) redirect("/admin");
  try {
    return await requireActor("staff", need);
  } catch {
    redirect("/admin");
  }
}

/**
 * Действие суперадминки: флаг, право, и (fresh) — сотрудник кодом на почту со свежим кодом (≤ 10 мин). Опасное —
 * break-glass и правка сотрудников — по запасному PIN не делается.
 */
export async function superAction(path: string, need: Need, o: { fresh?: boolean } = {}): Promise<{ actor: Actor; staff: CurrentStaff | null; ipHash: string }> {
  if (!staffOn()) backWith(path, "err", "Суперадминка выключена (флаг staff_v1).");
  let actor: Actor;
  try {
    actor = await requireActor("staff", need);
  } catch {
    backWith(path, "err", "Нет прав на это действие или сессия истекла — войдите в /admin ещё раз.");
  }
  const staff = await currentStaff();
  if (o.fresh) {
    if (!staff) backWith(path, "err", "Это действие — только для сотрудника, вошедшего кодом на почту (не по PIN).");
    if (!staff.fresh) backWith(path, "err", `Подтвердите вход: войдите кодом ещё раз (/login?next=${path}) — код действует 10 минут.`);
  }
  return { actor, staff, ipHash: ipHash(clientIp(await headers())) };
}

/** Кто сделал правку — для строк staff и журнала: id сотрудника или «pin» (запасной вход, без личности). */
export function actorRef(a: Actor): string {
  return "staffId" in a && a.via === "staff" ? a.staffId : "pin";
}
