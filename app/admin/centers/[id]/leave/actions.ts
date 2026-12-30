"use server";
// Ц6 (docs/v3/CENTERS.md §7.5, §15, случай 20): закрыть центр от имени команды, отменить закрытие и передать семье книгу уже закрытого центра.
// Каждое действие — право orgs_manage, причина и, если есть, номер обращения; сначала журнал, потом действие.
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { requestOrigin } from "@/lib/auth/server";
import { logTeamAction } from "@/lib/centers/events";
import { confirmHandover, createHandover, isLive, refuseHandover } from "@/lib/centers/handover";
import { isOrgId } from "@/lib/centers/ids";
import { sameName, startLeave, undoLeave } from "@/lib/centers/leave";
import { requireCenterStore, type CenterActor } from "@/lib/db/centers";
import { requireHandoverStore } from "@/lib/db/centers/handover";
import { isReasonCode, TICKET_RE } from "@/lib/privacy/config";
import type { OrgRow } from "@/lib/types";
import { confirmed } from "../../../_lib/confirm";
import { backWith } from "../../../_lib/super";
import { centersAction, type OrgsStaff } from "../../_lib/gate";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const origin = async () => requestOrigin(await headers()) ?? "";

interface Team {
  org: OrgRow;
  path: string;
  staff: OrgsStaff;
  actor: CenterActor;
  note: { reason: string; ticket: string | null };
}

/** Кто, какой центр и зачем; ошибка возвращает на страницу со словами, что исправить. */
async function team(fd: FormData): Promise<Team> {
  const id = str(fd, "id");
  if (!isOrgId(id)) redirect("/admin/centers");
  const book = str(fd, "book");
  const path = `/admin/centers/${id}/leave`;
  const { staff, actor } = await centersAction(path, "orgs_manage");
  const reason = str(fd, "reason");
  const ticket = str(fd, "ticket");
  if (!isReasonCode(reason)) backWith(path, "err", "Выберите причину.");
  if (ticket && !TICKET_RE.test(ticket)) backWith(path, "err", "Номер обращения — латиница, цифры и # / . _ -, без имён и телефонов.");
  if (book && !ticket) backWith(path, "err", "Чтобы передать книгу закрытого центра, нужен номер обращения семьи.");
  const org = await requireCenterStore().org(id);
  if (!org) redirect("/admin/centers");
  return { org, path, staff, actor, note: { reason, ticket: ticket || null } };
}

const FAIL = "Не получилось. Ничего не изменилось, попробуйте ещё раз.";
async function run<R>(what: () => Promise<R>): Promise<R | null> {
  try {
    return await what();
  } catch (e) {
    console.error("[centers] закрытие, админка:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
    return null;
  }
}

export async function startLeaveAction(fd: FormData): Promise<void> {
  const { org, path, staff, actor, note } = await team(fd);
  if (!sameName(str(fd, "name"), org.name)) backWith(path, "err", "Название не совпало. Напишите его точно как на экране.");
  const r = await run(async () => {
    await logTeamAction(staff, org.id, "center_leaving", note);
    return startLeave(org.id, actor, await origin());
  });
  if (r === "ok") backWith(path, "ok", "Закрытие началось. Руководителям отправили письмо.");
  backWith(path, "err", r === "not_active" ? "Закрыть можно только работающий центр." : FAIL);
}

export async function undoLeaveAction(fd: FormData): Promise<void> {
  const { org, path, staff, actor, note } = await team(fd);
  const r = await run(async () => {
    await logTeamAction(staff, org.id, "center_stays", note);
    return undoLeave(org.id, actor);
  });
  if (r === "ok") backWith(path, "ok", "Закрытие отменено, центр работает.");
  backWith(path, "err", r === "late" ? "Прошло больше 30 дней: отменить нельзя." : r === "not_leaving" ? "Центр сейчас не закрывается." : FAIL);
}

/** Книга закрытого центра: ссылка для семьи. Подтверждает семью тоже команда — руководителей уже нет. */
export async function closedLinkAction(fd: FormData): Promise<void> {
  const { org, path, staff, actor, note } = await team(fd);
  const n = Number(str(fd, "book"));
  const r = await run(async () => {
    if (org.status !== "closed") return "open" as const;
    const row = await requireCenterStore().closedBook(org.id, n);
    if (!row?.family_id) return "gone" as const;
    await logTeamAction(staff, org.id, "handover", { ...note, ref: `family:${row.family_id}` });
    const made = await createHandover({ orgId: org.id, kind: "link", familyIds: [row.family_id], by: null, actor, team: true });
    return made.ok ? ("ok" as const) : ("gone" as const);
  });
  if (r === "ok") redirect(`${path}?book=${n}&ok=${encodeURIComponent("Ссылка готова. Отправьте её семье из обращения.")}`);
  backWith(path, "err", r === "open" ? "Центр ещё работает: книгу передаёт он сам." : r === "gone" ? `Книги № ${n || "?"} в закрытом хранении нет.` : FAIL);
}

export async function closedAnswerAction(fd: FormData): Promise<void> {
  const { org, path, staff, actor, note } = await team(fd);
  const yes = { yes: true, no: false }[str(fd, "yes")];
  // книга уходит насовсем: «Да» — только с отметкой, что человека сверили с обращением
  if (yes && !confirmed(fd)) backWith(path, "err", "Книгу не передали: сначала сверьте человека с обращением и поставьте отметку.");
  const r = await run(async () => {
    const familyId = (await requireCenterStore().closedBook(org.id, Number(str(fd, "book"))))?.family_id;
    const view = familyId ? await requireHandoverStore().latest(org.id, familyId) : null;
    if (org.status !== "closed" || yes === undefined || !view || view.row.id !== str(fd, "handover") || !isLive(view.row) || view.row.status !== "waiting") return "gone" as const;
    await logTeamAction(staff, org.id, yes ? "book_handed" : "handover_refused", { ...note, ref: `family:${familyId}` });
    const i = { orgId: org.id, id: view.row.id, by: null, actor, center: org.name, origin: await origin(), team: true };
    return yes ? confirmHandover(i) : refuseHandover(i);
  });
  if (r === "handed") backWith(path, "ok", "Книга у семьи. Новому владельцу написали.");
  if (r === "refused") backWith(path, "ok", "Передачу закрыли. Книга осталась в закрытом хранении.");
  backWith(path, "err", r === "no_account" ? "Этого аккаунта больше нет. Сделайте новую ссылку." : r === "gone" ? "Пока вы смотрели, всё изменилось. Откройте книгу ещё раз." : FAIL);
}
