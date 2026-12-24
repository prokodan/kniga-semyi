"use server";
// Ц5 (docs/v3/CENTERS.md §4.3–§4.5): действия сотрудника с книгой — поправить «кому книга», убрать показ, попросить доступ. Включить показ
// сотрудник не может (РД-02): такого действия здесь нет, а хранилище на by = "center_off" включать отказывается.
// Центр берётся из входа, не из формы: чужая книга в своём центре просто не найдётся.
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { requestOrigin } from "@/lib/auth/server";
import { AuthzError, requireOrg, type OrgEntry } from "@/lib/authz/server";
import { askAccess } from "@/lib/centers/access-request";
import { orgAudit } from "@/lib/centers/events";
import { orgTitle } from "@/lib/centers/title";
import { requireCenterStore } from "@/lib/db/centers";
import { requireCenterBooksStore } from "@/lib/db/centers/books";
import { BOOK_PLANS, type BookPlan } from "@/lib/types";
import type { BookNote } from "./notes";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function act(fd: FormData, run: (e: OrgEntry, familyId: string) => Promise<BookNote>): Promise<never> {
  const id = str(fd, "book");
  if (!UUID.test(id)) redirect("/center/books");
  const page = `/center/books/${id}`;
  let to = `${page}?r=err`;
  try {
    to = `${page}?r=${await run(await requireOrg("org_books"), id)}`;
  } catch (e) {
    if (e instanceof AuthzError) to = "/center";
    else console.error("[centers] книга центра:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
  }
  redirect(to);
}

export async function planAction(fd: FormData): Promise<void> {
  await act(fd, async (e, id) => {
    const plan = str(fd, "plan");
    if (!(BOOK_PLANS as readonly string[]).includes(plan)) return "err";
    const actor = await orgAudit(e, "plan_changed", { stored: true });
    return (await requireCenterBooksStore().setPlan(e.org.id, id, plan as BookPlan, actor)) ? "plan" : "gone";
  });
}

/** Убрать показ: «передумал — скажите сотруднику, уберём сразу». Только выключает. */
export async function stopShowAction(fd: FormData): Promise<void> {
  await act(fd, async (e, id) => {
    const what = str(fd, "what");
    if (what !== "staff" && what !== "screen") return "err";
    const actor = await orgAudit(e, "show_changed", { stored: true });
    const row = await requireCenterStore().setShow(e.org.id, id, { staff: what === "staff" ? false : null, screen: what === "screen" ? false : null, by: "center_off", actor });
    return row ? "stopped" : "gone";
  });
}

export async function askAction(fd: FormData): Promise<void> {
  await act(fd, async (e, id) => {
    const wants = { staff: fd.has("staff"), screen: fd.has("screen") };
    if (!wants.staff && !wants.screen) return "nothing";
    const actor = await orgAudit(e, "access_asked", { stored: true });
    const r = await askAccess({
      orgId: e.org.id,
      center: (await orgTitle(e.org.id)).name,
      familyId: id,
      wants,
      by: e.actor.accountId ?? null,
      actor,
      origin: requestOrigin(await headers()) ?? "",
    });
    if (!r) return "gone";
    return r.r === "wait" ? "early" : r.mailed ? "asked" : "asked_nomail";
  });
}
