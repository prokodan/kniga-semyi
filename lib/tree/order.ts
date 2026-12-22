// Р1г (#1689, #1692, флаг tree_order, решение Данила 22.12): постоянный порядок людей — год рождения → порядок упоминания в
// главах → имя. Без года — после тех, у кого он есть. От id и порядка строк в базе не зависит. Чистая функция.
import { factPeople, sameEntity } from "@/lib/pipeline/entities";
import type { TreePerson, TreeSource } from "./build";

const norm = (name: string) => name.trim().toLowerCase().replace(/ё/g, "е");

/** Где человека назвали впервые: место имени в главах по порядку глав; имени в фактах нет — конец первой его главы. */
function firstMentions(src: TreeSource, canon: (id: string) => string): Map<string, number> {
  const said = new Map<string, number>();
  const chapterEnd = new Map<string, number>();
  let at = 0;
  for (const ch of src.chapters) {
    for (const f of ch.facts ?? []) for (const name of factPeople(f)) if (!said.has(norm(name))) said.set(norm(name), at++);
    chapterEnd.set(ch.id, at++);
  }
  // «Анна» и «Анну» — один человек (sameEntity), но так сравниваем только имена из одного слова
  const single = [...said].filter(([name]) => !name.includes(" "));
  const out = new Map<string, number>();
  for (const e of src.entities) {
    if (e.kind !== "person") continue;
    const name = norm(e.name_ru);
    const places = (e.story_ids ?? []).map((id) => chapterEnd.get(id) ?? Infinity);
    const exact = said.get(name);
    if (exact !== undefined) places.push(exact);
    else if (!name.includes(" ")) for (const [other, n] of single) if (sameEntity(name, other)) places.push(n);
    const id = canon(e.id); // «это один человек» — считаем по самому раннему имени
    out.set(id, Math.min(out.get(id) ?? Infinity, ...places));
  }
  return out;
}

/** id человека → его место в общем порядке (0, 1, 2 …). */
export function peopleOrder(src: TreeSource, people: readonly TreePerson[], canon: (id: string) => string, yearOf: (id: string) => number | null): Map<string, number> {
  const mention = firstMentions(src, canon);
  const by = (a: number, b: number) => (a === b ? 0 : a < b ? -1 : 1); // Infinity − Infinity = NaN
  return new Map(
    people
      .map((p) => ({ id: p.id, name: p.name_ru, year: yearOf(p.id) ?? Infinity, at: mention.get(p.id) ?? Infinity }))
      .sort((a, b) => by(a.year, b.year) || by(a.at, b.at) || a.name.localeCompare(b.name, "ru") || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))
      .map((p, i) => [p.id, i]),
  );
}

type Placed = { birthYear: number | null; order?: number };

/** Кто раньше в ряду: по общему порядку, а с выключенным флагом (места нет) — только по году, как раньше. */
export function byAge(a: Placed, b: Placed): number {
  return a.order !== undefined && b.order !== undefined ? a.order - b.order : (a.birthYear ?? 9999) - (b.birthYear ?? 9999);
}

/** Люди древа в общем порядке; флаг выключен — как пришли. */
export function inOrder<T extends Placed>(nodes: T[]): T[] {
  return nodes.every((n) => n.order !== undefined) ? [...nodes].sort(byAge) : nodes;
}
