// Р3а (флаг family_tree, docs/v3/ROD.md §3): порт скрепок «это один человек» между книгами и хранилище в памяти процесса
// (локально без базы, тесты). Пара хранится один раз: person_a < person_b. Кто вправе связывать, решает lib/tree/family-layer.ts.
import type { PersonLink } from "@/lib/types";

/** Человек книги: id семьи и id человека древа (family_entities, главная запись). */
export interface BookPerson {
  familyId: string;
  personId: string;
}

export type LinkRow = Pick<PersonLink, "family_a" | "person_a" | "family_b" | "person_b" | "origin" | "state" | "created_at">;

export interface LinkStore {
  /** Скрепки, у которых ОБЕ книги из списка (и действующие, и отказы). Порядок постоянный: дата, потом id людей. */
  among(familyIds: readonly string[]): Promise<LinkRow[]>;
  /** Автосвязь: только если о паре ещё ничего не записано (отказ не оживает). true — строка появилась. */
  addAuto(a: BookPerson, b: BookPerson, by: string | null): Promise<boolean>;
  /** Решение владельца: «Да, один» / скрепка руками — active, «Нет, разные» / «Разъединить» — rejected. */
  decide(a: BookPerson, b: BookPerson, state: PersonLink["state"], by: string | null): Promise<void>;
  /** Р3б: кто включил «показывать рассказчику древо семьи» (families.narrator_tree_by); null — выключено. */
  narratorTreeBy(familyId: string): Promise<string | null>;
  /** Включить (id владельца) или выключить (null). false — такой книги нет. Право проверяет вызывающий. */
  setNarratorTree(familyId: string, by: string | null): Promise<boolean>;
}

type Side = { family: string; person: string };

/** Пара в порядке хранения; один и тот же человек или одна книга — null (такой скрепки не бывает). */
export function pairOf(a: BookPerson, b: BookPerson): Pick<LinkRow, "family_a" | "person_a" | "family_b" | "person_b"> | null {
  const [p, q] = [a, b].map((x) => ({ family: x.familyId.toLowerCase(), person: x.personId.toLowerCase() })) as [Side, Side];
  if (p.person === q.person || p.family === q.family) return null;
  const [x, y] = p.person < q.person ? [p, q] : [q, p];
  return { family_a: x.family, person_a: x.person, family_b: y.family, person_b: y.person };
}

export const byAge = (x: LinkRow, y: LinkRow) =>
  x.created_at.localeCompare(y.created_at) || x.person_a.localeCompare(y.person_a) || x.person_b.localeCompare(y.person_b);

export class MemoryLinkStore implements LinkStore {
  readonly rows = new Map<string, LinkRow>();
  private readonly narratorTree = new Map<string, string>();

  async among(familyIds: readonly string[]) {
    const ids = new Set(familyIds);
    return [...this.rows.values()].filter((r) => ids.has(r.family_a) && ids.has(r.family_b)).sort(byAge).map((r) => ({ ...r }));
  }

  async addAuto(a: BookPerson, b: BookPerson) {
    const p = pairOf(a, b);
    if (!p || this.rows.has(`${p.person_a} ${p.person_b}`)) return false;
    this.rows.set(`${p.person_a} ${p.person_b}`, { ...p, origin: "auto", state: "active", created_at: new Date().toISOString() });
    return true;
  }

  async decide(a: BookPerson, b: BookPerson, state: PersonLink["state"]) {
    const p = pairOf(a, b);
    if (!p) return;
    const was = this.rows.get(`${p.person_a} ${p.person_b}`);
    this.rows.set(`${p.person_a} ${p.person_b}`, { ...p, origin: "manual", state, created_at: was?.created_at ?? new Date().toISOString() });
  }

  async narratorTreeBy(familyId: string) {
    return this.narratorTree.get(familyId) ?? null;
  }

  async setNarratorTree(familyId: string, by: string | null) {
    if (by) this.narratorTree.set(familyId, by);
    else this.narratorTree.delete(familyId);
    return true;
  }
}
