import "server-only";
// П7: действия команды с деньгами партнёра — «Оплачено» и ответ на доплату. Право print_prices: сотрудник со свежим кодом, запасной PIN не подходит.
import { notFound } from "next/navigation";
import { actorRef, backWith } from "@/app/admin/_lib/super";
import { AuthzError, requirePrintStaff } from "@/lib/authz/server";
import type { Actor } from "@/lib/authz/types";
import { printSettle, type PrintSettle } from "./index";

type Staff = Extract<Actor, { staffId: string }>;
/** false — экран заранее зовёт войти кодом ещё раз */
export const hasFreshCode = (a: Staff): boolean => a.kind === "superadmin" && a.via === "staff" && a.fresh === true;

export const NO_CHANGE = "Не получилось. Ничего не изменилось, попробуйте ещё раз.";

export async function settleAction(path: string): Promise<{ by: string; settle: PrintSettle }> {
  let staff: Staff;
  try {
    staff = await requirePrintStaff("print_prices");
  } catch (e) {
    if (!(e instanceof AuthzError)) throw e;
    if (e.verdict === "off") notFound();
    backWith(path, "err", e.verdict === "need_reauth" ? "Войдите кодом с почты ещё раз: он действует 10 минут. Ничего не изменилось." : "Нет прав на это действие или вы вышли. Войдите в админку ещё раз. Ничего не изменилось.");
  }
  const settle = printSettle();
  if (!settle) backWith(path, "err", "Хранилище печати сейчас не отвечает. Ничего не изменилось, попробуйте ещё раз.");
  return { by: actorRef(staff), settle };
}

/** Сбой базы не уводит на экран ошибки: в журнал — коротко, человеку — null. */
export async function quiet<T>(what: string, f: () => Promise<T>): Promise<T | null> {
  try {
    return await f();
  } catch (e) {
    console.error(`[print] ${what}:`, e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return null;
  }
}
