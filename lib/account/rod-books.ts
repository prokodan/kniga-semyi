import "server-only";
// Р5в (флаг rod_v1, docs/v3/ROD.md §4, §6): свои книги для «Вашего Рода» и люди одной своей книги — выбрать, через кого родня.
// Право решает lib/authz (владелец); люди отдаются только книги из этого списка, чужое древо сюда не попадает.
import type { AuthService } from "@/lib/auth/service";
import type { MyFamily } from "@/lib/auth/store";
import { can, type FamilyAction } from "@/lib/authz";
import { loadSpellings } from "@/lib/spelling/store";
import { loadTree } from "@/lib/tree";
import { bookPeople, layerBook, type PersonSide } from "@/lib/tree/layers";

export interface RodMe {
  accountId: string;
  service: Pick<AuthService, "myFamilies">;
}

/** Действия владельца без нового кода: отозвать ссылку, отказать, отправить запрос. */
export const ROD_OWNER: FamilyAction = "settings";

/** Книги, где аккаунт — владелец, новые сверху. */
export async function ownBooks(me: RodMe): Promise<MyFamily[]> {
  const mine = await me.service.myFamilies(me.accountId);
  return mine
    .filter((f) => can({ kind: "member", familyId: f.family_id, role: f.role, accountId: me.accountId, fresh: false }, { action: ROD_OWNER, family: { id: f.family_id } }) === "ok")
    .sort((x, y) => y.created_at.localeCompare(x.created_at) || (x.family_id < y.family_id ? -1 : 1));
}

/** Люди своей книги (из ownBooks), рассказчик первым. write — людям древа нужны постоянные id: то же записывает открытие древа. */
export async function peopleOf({ family_id: familyId }: Pick<MyFamily, "family_id">): Promise<PersonSide[]> {
  const [{ source }, spellings] = await Promise.all([loadTree(familyId, { write: true }), loadSpellings(familyId)]);
  return bookPeople(layerBook(source, { spellings }));
}

/** Рассказчики своей книги (из ownBooks): к кому относится «Кем приходится?». Здесь id рассказчика, а не человека древа. */
export async function tellersOf({ family_id: familyId }: Pick<MyFamily, "family_id">): Promise<{ id: string; name: string }[]> {
  return (await loadTree(familyId, { write: false })).source.storytellers.map(({ id, name }) => ({ id, name }));
}
