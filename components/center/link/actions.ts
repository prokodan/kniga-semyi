"use server";
// Ц7 (docs/v3/CENTERS.md §8.4): что делает страница ссылки центра. Открыли — меняется только статус «открыта» (и только живым браузером:
// робот превью скриптов не запускает). Книгу создаёт POST /api/families, не раньше.
import { redirect } from "next/navigation";
import { currentAccount } from "@/lib/auth/server";
import { isLinkKind, goneHref, rememberLink } from "@/lib/centers/entry";
import { openLink } from "@/lib/centers/links";
import { centersForMe } from "@/lib/centers/shown";
import { requireMoneyStore } from "@/lib/db/centers/money";

export async function openedAction(kind: string, token: string): Promise<void> {
  if (!(await centersForMe()) || !isLinkKind(kind)) return;
  try {
    const opened = await openLink(kind, token);
    if (opened?.state === "ready" && opened.link.status === "created") await requireMoneyStore().markOpened(opened.link.id);
  } catch (e) {
    console.error("[centers] ссылка открыта:", e instanceof Error ? e.message.slice(0, 80) : "ошибка");
  }
}

export async function startAction(fd: FormData): Promise<void> {
  const kind = fd.get("kind");
  const token = String(fd.get("token") ?? "");
  if (!(await centersForMe()) || !isLinkKind(kind)) redirect("/");
  const opened = await openLink(kind, token);
  if (opened?.state !== "ready") redirect(opened ? `/${kind}/${token}` : goneHref(kind));
  await rememberLink(kind, token);
  const next = `/start?${kind}=1`;
  // подарок списывает книгу центра, поэтому у него сразу должен быть хозяин; общину оплачивает семья — вход как на обычном старте
  if (kind === "gift" && !(await currentAccount())) redirect(`/login?next=${encodeURIComponent(next)}`);
  redirect(next);
}
