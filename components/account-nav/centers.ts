import "server-only";
// Ц2 (флаг centers_v1): меню аккаунта в шапке кабинета центра — то же, что на экранах аккаунта, и от флага account_nav не зависит:
// без него из кабинета было бы не вернуться к «Моим книгам».
import { currentAccount } from "@/lib/auth/server";
import { initialOf } from "@/lib/account/profile";
import { centerChoices, type CenterChoice } from "@/lib/centers/members";

export async function cabinetMenu(): Promise<{ initial: string; centers: CenterChoice[] } | null> {
  const me = await currentAccount();
  if (!me) return null;
  const [name, masked, centers] = await Promise.all([
    me.service.displayName(me.accountId).catch(() => null),
    me.service.maskedEmail(me.accountId).catch(() => null),
    centerChoices(),
  ]);
  return { initial: initialOf(name, masked), centers };
}
