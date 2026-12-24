"use server";
// Ц3 (docs/v3/CENTERS.md §12.5): решение по заявке центра. Право orgs_manage; сначала журнал команды, потом правка. Россию сервер не
// подтвердит, даже если кнопку вернуть в разметку: отказ стоит и в сервисе, и в самом хранилище.
import { headers } from "next/headers";
import { logTeamAction } from "@/lib/centers/events";
import { requestOrigin } from "@/lib/auth/server";
import { confirmCenter, declineCenter, type Decided } from "@/lib/centers/apply";
import { isOrgId } from "@/lib/centers/ids";
import { requireCenterStore } from "@/lib/db/centers";
import { backWith } from "../../_lib/super";
import { centersAction } from "../_lib/gate";

const PAGE = "/admin/centers/requests";
const FAIL = "Не удалось сохранить. Попробуйте ещё раз.";
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").replace(/\s+/g, " ").trim();
const SAID: Partial<Record<Decided["r"], string>> = {
  gone: "Эту заявку уже решили раньше.",
  closed: "Центры в России пока не подтверждаем: сначала разместим данные в стране.",
};

async function decide(fd: FormData, action: "center_confirmed" | "center_declined", run: (i: Parameters<typeof confirmCenter>[0]) => Promise<Decided>, done: string): Promise<never> {
  const { staff, actor } = await centersAction(PAGE, "orgs_manage");
  const id = str(fd, "id");
  let r: Decided | null = null;
  try {
    const org = isOrgId(id) ? await requireCenterStore().org(id) : null;
    if (org) {
      await logTeamAction(staff, id, action);
      r = await run({ org, actor, origin: requestOrigin(await headers()) ?? "" });
    }
  } catch (e) {
    console.error("[centers] админка, заявка:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
  }
  if (!r) backWith(PAGE, "err", FAIL);
  if (r.r !== "ok") backWith(PAGE, "err", SAID[r.r] ?? FAIL);
  backWith(PAGE, "ok", r.mailed ? `${done} Письмо руководителю отправлено.` : `${done} Письмо не ушло: свяжитесь с руководителем сами.`);
}

export async function confirmAction(fd: FormData): Promise<void> {
  await decide(fd, "center_confirmed", (i) => confirmCenter(i), "Центр подтверждён: он может записывать людей.");
}

export async function declineAction(fd: FormData): Promise<void> {
  const reason = str(fd, "reason").slice(0, 300);
  if (!reason) backWith(PAGE, "err", "Напишите причину: её увидит руководитель центра.");
  await decide(fd, "center_declined", (i) => declineCenter({ ...i, reason }), "Заявка отклонена.");
}
