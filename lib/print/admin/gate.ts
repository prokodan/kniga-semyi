import "server-only";
// П3 (#2163): вход в действия админки печати. Каждое действие начинается с printAction(адрес, право): флаг, роль и — для цен — свежий код
// проверяет requirePrintStaff (lib/authz). Отказ возвращает на тот же экран со словами, что делать.
import { notFound } from "next/navigation";
import { actorRef, backWith } from "@/app/admin/_lib/super";
import { AuthzError, requirePrintStaff, type PrintStaffAction } from "@/lib/authz/server";
import type { Actor } from "@/lib/authz/types";
import { printAdmin } from "@/lib/db/print/admin";
import type { PrintAdminStore } from "./store";

export type PrintStaff = Extract<Actor, { staffId: string }>;

/** Цены меняют только со свежим кодом. false — экран показывает «Войти кодом ещё раз» до того, как сотрудник заполнит поля. */
export const isFresh = (a: PrintStaff): boolean => a.kind === "superadmin" && a.via === "staff" && a.fresh === true;

const NEED_CODE = "Подтвердите вход: войдите кодом с почты ещё раз (кнопка «Войти кодом» на этой странице). Код действует 10 минут. Ничего не изменилось.";
const NO_RIGHT = "Нет прав на это действие или вы вышли. Войдите в админку ещё раз. Ничего не изменилось.";
export const NO_STORE = "Хранилище печати сейчас не отвечает. Ничего не изменилось, попробуйте ещё раз.";

/** Проверка права для действия, которое отвечает на том же экране (useAnswer). */
export async function printStaffOr(action: PrintStaffAction): Promise<{ staff: PrintStaff; by: string; error: null } | { staff: null; by: null; error: string }> {
  try {
    const staff = await requirePrintStaff(action);
    return { staff, by: actorRef(staff), error: null };
  } catch (e) {
    if (e instanceof AuthzError) {
      if (e.verdict === "off") notFound();
      return { staff: null, by: null, error: e.verdict === "need_reauth" ? NEED_CODE : NO_RIGHT };
    }
    throw e;
  }
}

export async function printAction(path: string, action: PrintStaffAction): Promise<{ staff: PrintStaff; by: string; store: PrintAdminStore }> {
  const r = await printStaffOr(action);
  if (r.error !== null) backWith(path, "err", r.error);
  const store = printAdmin();
  if (!store) backWith(path, "err", NO_STORE);
  return { staff: r.staff, by: r.by, store };
}

/** Сбой базы не уводит на экран ошибки: в журнал — коротко, человеку — null. */
export async function quiet<T>(what: string, f: () => Promise<T>): Promise<T | null> {
  try {
    return await f();
  } catch (e) {
    console.error(`[print-admin] ${what}:`, e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return null;
  }
}
