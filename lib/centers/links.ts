import "server-only";
// Ц7 (docs/v3/CENTERS.md §8.4): две ссылки центра. «В подарок» — одна ссылка, одна книга, платит центр; «со скидкой общины» — одна общая
// ссылка, платит семья. В базе только хэш ссылки: сам адрес выводится из id строки и секрета, поэтому его видно в кабинете и потом.
// Имя и контакт получателя лежат шифртекстом (подпись — таблица, строка, поле) и стираются через CENTER.recipientDays после конца подарка.
import { regionAuthKeys } from "@/lib/auth/config";
import { decryptField, encryptField } from "@/lib/auth/crypto";
import { familyRegion } from "@/lib/db/region-scope";
import { centerLinkToken, hashToken } from "@/lib/db/token-core";
import { tokenConfig } from "@/lib/db/token-service";
import { moneyStore, requireMoneyStore, UUID, type CenterLink, type OpenLink } from "@/lib/db/centers/money";
import type { CenterActor } from "@/lib/db/centers";
import { dataRegion } from "@/lib/hosting";
import { regionInfo } from "@/lib/regions/registry";
import { repeatId } from "@/lib/repeat-key";
import type { OrgLinkRow } from "@/lib/types";
import { centerForMe } from "./shown";

export type LinkKind = OrgLinkRow["kind"];
const PURPOSE = { gift: "center-gift", community: "center-community" } as const;
const TOKEN = /^[0-9a-f]{64}$/;

function key(): Buffer | null {
  const region = familyRegion() ?? dataRegion();
  return regionAuthKeys(region, dataRegion(), regionInfo(region)?.envPrefix ?? null)?.key ?? null;
}
const aad = (id: string) => `org:org_links:${id}:recipient`;

export interface Recipient {
  name: string;
  contact: string | null;
}

function openRecipient(id: string, enc: string | null): Recipient | null {
  const k = enc ? key() : null;
  const text = k ? decryptField(k, enc!, aad(id)) : null;
  if (!text) return null;
  try {
    const r = JSON.parse(text) as Partial<Recipient>;
    return typeof r.name === "string" ? { name: r.name, contact: typeof r.contact === "string" ? r.contact : null } : null;
  } catch {
    return null;
  }
}

/** Путь страницы ссылки. null — секрет ссылок не задан. */
export function linkPath(kind: LinkKind, id: string): string | null {
  const pepper = tokenConfig().pepper;
  return pepper ? `/${kind}/${centerLinkToken(pepper, PURPOSE[kind], id)}` : null;
}

export interface LinkView extends CenterLink {
  recipient: Recipient | null;
  /** Адрес есть только у действующей ссылки */
  path: string | null;
}

export async function linkViews(orgId: string): Promise<LinkView[]> {
  const rows = await requireMoneyStore().links(orgId);
  return rows.map((l) => {
    const live = l.kind === "community" ? !l.revoked_at : l.status === "created" || l.status === "opened";
    return { ...l, recipient: openRecipient(l.id, l.recipient_enc), path: live ? linkPath(l.kind, l.id) : null };
  });
}

const clean = (s: string, max: number) => s.replace(/[\p{Cc}\p{Cf}]/gu, " ").replace(/\s+/g, " ").trim().slice(0, max);

export type GiftNote = "gift" | "need_name" | "empty" | "closed" | "err";

/** id — ключ формы: второе нажатие не отложит вторую книгу, а другое имя или контакт с тем же ключом («Назад») — новый подарок (#1923). */
export async function giveBook(orgId: string, i: { id: string; name: string; contact: string; by: string | null }, actor: CenterActor): Promise<GiftNote> {
  const name = clean(i.name, 80);
  if (!name) return "need_name";
  const pepper = tokenConfig().pepper;
  const k = key();
  const contact = clean(i.contact, 120) || null;
  const id = repeatId(i.id, orgId, name, contact);
  if (!pepper || !k || !id) return "err";
  const r = await requireMoneyStore().createGift(
    orgId,
    {
      id,
      tokenHmac: hashToken(centerLinkToken(pepper, PURPOSE.gift, id), pepper),
      recipientEnc: encryptField(k, JSON.stringify({ name, contact } satisfies Recipient), aad(id)),
      by: i.by,
    },
    actor,
  );
  return r === "ok" ? "gift" : r;
}

export async function openCommunityLink(orgId: string, i: { id: string; by: string | null }, actor: CenterActor): Promise<"community" | "closed" | "err"> {
  const pepper = tokenConfig().pepper;
  if (!pepper || !UUID.test(i.id)) return "err";
  const id = i.id.toLowerCase();
  const r = await requireMoneyStore().newCommunity(orgId, { id, tokenHmac: hashToken(centerLinkToken(pepper, PURPOSE.community, id), pepper), by: i.by }, actor);
  return r === "ok" ? "community" : r;
}

export type LinkState = "ready" | "started" | "gone";
export interface OpenedLink {
  link: OpenLink;
  recipient: Recipient | null;
  state: LinkState;
}

/** Ссылка по адресу. Чужая, отозванная, закрытый центр — одно и то же «нет» (null); начатый подарок — отдельно: «книга уже начата». */
export async function openLink(kind: LinkKind, token: string | null | undefined): Promise<OpenedLink | null> {
  const store = moneyStore();
  const pepper = tokenConfig().pepper;
  if (!store || !pepper || !token || !TOKEN.test(token)) return null;
  const link = await store.linkByHash(hashToken(token, pepper));
  if (!link || link.kind !== kind || link.revoked_at || link.status === "revoked") return null;
  if (!(await centerForMe(link.org_id))) return null; // Ф3 (§20): центр не показан этому человеку — ссылки как будто нет
  if (kind === "gift" && (link.status === "started" || link.status === "spent")) return { link, recipient: null, state: "started" };
  if (link.orgStatus !== "active") return null;
  return { link, recipient: openRecipient(link.id, link.recipient_enc), state: "ready" };
}
