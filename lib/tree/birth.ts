// #457: год рождения человека древа (не рассказчика) из facts глав — только если однозначно.
// Факт-дата о рождении («рождение мамы», «родилась Анна», year) относится к человеку, если его имя есть в самом факте
// или факт стоит сразу за фактом-человеком в той же главе. Все такие даты человека во всех главах совпадают — это его
// год; разошлись — года нет; дата по соседству, равная году рождения рассказчика, не берётся (семья впишет сама). Человек без имени («отец») по соседству не считается: им может быть
// чей угодно отец. Год, вписанный семьёй (birth_year), и год рассказчика важнее — вызывающий берёт этот последним.
import { factPeople, sameEntity } from "@/lib/pipeline/entities";
import type { StoryFact } from "@/lib/types";
import { isKinOnlyName } from "./kinship";

const BIRTH = /(рожд|родил|туған|туды|туылды)/i;

type Fact = Pick<StoryFact, "type" | "value"> & { year?: number | null };

export function birthYearsFromFacts(
  /** narratorYear — год рождения рассказчика главы: дата с ним рядом с человеком — скорее о самом рассказчике */
  chapters: readonly { facts: readonly Fact[] | null; narratorYear?: number | null }[],
  people: readonly { id: string; name_ru: string }[],
): Map<string, number> {
  const named = people.filter((p) => p.name_ru.trim() && !isKinOnlyName(p.name_ru));
  const who = (name: string) => named.filter((p) => sameEntity(p.name_ru, name));
  const years = new Map<string, Set<number>>();
  const add = (id: string, y: number) => years.set(id, (years.get(id) ?? new Set()).add(y));

  for (const ch of chapters) {
    const facts = ch.facts ?? [];
    facts.forEach((f, i) => {
      if (f.type !== "date" || !f.year || !Number.isInteger(f.year) || f.year < 1800 || f.year > 2100 || !BIRTH.test(f.value ?? "")) return;
      // имя в самом факте: «рождение Анны», «родилась Анна»
      const inValue = named.filter((p) => (f.value ?? "").split(/[^\p{L}-]+/u).some((w) => w.length > 1 && sameEntity(p.name_ru, w)));
      if (inValue.length === 1) return add(inValue[0]!.id, f.year);
      if (inValue.length > 1) return;
      // факт сразу за человеком: [person «Анна»] [date «рождение», 1920]
      const prev = facts[i - 1];
      if (!prev || prev.type !== "person") return;
      const names = factPeople(prev);
      if (names.length !== 1) return;
      const hit = who(names[0]!);
      if (hit.length === 1 && f.year !== ch.narratorYear) add(hit[0]!.id, f.year);
    });
  }

  const out = new Map<string, number>();
  for (const [id, set] of years) if (set.size === 1) out.set(id, [...set][0]!);
  return out;
}
