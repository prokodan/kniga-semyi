"use server";
// Ц4 (docs/v3/CENTERS.md §12.2): планшеты центра. Право org_tablets, запись в журнал, потом правка. Код подключения приходит ответом
// действия один раз: в адресе страницы и в базе его нет (там только подпись).
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AuthzError, requireOrg } from "@/lib/authz/server";
import { orgAudit } from "@/lib/centers/events";
import { codeKey, newTabletCode, showTabletCode, tabletCodeHmac } from "@/lib/centers/kiosk/codes";
import { CENTER } from "@/lib/centers/settings";
import { requireTabletStore } from "@/lib/db/centers/kiosk";

const PAGE = "/center/tablets";

export interface TabletCodeState {
  code?: string;
  /** Когда код погаснет, мс */
  until?: number;
  error?: boolean;
}

const failed = (what: string, e: unknown) => console.error(`[centers] ${what}:`, e instanceof Error ? e.message.slice(0, 120) : "ошибка");

export async function addTabletAction(_: TabletCodeState, fd: FormData): Promise<TabletCodeState> {
  try {
    const e = await requireOrg("org_tablets");
    const key = codeKey();
    if (!key) return { error: true };
    const code = newTabletCode();
    const until = Date.now() + CENTER.tabletCodeMs;
    const name = String(fd.get("name") ?? "").trim().slice(0, 60);
    const store = requireTabletStore();
    const ok = await store.addTabletCode(e.org.id, {
      codeHmac: tabletCodeHmac(key, code),
      name: name || `Планшет ${(await store.tablets(e.org.id)).length + 1}`,
      createdBy: e.actor.accountId ?? null,
      expiresAt: new Date(until).toISOString(),
      actor: await orgAudit(e, "tablet_code", { stored: true }),
    });
    return ok ? { code: showTabletCode(code), until } : { error: true };
  } catch (e) {
    if (e instanceof AuthzError) redirect("/center");
    failed("код планшета", e);
    return { error: true };
  }
}

export async function revokeTabletAction(fd: FormData): Promise<void> {
  let to = PAGE;
  try {
    const e = await requireOrg("org_tablets");
    const id = String(fd.get("id") ?? "");
    const actor = await orgAudit(e, "tablet_off", { ref: `tablet:${id.slice(0, 80)}`, stored: true });
    await requireTabletStore().revokeTablet(e.org.id, id, e.actor.accountId ?? null, actor);
    revalidatePath(PAGE);
  } catch (e) {
    to = e instanceof AuthzError ? "/center" : `${PAGE}?r=err`;
    if (!(e instanceof AuthzError)) failed("отключение планшета", e);
  }
  redirect(to);
}
