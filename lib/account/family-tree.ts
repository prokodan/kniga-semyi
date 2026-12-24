import "server-only";
// Р3в (флаг family_tree): вход в экраны слоя «семья» — показывать ли переключатель «Книга · Семья» и «Как связаны книги», и
// куда вести из карточки. Сам слой и ответы — lib/tree/family-layer.ts: он проверяет права ещё раз, здесь только кнопки.
import { authService } from "@/lib/auth/server";
import type { MyFamily } from "@/lib/auth/store";
import { can, type FamilyAction } from "@/lib/authz";
import { treeFamilyActor } from "@/lib/authz/server";
import { memberLinkToken } from "@/lib/db/access";
import { flag } from "@/lib/flags";
import type { LayerViewer } from "@/lib/tree/family-layer";

const may = (accountId: string, f: MyFamily, action: FamilyAction) => can({ kind: "member", familyId: f.family_id, role: f.role, accountId, fresh: false }, { action, family: { id: f.family_id } }) === "ok";

/** Свои книги аккаунта (владелец — решает lib/authz), новые сверху. Флаг выключен или не вошли — пусто, базу не читаем. */
export async function familyTreeBooks(me: LayerViewer | null): Promise<MyFamily[]> {
  if (!me || !flag("family_tree")) return [];
  const all = await me.service.myFamilies(me.accountId);
  return all.filter((f) => may(me.accountId, f, "settings")).sort((x, y) => y.created_at.localeCompare(x.created_at) || (x.family_id < y.family_id ? -1 : 1));
}

/**
 * Показывать ли в древе по этой ссылке переключатель «Книга · Семья» (Р3б): слой этому человеку положен — владельцу, соавтору,
 * читателю, а рассказчику — если владелец включил показ, — и книг у владельца две или больше. Сбой — нет: древо книги, как раньше.
 */
export async function hasFamilyLayer(token: string): Promise<boolean> {
  if (!flag("family_tree")) return false;
  try {
    const who = await treeFamilyActor(token);
    const auth = authService();
    if (!who || !auth.ok) return false;
    const owner = await auth.service.bookOwner(who.familyId);
    return owner !== null && (await familyTreeBooks({ accountId: owner, service: auth.service })).length > 1;
  } catch (e) {
    console.warn(`[family-tree] переключатель не показан — ${e instanceof Error ? e.message.slice(0, 120) : "ошибка"}`);
    return false;
  }
}

/**
 * Личные ссылки аккаунта на книги, где он участник: /f/<токен>; ссылки сейчас нет — страница книги в кабинете. Не участник
 * (и рассказчик без входа) — книги в ответе нет: ссылку не рисуем. tree — только тому, кто может править ту книгу.
 */
export async function bookHrefs(me: LayerViewer | null, familyIds: readonly string[]): Promise<Record<string, { href: string; tree: string | null }>> {
  if (!me || !familyIds.length) return {};
  const mine = (await me.service.myFamilies(me.accountId)).filter((f) => familyIds.includes(f.family_id));
  const list = await Promise.all(
    mine.map(async (f) => {
      const token = await memberLinkToken(f.family_id, me.accountId).catch(() => null);
      return [f.family_id, token ? { href: `/f/${token}`, tree: may(me.accountId, f, "edit") ? `/f/${token}/tree` : null } : { href: `/account/books/${f.family_id}`, tree: null }] as const;
    }),
  );
  return Object.fromEntries(list);
}
