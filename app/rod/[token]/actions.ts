"use server";
// Р5в (флаг rod_v1, docs/v3/ROD.md §8.2, §10.1): «Отправить запрос» приглашённой семьи. Сначала регион пригласившей книги, потом
// права владельца своей книги и «Понимаю». В ответе нет ничего о пригласившем: недействующая ссылка любого вида — один и тот же экран.
import { redirect } from "next/navigation";
import { currentAccount } from "@/lib/auth/server";
import { AuthzError, requireMemberAction } from "@/lib/authz/server";
import { enterInviteRegion } from "@/lib/db/rod";
import { isTokenShape } from "@/lib/db/family/types";
import { isPersonId } from "@/lib/tree/family-layer";
import { ROD_OWNER } from "@/lib/account/rod-books";
import { rodBuilt } from "@/lib/rod/shown";
import { refused, rodScreens, said, type Notice } from "@/app/account/rod/_lib/server";

export async function requestAction(fd: FormData) {
  const token = String(fd.get("token") ?? "");
  const familyId = String(fd.get("family") ?? "").toLowerCase();
  if (!isTokenShape(token) || !rodBuilt()) redirect("/account");
  await enterInviteRegion(token);
  const page = `/rod/${token}`;
  const s = await rodScreens();
  if (!s) redirect(page); // Ф3: не из списка — тот же экран «ссылка не работает»
  let r: Notice = "fail";
  let login = false;
  try {
    if (!isPersonId(familyId)) r = "owner";
    else {
      const a = await requireMemberAction(familyId, ROD_OWNER);
      if (a.kind !== "member") r = "owner";
      else if (fd.get("ok") !== "1") r = "ok";
      else if (await s.alreadyAsked({ accountId: a.accountId, familyId }, token)) r = "sent";
      else if (!(await s.inviteActive(token))) r = "expired";
      else {
        const by = { accountId: a.accountId, familyId };
        await s.acceptWarning(by);
        await s.request(by, token, { secondOk: fd.get("second") === "1" });
        r = "sent";
      }
    }
  } catch (e) {
    if (e instanceof AuthzError) {
      login = e.verdict === "no_actor" && !(await currentAccount());
      r = "owner";
    } else {
      r = refused(e, `запрос не отправлен (${said(e)})`); // i18n-ok
      // владелец проверен выше: сервис не нашёл книгу в базе пригласившего — она в другом регионе (волна 6)
      if (r === "owner") r = "region";
    }
  }
  if (login) redirect(`/login?next=${encodeURIComponent(page)}`);
  // книга уже в другом Роде: сначала экран «Второй Род» с числом скрытых (§8.7)
  if (r === "second") redirect(`${page}?family=${familyId}&step=second`);
  redirect(r === "sent" ? "/account/rod?r=sent" : `${page}?r=${r}`);
}
