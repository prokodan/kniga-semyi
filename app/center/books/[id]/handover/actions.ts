"use server";
// Ц6 (docs/v3/CENTERS.md §7): сделать код, отправить письмо, отозвать, «Да, это семья» и «Нет». Центр берётся из входа, не из формы: чужая
// передача в своём центре просто не найдётся. Команда в админском режиме книг не передаёт — владельца выбирает только центр.
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { requestOrigin } from "@/lib/auth/server";
import { AuthzError, requireOrg, type OrgEntry } from "@/lib/authz/server";
import { orgAudit } from "@/lib/centers/events";
import { confirmHandover, createHandover, isLive, mailTakeLink, refuseHandover, type TakeError } from "@/lib/centers/handover";
import { requireHandoverStore, type HandoverView } from "@/lib/db/centers/handover";
import { getLocale } from "@/lib/i18n/server";
import type { HandoverKind } from "@/lib/types";
import type { HandNote } from "./notes";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const KINDS: readonly HandoverKind[] = ["tablet", "card", "link"];
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const origin = async () => requestOrigin(await headers()) ?? "";
const WHY: Record<TakeError, HandNote> = { not_found: "gone", not_center: "gone", org_closed: "gone", not_linked: "gone", demo: "demo", deleting: "deleting", err: "err" };

async function act(fd: FormData, run: (e: OrgEntry, familyId: string) => Promise<HandNote | null>): Promise<never> {
  const id = str(fd, "book");
  if (!UUID.test(id)) redirect("/center/books");
  const page = `/center/books/${id}/handover`;
  let to = `${page}?r=err`;
  try {
    const e = await requireOrg("org_books");
    const r = await run(e, id);
    to = r ? `${page}?r=${r}` : page;
  } catch (e) {
    if (e instanceof AuthzError) to = "/center";
    else console.error("[centers] передача книги:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
  }
  redirect(to);
}

/** Передача этой книги, с которой человек работал на экране: пока он смотрел, могли сделать другую. */
async function shown(e: OrgEntry, familyId: string, fd: FormData): Promise<HandoverView | null> {
  const view = await requireHandoverStore().latest(e.org.id, familyId);
  return view && view.row.id === str(fd, "handover") && isLive(view.row) ? view : null;
}

export async function createAction(fd: FormData): Promise<void> {
  await act(fd, async (e, id) => {
    const kind = KINDS.find((k) => k === str(fd, "kind"));
    const more = fd.getAll("with").map(String);
    if (!kind || !more.every((f) => UUID.test(f))) return "err";
    const actor = await orgAudit(e, "handover_created", { stored: true });
    const r = await createHandover({ orgId: e.org.id, kind, familyIds: [id, ...more], by: e.actor.accountId ?? null, actor });
    return r.ok ? null : WHY[r.error];
  });
}

export async function mailAction(fd: FormData): Promise<void> {
  await act(fd, async (e, id) => {
    const view = await shown(e, id, fd);
    if (!view || view.row.status !== "open" || view.row.kind !== "link") return "gone";
    return mailTakeLink({ view, email: str(fd, "email"), origin: await origin(), lang: await getLocale() });
  });
}

export async function revokeAction(fd: FormData): Promise<void> {
  await act(fd, async (e, id) => {
    const view = await shown(e, id, fd);
    if (!view) return "gone";
    const actor = await orgAudit(e, "handover_revoked", { stored: true });
    return (await requireHandoverStore().revoke(e.org.id, view.row.id, actor)) ? "revoked" : "gone";
  });
}

export async function answerAction(fd: FormData): Promise<void> {
  await act(fd, async (e, id) => {
    const yes = { yes: true, no: false }[str(fd, "yes")];
    const view = await shown(e, id, fd);
    if (yes === undefined) return "err";
    if (!view || view.row.status !== "waiting") return "gone";
    const actor = await orgAudit(e, yes ? "book_handed" : "handover_refused", { stored: true });
    const i = { orgId: e.org.id, id: view.row.id, by: e.actor.accountId ?? null, actor, center: view.org.name, origin: await origin() };
    return yes ? confirmHandover(i) : refuseHandover(i);
  });
}
