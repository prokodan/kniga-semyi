import "server-only";
// Ц7 (docs/v3/CENTERS.md §8.4): путь от страницы ссылки до новой книги. Секрет ссылки едет в httpOnly cookie, а не в адресе /start: адрес
// видят статистика и история браузера. В адресе только слово: /start?gift=1 или /start?community=1. Перед созданием книги ссылку
// проверяют заново. Cookie нет или ссылка уже не действует — говорим об этом и НЕ создаём обычную платную книгу молча.
import { cookies } from "next/headers";
import { secureCookie } from "@/app/admin/ai/_lib/session";
import { LINK_COOKIE } from "./cookies";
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

/** Действующая ссылка этого вида, по которой пришли. Другой вид, чужая, отозванная, начатая — null. */
export async function entryLink(kind: LinkKind): Promise<OpenedLink | null> {
  if (!(await centersForMe())) return null;
  const [k, token] = ((await cookies()).get(LINK_COOKIE)?.value ?? "").split(".");
  if (k !== kind) return null;
  const opened = await openLink(kind, token);
  return opened?.state === "ready" ? opened : null;
}

/** Страница «ссылка не работает» — одна для всех причин. */
export const goneHref = (kind: LinkKind): string => `/${kind}/-`;
