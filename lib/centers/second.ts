import "server-only";
// Ц9 (docs/v3/CENTERS.md §10.2, флаг centers_v1): вторая книга из древа. Центр выбирает человека в древе своей книги и вносит его в список
// «Ждём сегодня» — книга начнётся на планшете после ответов самого человека, с нового согласия. Из древа берём ТОЛЬКО имя и год рождения,
// и берёт их сервер: из формы приходит id человека, а имя — лишь тогда, когда в древе его нет («мама»).
import type { CenterActor } from "@/lib/db/centers";
import { requireCenterBooksStore } from "@/lib/db/centers/books";
import { requireMoneyStore } from "@/lib/db/centers/money";
import { loadTree } from "@/lib/tree";
import type { OrgBilling } from "@/lib/types";
import { addFromTree, type NewElderInput } from "./elders";
import { loadBook, type BookItem } from "./list";
import type { SecondNote } from "@/app/center/books/[id]/second/notes";

/** Можно ли начать книгу из древа этой: она у центра, без владельца, и рассказчик разрешил сотрудникам её читать. */
export const canStartSecond = (b: Pick<BookItem, "status" | "hasOwner" | "staffReads" | "demo">): boolean =>
  b.staffReads && !b.hasOwner && !b.demo && b.status !== "family" && b.status !== "closed" && b.status !== "detached";

/** Сколько книг можно начать; null — центр баланса не ведёт (АКНЦ), платить не нужно. */
export async function bookLeft(org: { id: string; billing: OrgBilling }): Promise<number | null> {
  if (org.billing === "free") return null;
  return (await requireMoneyStore().balance(org.id)).find((b) => b.unit === "book")?.available ?? 0;
}

export interface TreePerson {
  id: string;
  /** Имя, а у человека без имени — кто он («Мама») */
  name: string;
  /** Имя из древа; null — в древе только родство */
  realName: string | null;
  birthYear: number | null;
  state: { kind: "free" } | { kind: "waiting" } | { kind: "book"; /** null — книга уехала в другой регион: номер есть, открыть нечего */ familyId: string | null; number: number };
}

/** Кого из древа можно записать: живые люди без своей книги. Древо дописываем, как это делает страница семьи: id человека должен быть постоянным. */
export async function treePeople(orgId: string, familyId: string): Promise<TreePerson[]> {
  const [{ model }, known] = await Promise.all([loadTree(familyId, { write: true }), requireCenterBooksStore().secondPeople(orgId, familyId)]);
  const seen = new Set<string>();
  return [...model.nodes, ...model.hidden, ...model.others].flatMap((n) => {
    if (seen.has(n.id) || n.isViewer || n.storytellerId || n.deathYear) return [];
    seen.add(n.id);
    const k = known.get(n.id);
    const state: TreePerson["state"] = k && k.number !== null ? { kind: "book", familyId: k.familyId, number: k.number } : k?.waiting ? { kind: "waiting" } : { kind: "free" };
    return [{ id: n.id, name: n.name, realName: n.realName?.trim() || null, birthYear: n.birthYear, state }];
  });
}

export interface SecondInput extends Omit<NewElderInput, "volunteerId"> {
  familyId: string;
  person: string;
}

/** Внести человека из древа. Кто он — решает древо, можно ли — транзакция хранилища (startSecond): пока смотрели, книгу могли передать. */
export async function startSecondBook(orgId: string, i: SecondInput, by: string | null, actor: CenterActor): Promise<SecondNote> {
  const book = await loadBook(orgId, i.familyId);
  if (!book || !canStartSecond(book)) return "closed";
  const p = (await treePeople(orgId, i.familyId)).find((x) => x.id === i.person);
  if (!p) return "gone";
  const birthYear = p.birthYear && p.birthYear >= 1850 && p.birthYear <= 2100 ? p.birthYear : null;
  return addFromTree(orgId, { familyId: i.familyId, person: p.id, birthYear }, { name: p.realName ?? i.name, phone: i.phone, visitOn: i.visitOn, agreed: i.agreed }, by, actor);
}
