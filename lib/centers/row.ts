import "server-only";
// Ц1: строка org_books одной книги для centerOf. Флаг centers_v1 выключен — null (центр решает прежний признак киоска), таблицы не
// читаются. Хранилища нет (флаг включён без DATABASE_URL) — исключение: чья книга, не угадываем.
import { requireCenterStore } from "@/lib/db/centers";
import type { Family, OrgBookRow } from "@/lib/types";
import { centerOf } from "./books";
import { centersOn } from "./on";

export async function bookRowOf(familyId: string): Promise<OrgBookRow | null> {
  if (!centersOn()) return null;
  return (await requireCenterStore().rowsOf([familyId])).get(familyId) ?? null;
}

/** Книга сейчас у центра: рядом волонтёр, поэтому рецептов и «Сообщить о проблеме» на записи нет. Книга у семьи — обычная. */
export async function atCenter(family: Pick<Family, "id" | "source">): Promise<boolean> {
  return centerOf(family, await bookRowOf(family.id))?.custody === "center";
}
