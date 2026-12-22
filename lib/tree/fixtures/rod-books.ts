// Р5б: вымышленные книги для слоя «Род» (docs/v3/ROD.md §7). В каждое поле, которого Роду не показывают, вписана метка SECRET: в ответе
// слоя её быть не должно нигде. Люди вымышленные; только тесты.
import type { TreeSource } from "../build";

export const SECRET = "ТАЙНА";

type G = "f" | "m";
/** имя, пол, год рождения, год смерти */
export type RodPerson = [name: string, gender: G | null, born?: number | null, died?: number | null];
export type RodEdge = [string, "parent" | "spouse" | "sibling", string];

const uuid = (n: number) => `00000000-0000-4000-8000-${n.toString(16).padStart(12, "0")}`;

export interface RodTestBook {
  src: TreeSource;
  familyId: string;
  storyteller: string;
  id: (key: string) => string;
}

/** seed — свой у каждой книги; первый рассказчик — первый в списке narrators. */
export function rodBook(seed: number, narrators: string | string[], people: Record<string, RodPerson>, edges: RodEdge[]): RodTestBook {
  const base = 0xb5b000000 + seed * 0x1000;
  const keys = Object.keys(people);
  const id = (key: string) => {
    if (!people[key]) throw new Error(`нет человека ${key}`);
    return uuid(base + 0x100 + keys.indexOf(key));
  };
  const familyId = uuid(base);
  const list = [narrators].flat();
  const storytellers = list.map((k, i) => ({
    id: uuid(base + 1 + i),
    name: people[k]![0],
    name_ko: null,
    birth_year: people[k]![2] ?? null,
    death_year: null,
    photo_url: `/photo/${SECRET}.jpg`,
    birth_place: `${SECRET} станция`,
    created_at: `2026-12-0${i + 1}T00:00:00Z`,
    gender: people[k]![1],
    entity_id: id(k),
  }));
  const chapters = storytellers.map((s, i) => ({
    id: uuid(base + 0x20 + i),
    question_id: "childhood-01",
    storyteller_id: s.id,
    text_ru: `${SECRET} глава о семье`,
    facts: [{ type: "place" as const, value: `${SECRET} село` }],
  }));
  return {
    familyId,
    storyteller: storytellers[0]!.id,
    id,
    src: {
      familyId,
      assembler: true,
      kin: true,
      storytellers,
      entities: keys.map((k) => ({
        id: id(k),
        family_id: familyId,
        kind: "person" as const,
        name_ru: people[k]![0],
        name_ko: null,
        description: `${SECRET} описание`,
        story_ids: [chapters[0]!.id],
        source: "family" as const,
        birth_year: people[k]![2] ?? null,
        death_year: people[k]![3] ?? null,
        gender: people[k]![1],
        same_as: null,
        photo_url: `/photo/${SECRET}-${k}.jpg`,
        birth_place: `${SECRET} город`,
      })),
      chapters,
      relations: edges.map(([a, kind, b]) => ({ from_entity_id: id(a), to_entity_id: id(b), kind, source: "family" as const })),
    } as TreeSource,
  };
}

/** Книга дяди Марата: он — брат Оксаны. Род мамы. */
export const uncleBook = () =>
  rodBook(
    1,
    "me",
    {
      me: ["Югай Марат", "m", 1960],
      wife: ["Югай Динара", "f", 1962],
      father: ["Югай Степан", "m", 1930, 2001],
      mother: ["Югай Вера", "f", 1933, 2010],
      son: ["Югай Тимур", "m", 1988],
      kid: ["Югай Арсен", "m", 2019],
    },
    [
      ["father", "spouse", "mother"],
      ["father", "parent", "me"],
      ["mother", "parent", "me"],
      ["me", "spouse", "wife"],
      ["me", "parent", "son"],
      ["wife", "parent", "son"],
      ["son", "parent", "kid"],
    ],
  );

/** Книга Оксаны: её родители и брат, муж Роман со своей роднёй, дети и внуки. Книга в двух Родах (случай 4). */
export const coupleBook = () =>
  rodBook(
    2,
    "me",
    {
      me: ["Цай Оксана", "f", 1964],
      father: ["Степан Югай", "m", 1930, 2001],
      mother: ["Вера Югай", "f", 1933, 2010],
      brother: ["Марат Югай", "m", 1960],
      husband: ["Цай Роман", "m", 1961],
      hfather: ["Цай Борис", "m", 1931, 1999],
      hmother: ["Цай Галина", "f", 1935, 2015],
      hbrother: ["Цай Леонид", "m", 1966],
      hniece: ["Цай Алла", "f", 1992],
      son: ["Цай Денис", "m", 1987],
      swife: ["Цай Мадина", "f", 1989],
      swmother: ["Омарова Сауле", "f", 1958],
      girl: ["Цай Эвелина", "f", 2016],
      baby: ["Цай Мирон", "m", null],
      neighbour: ["Соседка Рая", "f", 1950],
    },
    [
      ["father", "spouse", "mother"],
      ["father", "parent", "me"],
      ["mother", "parent", "me"],
      ["father", "parent", "brother"],
      ["mother", "parent", "brother"],
      ["me", "spouse", "husband"],
      ["hfather", "spouse", "hmother"],
      ["hfather", "parent", "husband"],
      ["hmother", "parent", "husband"],
      ["hfather", "parent", "hbrother"],
      ["hmother", "parent", "hbrother"],
      ["hbrother", "parent", "hniece"],
      ["me", "parent", "son"],
      ["husband", "parent", "son"],
      ["son", "spouse", "swife"],
      ["swmother", "parent", "swife"],
      ["son", "parent", "girl"],
      ["swife", "parent", "girl"],
      ["son", "parent", "baby"],
      ["swife", "parent", "baby"],
    ],
  );

/** Книга деверя Леонида: Род папы. */
export const inlawBook = () =>
  rodBook(
    3,
    "me",
    {
      me: ["Леонид Цай", "m", 1966],
      father: ["Борис Цай", "m", 1931, 1999],
      mother: ["Галина Цай", "f", 1935, 2015],
      daughter: ["Алла Цай", "f", 1992],
    },
    [
      ["father", "spouse", "mother"],
      ["father", "parent", "me"],
      ["mother", "parent", "me"],
      ["me", "parent", "daughter"],
    ],
  );
