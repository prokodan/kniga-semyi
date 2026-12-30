import "server-only";
// Р5в, Р5г (флаг rod_v1): общее для ответов владельца на экранах Рода — чья книга, хватает ли прав и свежего кода, куда вернуть.
import { redirect } from "next/navigation";
import { currentAccount } from "@/lib/auth/server";
import type { FamilyAction } from "@/lib/authz";
import { AuthzError, requireMemberAction } from "@/lib/authz/server";
import type { RodActor, RodService } from "@/lib/rod/service";
import { isPersonId } from "@/lib/tree/family-layer";
import { enterFamilyRegion } from "@/lib/voices/server";
import { GOOD, refused, rodScreens, said, type Notice } from "./server";

export const PAGE = "/account/rod";
export const id = (fd: FormData, k: string) => {
  const v = String(fd.get(k) ?? "").toLowerCase();
  return isPersonId(v) ? v : null;
};
export const back = (r: Notice, page = PAGE): never => redirect(`${page}${page.includes("?") ? "&" : "?"}r=${r}`);

/** Кто и можно ли: владелец книги из формы. Нужен новый код — на ту же страницу с его формой. */
export async function gate(fd: FormData, action: FamilyAction, page = PAGE): Promise<{ s: RodService; by: RodActor }> {
  const s = await rodScreens();
  const familyId = id(fd, "family");
  if (!s || !familyId) redirect("/account");
  await enterFamilyRegion(familyId);
  try {
    const a = await requireMemberAction(familyId, action);
    if (a.kind === "member") return { s, by: { accountId: a.accountId, familyId } };
  } catch (e) {
    if (!(e instanceof AuthzError)) {
      console.warn(`[rod] право не проверено: ${said(e)}`); // i18n-ok
      back("fail", page);
    } else if (e.verdict === "no_actor" && !(await currentAccount())) redirect(`/login?next=${encodeURIComponent(page)}`);
    else if (e.verdict === "need_reauth") redirect(`${page}${page.includes("?") ? "&" : "?"}reauth=1#reauth`);
  }
  return back("owner", PAGE);
}

/** Одно нажатие владельца. page — где кнопка: туда отказ и новый код; after — куда после «готово» (нет — туда же). */
export async function press(
  fd: FormData,
  action: FamilyAction,
  done: Notice,
  act: (s: RodService, by: RodActor) => Promise<Notice | void>,
  o: { page?: string; after?: string; failed?: () => string | null } = {},
): Promise<void> {
  const page = o.page ?? PAGE;
  const { s, by } = await gate(fd, action, page);
  const r = await act(s, by).then(
    (x) => x ?? done,
    (e: unknown) => refused(e, `не вышло «${done}»`), // i18n-ok
  );
  const ok = GOOD.has(r);
  const next = ok ? null : o.failed?.();
  if (next) redirect(next);
  back(r, ok ? (o.after ?? page) : page);
}
