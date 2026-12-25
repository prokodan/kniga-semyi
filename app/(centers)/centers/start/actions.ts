"use server";
// Ц3 (docs/v3/CENTERS.md §12.5): отправить заявку. Нужен только вход: центр появляется «на проверке», и до решения команды права дают
// лишь оформление. Прав на чужие центры здесь не бывает: и заявка, и «Открыть кабинет» — только о своём аккаунте.
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { ApplyState } from "@/components/site/centers/apply-state";
import { accountsOn, currentAccount, requestOrigin } from "@/lib/auth/server";
import { applyCenter, openApplication } from "@/lib/centers/apply";
import { centersForMe } from "@/lib/centers/shown";
import { chooseCenter, dropSupportCookie } from "@/lib/centers/session";
import { getT } from "@/lib/i18n/server";

const PAGE = "/centers/start";

async function enter(orgId: string): Promise<never> {
  await dropSupportCookie();
  await chooseCenter(orgId);
  redirect("/center");
}

export async function applyAction(_: ApplyState, fd: FormData): Promise<ApplyState> {
  const account = (await centersForMe()) && accountsOn() ? await currentAccount() : null;
  if (!account) redirect(PAGE);
  let r: Awaited<ReturnType<typeof applyCenter>>;
  try {
    r = await applyCenter(fd, { accountId: account.accountId, lang: (await getT()).locale, origin: requestOrigin(await headers()) ?? "" });
  } catch (e) {
    console.error("[centers] заявка:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return { error: "err" };
  }
  if (r.ok) return enter(r.orgId);
  if (r.error === "open") redirect(PAGE);
  return { error: r.error };
}

export async function openMineAction(): Promise<void> {
  const account = (await centersForMe()) && accountsOn() ? await currentAccount() : null;
  const mine = account ? await openApplication(account.accountId) : null;
  if (mine) await enter(mine.id);
  redirect(PAGE);
}
