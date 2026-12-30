"use server";
// Ц6 (docs/v3/CENTERS.md §7.2–§7.3): «Забрать книгу» и ответ о показе. Код проверяется заново каждым действием, человек — из сессии, не из
// формы. Неверный код с почты сюда не доходит: карточка тратится только этим нажатием.
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { currentAccount, requestOrigin } from "@/lib/auth/server";
import { AuthzError, requireMemberAction } from "@/lib/authz/server";
import { claimTake, openTake, TAKE_RE } from "@/lib/centers/handover";
import { centersForMe } from "@/lib/centers/shown";
import { requireCenterStore } from "@/lib/db/centers";

const FAMILY = { kind: "family", ref: null } as const; // в журнале центра — просто «семья», без аккаунта и почты

async function enter(fd: FormData) {
  const token = String(fd.get("token") ?? "");
  if (!(await centersForMe()) || !TAKE_RE.test(token)) redirect("/");
  const page = `/take/${token}`;
  const me = await currentAccount();
  if (!me) redirect(page); // сессия кончилась — страница снова спросит почту
  return { token, page, me };
}

const said = (what: string) => (e: unknown) => {
  console.error(`[centers] ${what}:`, e instanceof Error ? e.message.slice(0, 120) : "ошибка");
  return null;
};

export async function takeAction(fd: FormData): Promise<void> {
  const { token, page, me } = await enter(fd);
  const done = await claimTake({ token, accountId: me.accountId, name: String(fd.get("name") ?? ""), origin: requestOrigin(await headers()) ?? "" }).catch(said("забрать книгу"));
  const r = done?.r ?? "err";
  redirect(r === "err" || r === "need_name" ? `${page}?r=${r}` : page); // остальное страница расскажет сама
}

export async function showAnswerAction(fd: FormData): Promise<void> {
  const { token, page, me } = await enter(fd);
  const answer = (k: string) => ({ yes: true, no: false })[String(fd.get(k) ?? "")] ?? null;
  const [staff, screen] = [answer("staff"), answer("screen")];
  if (staff === null || screen === null) redirect(`${page}?r=show`);
  const { state, view } = await openTake(token, me.accountId);
  if (state !== "mine" || !view) redirect(page);
  for (const b of view.books) {
    if (!b.familyId) continue;
    try {
      await requireMemberAction(b.familyId, "settings"); // пока отвечал, книгу могли передать другому
      await requireCenterStore().setShow(view.org.id, b.familyId, { staff, screen, by: "owner", actor: FAMILY });
    } catch (e) {
      if (!(e instanceof AuthzError)) said("ответ о показе")(e);
      redirect(page);
    }
  }
  redirect(`${page}?r=saved`);
}
