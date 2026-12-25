import "server-only";
// #2012: планы «было — стало» по выбранным семьям для /admin/chapters/relayout. Только чтение.
import { planRelayout, type RelayoutPlan, type RelayoutTo } from "@/lib/book/assemble/relayout";
import type { BookRepo } from "@/lib/db/book";

/** Столько семей считаем за один показ: план читает все рассказы семьи дважды. */
export const PLAN_FAMILIES = 5;

export const isUuid = (s: string) => /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(s);

/** Семьи из адреса страницы: только id, без повторов, не больше предела. */
export function pickFamilies(raw: string | string[] | undefined): string[] {
  const list = raw === undefined ? [] : Array.isArray(raw) ? raw : [raw];
  return [...new Set(list.filter(isUuid))].slice(0, PLAN_FAMILIES);
}

export interface FamilyPlan {
  familyId: string;
  /** рассказчики, у которых есть собранные главы */
  tellers: RelayoutPlan[];
}

export async function plansOf(repo: BookRepo, familyIds: readonly string[], to: RelayoutTo): Promise<FamilyPlan[]> {
  const out: FamilyPlan[] = [];
  for (const familyId of familyIds) {
    const tellers: RelayoutPlan[] = [];
    for (const id of await repo.storytellerIds(familyId)) tellers.push(await planRelayout(repo, familyId, id, to));
    out.push({ familyId, tellers: tellers.filter((t) => t.chapters > 0) });
  }
  return out;
}
