import "server-only";
// Ц2 (docs/v3/CENTERS.md §6, §12.4): центры вошедшего человека — для переключателя «Мои книги / Центр: …» в шапке, в листе книг и в
// кабинете. Флаг centers_v1 выключен — пусто и ни одного запроса к org_*. Список — не право: кабинет всё равно проверяет lib/authz.
import { cache } from "react";
import { myCenters } from "@/lib/authz/center-actor";
import { titleOf } from "./name";
import { centersOn } from "./on";

export interface CenterChoice {
  id: string;
  name: string;
}

export const centerChoices = cache(async (): Promise<CenterChoice[]> => {
  if (!centersOn()) return [];
  const mine = await myCenters().catch(() => null); // сбой — меню без центров, экран не падает
  return (mine?.list ?? []).map((m) => ({ id: m.org.id, name: titleOf(m.org).name }));
});
