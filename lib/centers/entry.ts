import "server-only";
// Ц7 (docs/v3/CENTERS.md §8.4): путь от страницы ссылки до новой книги. Секрет ссылки едет в httpOnly cookie, а не в адресе /start: адрес
// видят статистика и история браузера. В адресе только слово: /start?gift=1 или /start?community=1. Перед созданием книги ссылку
// проверяют заново. Cookie нет или ссылка уже не действует — говорим об этом и НЕ создаём обычную платную книгу молча.
import { cookies } from "next/headers";
import { secureCookie } from "@/app/admin/ai/_lib/session";
import { regionsRouting } from "@/lib/db";
import { LINK_COOKIE } from "./cookies";
import { parseRegionsSecret } from "@/lib/db/region-index";
import { openLinkTicket, sealLinkTicket } from "@/lib/regions/link-ticket";
import { openLink, type LinkKind, type OpenedLink } from "./links";
import { centersForMe } from "./shown";

const TWO_HOURS_S = 2 * 3600;
export const LINK_KINDS = ["gift", "community"] as const satisfies readonly LinkKind[];
export const isLinkKind = (v: unknown): v is LinkKind => (LINK_KINDS as readonly unknown[]).includes(v);

export async function rememberLink(kind: LinkKind, token: string): Promise<void> {
  (await cookies()).set(LINK_COOKIE, `${kind}.${token}`, { httpOnly: true, secure: await secureCookie(), sameSite: "lax", path: "/", maxAge: TWO_HOURS_S });
}

export async function forgetLink(): Promise<void> {
  (await cookies()).delete(LINK_COOKIE);
}

/** Ссылка, по которой начинают книгу: из неё нужны только id, центр и его название. */
export interface EntryLink {
  link: Pick<OpenedLink["link"], "id" | "org_id" | "orgName">;
}

/**
 * Действующая ссылка этого вида, по которой пришли. Другой вид, чужая, отозванная, начатая — null.
 * ticket (#1848) — билет с хоста другого региона: cookie осталась там, а строк центра здесь нет. Только для ссылки общины.
 */
export async function entryLink(kind: LinkKind, ticket?: string | null): Promise<EntryLink | null> {
  if (!(await centersForMe())) return null;
  const [k, token] = ((await cookies()).get(LINK_COOKIE)?.value ?? "").split(".");
  const opened = k === kind ? await openLink(kind, token) : null;
  if (opened?.state === "ready") return opened;
  const secret = kind === "community" && ticket && regionsRouting() ? parseRegionsSecret(process.env.REGIONS_SECRET) : null;
  const t = secret ? openLinkTicket(secret, ticket, Date.now()) : null;
  return t ? { link: { id: t.linkId, org_id: t.orgId, orgName: t.orgName } } : null;
}

/** #1848: билет ссылки общины для хоста другого региона. Секрета регионов нет — null: там скажут «ссылка не работает», а не продадут без скидки. */
export function linkTicket(kind: LinkKind, l: EntryLink): string | null {
  const secret = kind === "community" ? parseRegionsSecret(process.env.REGIONS_SECRET) : null;
  return secret ? sealLinkTicket(secret, { linkId: l.link.id, orgId: l.link.org_id, orgName: l.link.orgName }, Date.now()) : null;
}

/** Страница «ссылка не работает» — одна для всех причин. */
export const goneHref = (kind: LinkKind): string => `/${kind}/-`;
