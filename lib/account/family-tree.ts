import "server-only";
// Р3в (флаг family_tree): вход в экраны слоя «семья» — показывать ли переключатель «Книга · Семья» и «Как связаны книги», и
// куда вести из карточки. Сам слой и ответы — lib/tree/family-layer.ts: он проверяет права ещё раз, здесь только кнопки.
import type { MyFamily } from "@/lib/auth/store";
import { can } from "@/lib/authz";
import { memberLinkToken } from "@/lib/db/access";
import { flag } from "@/lib/flags";
import type { LayerViewer } from "@/lib/tree/family-layer";

/** Свои книги аккаунта (владелец — решает lib/authz), новые сверху. Флаг выключен или не вошли — пусто, базу не читаем. */
export async function familyTreeBooks(me: LayerViewer | null): Promise<MyFamily[]> {
  if (!me || !flag("family_tree")) return [];
  const all = await me.service.myFamilies(me.accountId);
  return all
    .filter((f) => can({ kind: "member", familyId: f.family_id, role: f.role, accountId: me.accountId, fresh: false }, { action: "settings", family: { id: f.family_id } }) === "ok")
    .sort((x, y) => y.created_at.localeCompare(x.created_at) || (x.family_id < y.family_id ? -1 : 1));
}

/** Личные ссылки аккаунта на его книги: /f/<токен>; ссылки сейчас нет — страница книги в кабинете. */
export async function bookHrefs(me: LayerViewer, familyIds: readonly string[]): Promise<Record<string, { href: string; tree: string | null }>> {
  const list = await Promise.all(
    familyIds.map(async (id) => {
      const token = await memberLinkToken(id, me.accountId).catch(() => null);
      return [id, token ? { href: `/f/${token}`, tree: `/f/${token}/tree` } : { href: `/account/books/${id}`, tree: null }] as const;
    }),
  );
  return Object.fromEntries(list);
}
