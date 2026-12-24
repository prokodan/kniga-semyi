"use server";
// Ц7 (docs/v3/CENTERS.md §8.4): подарить книгу, отозвать подарок, ссылка общины. Право org_links — только руководитель; центр — из входа, а не
// из формы. Строку журнала центра хранилище пишет той же транзакцией.
import { redirect } from "next/navigation";
import { AuthzError, requireOrg, type OrgEntry } from "@/lib/authz/server";
import type { CenterActor } from "@/lib/db/centers";
import { orgAudit } from "@/lib/centers/events";
import { giveBook, openCommunityLink } from "@/lib/centers/links";
import { requireMoneyStore, UUID } from "@/lib/db/centers/money";
import type { LinkNote } from "./notes";

const GIFT = "/center/links";
const COMMUNITY = "/center/links?tab=community";
const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

async function act(back: string, action: string, run: (e: OrgEntry, actor: CenterActor) => Promise<LinkNote>): Promise<never> {
  let r: LinkNote = "err";
  try {
    const e = await requireOrg("org_links");
    r = await run(e, await orgAudit(e, action, { stored: true }));
  } catch (e) {
    if (e instanceof AuthzError) redirect("/center");
    console.error("[centers] ссылки:", e instanceof Error ? e.message.slice(0, 120) : "ошибка");
  }
  redirect(`${back}${back.includes("?") ? "&" : "?"}r=${r}`);
}

export async function giftAction(fd: FormData): Promise<void> {
  await act(GIFT, "gift_created", (e, actor) => giveBook(e.org.id, { id: str(fd, "id"), name: str(fd, "name"), contact: str(fd, "contact"), by: e.actor.accountId ?? null }, actor));
}

export async function revokeAction(fd: FormData): Promise<void> {
  const id = str(fd, "id");
  await act(GIFT, "gift_revoked", async (e, actor) => {
    const r = UUID.test(id) ? await requireMoneyStore().revokeGift(e.org.id, id, actor) : "gone";
    return r === "ok" ? "revoked" : r;
  });
}

export async function communityAction(fd: FormData): Promise<void> {
  await act(COMMUNITY, "community_created", (e, actor) => openCommunityLink(e.org.id, { id: str(fd, "id"), by: e.actor.accountId ?? null }, actor));
}

export async function communityOffAction(): Promise<void> {
  await act(COMMUNITY, "community_closed", async (e, actor) => ((await requireMoneyStore().closeCommunity(e.org.id, actor)) ? "off" : "gone"));
}
