"use server";
// Ц6 (docs/v3/CENTERS.md §8): удалить книгу по просьбе рассказчика и вернуть её, пока срок не вышел. Право org_erase — руководитель со свежим
// кодом (requireOrg сам ответит need_reauth). Команда в админском режиме книги центра не удаляет: для этого есть админка с причиной.
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { requestOrigin } from "@/lib/auth/server";
import { AuthzError, requireOrg } from "@/lib/authz/server";
import { eraseBook, keepBook } from "@/lib/centers/erase";
import { orgAudit } from "@/lib/centers/events";
import { cabinetDeps } from "@/lib/jobs/cabinet/server";
import type { EraseNoteKey } from "./notes";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function act(fd: FormData, run: typeof eraseBook, action: "book_erase" | "book_kept", need?: string): Promise<never> {
  const id = String(fd.get("book") ?? "");
  if (!UUID.test(id)) redirect("/center/books");
  const page = `/center/books/${id}/erase`;
  let to = `${page}?r=err`;
  try {
    const e = await requireOrg("org_erase");
    const d = cabinetDeps(requestOrigin(await headers()) ?? "");
    let r: EraseNoteKey = "err";
    if (need && !fd.has(need)) r = "asked";
    else if (d) {
      const actor = await orgAudit(e, action, { stored: true });
      r = await run(d, { orgId: e.org.id, familyId: id, actor });
    }
    to = `${page}?r=${r}`;
  } catch (e) {
    if (e instanceof AuthzError) to = e.verdict === "need_reauth" ? page : "/center";
    else console.error("[centers] удаление книги:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
  }
  redirect(to);
}

export async function eraseAction(fd: FormData): Promise<void> {
  await act(fd, eraseBook, "book_erase", "asked");
}

export async function keepAction(fd: FormData): Promise<void> {
  await act(fd, keepBook, "book_kept");
}
