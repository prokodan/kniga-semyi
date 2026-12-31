import "server-only";
// П3 (docs/v3/PRINT.md §5): «Открыть кабинет партнёра» — команда видит кабинет глазами партнёра, без кнопок. Сначала строка журнала, потом
// cookie: не записалось — просмотра нет. Выход закрывает просмотр всегда. Права на каждом запросе проверяет lib/authz/print-actor.
// Кнопка «Выйти из просмотра» в кабинете (П2) зовёт leavePrintView().
import { cookies } from "next/headers";
import { secureCookie } from "@/app/admin/ai/_lib/session";
import { supportKey } from "@/lib/authz/center-actor";
import { requirePrintStaff } from "@/lib/authz/server";
import { printAdmin } from "@/lib/db/print/admin";
import { PARTNER_VIEW_COOKIE } from "../cookies";
import { makePrintViewPass, PRINT_VIEW_MS, readPrintViewPass } from "../view-pass";

export async function enterPrintView(partnerId: string): Promise<boolean> {
  const staff = await requirePrintStaff("print_partners");
  const key = supportKey();
  const store = printAdmin();
  if (!key || !store || !(await store.card(partnerId))) return false;
  await store.log({ partnerId, actor: staff.staffId, action: "cabinet_opened" });
  (await cookies()).set(PARTNER_VIEW_COOKIE, makePrintViewPass(key, partnerId, staff.staffId), {
    httpOnly: true,
    secure: await secureCookie(),
    sameSite: "lax",
    path: "/",
    maxAge: PRINT_VIEW_MS / 1000,
  });
  return true;
}

/** Чей кабинет открыт для просмотра в этом браузере; null — просмотра нет или срок вышел. */
export async function viewedPartner(): Promise<string | null> {
  return readPrintViewPass(supportKey(), (await cookies()).get(PARTNER_VIEW_COOKIE)?.value)?.partnerId ?? null;
}

/** Партнёр, из кабинета которого вышли; null — просмотра и не было. */
export async function leavePrintView(): Promise<string | null> {
  const jar = await cookies();
  const pass = readPrintViewPass(supportKey(), jar.get(PARTNER_VIEW_COOKIE)?.value);
  jar.delete(PARTNER_VIEW_COOKIE);
  if (!pass) return null;
  await printAdmin()
    ?.log({ partnerId: pass.partnerId, actor: pass.staffId, action: "cabinet_left" })
    .catch((e: unknown) => console.error("[print-admin] выход из просмотра не записан:", e instanceof Error ? e.message.slice(0, 80) : "ошибка"));
  return pass.partnerId;
}
