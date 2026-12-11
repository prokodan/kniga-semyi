"use server";
// Т9 (#1080, флаг accounts_v1): принять приглашение соавтора — вошедший аккаунт вводит код из письма. Код подходит только
// к почте этого аккаунта; 5 неверных — приглашения на эту почту гаснут. Успех — «Мои книги» с книгой и ролью «соавтор» или «читатель» (Т10).
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { accountsOn, clientIp, currentAccount } from "@/lib/auth/server";

function back(message: string): never {
  redirect(`/account/invite?${new URLSearchParams({ err: message }).toString()}`);
}

export async function acceptInviteAction(fd: FormData) {
  if (!accountsOn()) redirect("/account");
  const me = await currentAccount();
  if (!me) redirect(`/login?next=${encodeURIComponent("/account/invite")}`);
  const r = await me.service.acceptInvite({ session: me, code: String(fd.get("code") ?? ""), ip: clientIp(await headers()) }).catch((e: unknown) => {
    console.error("[invite]", e instanceof Error ? e.message.slice(0, 160) : "ошибка");
    return null;
  });
  if (!r) back("Что-то пошло не так. Попробуйте ещё раз через минуту.");
  if (r.ok) redirect(r.role === "viewer" ? "/account?joined=viewer" : "/account?joined=1");
  switch (r.error) {
    case "invalid":
      back("Код приглашения — 8 знаков, например K7QH-M2XP. Проверьте, пожалуйста.");
    case "wrong":
      back(`Код не подошёл. Осталось попыток: ${r.left}.`);
    case "locked":
      back("Код не подошёл слишком много раз — приглашение больше не действует. Попросите прислать новое.");
    case "rate_limited":
      back(`Слишком много попыток. Попробуйте через ${Math.ceil(r.retryAfterSec / 60)} мин.`);
    case "none":
      back("Для этой почты приглашений нет или срок вышел. Проверьте, что вошли с той почтой, на которую пришло письмо.");
  }
}
