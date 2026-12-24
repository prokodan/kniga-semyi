"use server";
// Ц6 (docs/v3/CENTERS.md §7.1, §12.3): код для семьи на экране «Готово». Показать его может только планшет центра с открытым днём и только для
// книги, которую он сейчас держит: по чужому id кода не получить. Спросить о состоянии и погасить можно и после того, как книга ушла.
import { headers } from "next/headers";
import { requestOrigin } from "@/lib/auth/server";
import { qrSvg } from "@/lib/book/qr";
import { eventActor } from "@/lib/centers/events";
import { createHandover, hideTabletCode, isLive } from "@/lib/centers/handover";
import { kioskNow } from "@/lib/centers/kiosk/tablet";
import { tabletEntry } from "@/lib/centers/start";
import { requireHandoverStore } from "@/lib/db/centers/handover";
import { siteUrl } from "@/lib/hosting";
import { getT } from "@/lib/i18n/server";

export type CodeState = "open" | "done" | "gone";

const said = (e: unknown) => {
  console.error("[centers] код на планшете:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
  return null;
};

/** Новый код; прежний у этой книги сразу гаснет. null — показать нельзя. */
export async function showCodeAction(familyId: string): Promise<{ id: string; svg: string } | null> {
  try {
    const e = await tabletEntry();
    const k = await kioskNow();
    if (!e || k.kind !== "tablet" || k.orgId !== e.org.id || !k.bookId || k.bookId !== familyId) return null;
    const r = await createHandover({ orgId: e.org.id, kind: "tablet", familyIds: [familyId], by: null, actor: eventActor(e.actor) });
    if (!r.ok) return null;
    const { t } = await getT();
    return { id: r.view.row.id, svg: await qrSvg(`${requestOrigin(await headers()) ?? siteUrl() ?? ""}${r.path}`, t("ch.kiosk.qr")) };
  } catch (e) {
    return said(e);
  }
}

async function mine(familyId: string, id: string) {
  const e = await tabletEntry();
  const view = e ? await requireHandoverStore().latest(e.org.id, familyId) : null;
  return e && view?.row.id === id && view.row.kind === "tablet" ? { e, row: view.row } : null;
}

/** Забрали ли книгу. null — нет связи: экран просто спросит ещё раз. */
export async function codeStateAction(familyId: string, id: string): Promise<CodeState | null> {
  try {
    const h = await mine(familyId, id);
    return !h ? "gone" : h.row.status === "done" ? "done" : isLive(h.row) ? "open" : "gone";
  } catch (e) {
    return said(e);
  }
}

/** Экран с кодом сменился. */
export async function hideCodeAction(familyId: string, id: string): Promise<void> {
  try {
    const h = await mine(familyId, id);
    if (h) await hideTabletCode(h.e.org.id, familyId, eventActor(h.e.actor));
  } catch (e) {
    said(e);
  }
}
