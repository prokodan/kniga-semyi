import "server-only";
// Ф3 (docs/v3/CENTERS.md §20): закрытый показ центров — ЕДИНСТВЕННОЕ место, где решается, кому видны центры и какой центр работает.
// Страницы, ручки, ссылки, письма и фоновые задания спрашивают отсюда (часть — через lib/authz: actorFor, requireOrg, requireTablet);
// сторож — lib/show/doors.test.ts. centersOn() рядом — только «есть ли таблицы центров», права он не даёт.
//
//   • centersForMe()   — открыты ли центры тому, кто пришёл: всем или его аккаунт в списке;
//   • centerOpen(id)   — работает ли сам центр (планшет, письма, задания): всем или среди его руководителей есть аккаунт из списка;
//   • centerForMe(id)  — и то и другое: центр работает и человек его видит.
// АКНЦ — отдельно: не переведён (lib/centers/old-cabinet.ts) — новых экранов у него нет ни у кого; переведён — открыт всем своим.
import { cache } from "react";
import { authService, currentAccount } from "@/lib/auth/server";
import { deskStore } from "@/lib/db/centers/desk";
import { showNow } from "@/lib/show/server";
import { inList, openTo } from "@/lib/show/state";
import { centerAway } from "./moved";
import { newRules } from "./old-cabinet";
import { AKNC } from "./ids";
import { centersOn } from "./on";

/** Видит ли центры этот аккаунт. */
export async function centersShownTo(accountId: string | null | undefined): Promise<boolean> {
  return centersOn() && openTo(await showNow(), "centers", accountId);
}

/** Открыты ли центры всем: пока нет — кабинет даёт планшету адрес сразу с кодом. */
export const centersToAll = async (): Promise<boolean> => centersOn() && (await showNow()).centers;

export const centersForMe = cache(async (): Promise<boolean> => {
  if (!centersOn()) return false;
  const r = await showNow();
  if (r.centers) return true;
  if (!r.accounts.length) return false; // пустой список: аккаунт не читаем, ответ для всех один
  return inList(r, (await currentAccount())?.accountId);
});

export const centerOpen = cache(async (orgId: string): Promise<boolean> => {
  if (!centersOn()) return false;
  if (await centerAway(orgId)) return false; // #1819: центр переезжает или уже в другом регионе — здесь он не работает
  if (orgId === AKNC) return newRules(true, AKNC);
  const r = await showNow();
  if (r.centers) return true;
  const desk = r.accounts.length ? deskStore() : null;
  if (!desk) return false;
  return (await desk.members(orgId)).some((m) => m.role === "manager" && !m.removed_at && inList(r, m.account_id));
});

export async function centerForMe(orgId: string): Promise<boolean> {
  if (orgId === AKNC) return centerOpen(AKNC);
  return (await centersForMe()) && (await centerOpen(orgId));
}

/** Можно ли писать этому человеку от имени центра: центр работает, а человек центры видит. АКНЦ, переведённый на новый кабинет, пишет своим. */
export async function centerMayMail(orgId: string, accountId: string): Promise<boolean> {
  return (await centerOpen(orgId)) && (orgId === AKNC || (await centersShownTo(accountId)));
}

/** То же — владельцу книги. Владельца нет — книгу открывают по ссылке без аккаунта, а такому человеку центры не показаны. */
export async function centerMayMailOwner(orgId: string, familyId: string): Promise<boolean> {
  if (!(await centerOpen(orgId))) return false;
  if (orgId === AKNC || (await showNow()).centers) return true;
  const auth = authService();
  const owner = auth.ok ? await auth.service.bookOwner(familyId) : null;
  return owner !== null && centersShownTo(owner);
}

/** Только те, что работают: для списков центров в фоновых заданиях. */
export async function onlyOpen<T>(rows: readonly T[], orgOf: (row: T) => string): Promise<T[]> {
  const open = await Promise.all(rows.map((r) => centerOpen(orgOf(r))));
  return rows.filter((_, i) => open[i]);
}
