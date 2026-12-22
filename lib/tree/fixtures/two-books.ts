// Р3а (docs/v3/ROD.md §7, случаи 1, 2, 5, 6): книги ОДНОГО владельца о родне друг друга. Люди вымышленные; только тесты.
// У каждой книги свои записи людей (id разные) — общего между книгами нет ничего, кроме имён, как в жизни.
import type { TreeEdge, TreePerson, TreeSource } from "../build";

export type BookKey = "grandmother" | "grandfather" | "mother-side" | "father-side" | "stranger";
type G = "f" | "m";
type P = [key: string, name: string, g: G | null, born: number | null, died?: number | null];
type E = [string, "parent" | "spouse" | "sibling", string];

interface Book {
  narrator: string;
  people: P[];
  edges: E[];
}

const BOOKS: Record<BookKey, Book> = {
  // случай 1: бабушка и дедушка — рассказчики двух книг, взаимно названы супругами
  grandmother: {
    narrator: "me",
    people: [
      ["me", "Вера Ильинична Лоскутова", "f", 1941],
      ["husband", "Лоскутов Фёдор Кузьмич", "m", 1938],
      ["mother", "Аграфена Петрова", "f", 1915, 1990],
      ["son", "Лоскутов Игорь Фёдорович", "m", 1963],
      ["daughter", "Римма", "f", null],
      ["grandson", "Лоскутов Глеб", "m", 1990],
      ["granddaughter", "Лоскутова Злата", "f", 1994],
    ],
    edges: [
      ["me", "spouse", "husband"],
      ["mother", "parent", "me"],
      ["me", "parent", "son"],
      ["husband", "parent", "son"],
      ["me", "parent", "daughter"],
      ["husband", "parent", "daughter"],
      ["son", "parent", "grandson"],
      ["son", "parent", "granddaughter"],
    ],
  },
  grandfather: {
    narrator: "me",
    people: [
      ["me", "Фёдор Лоскутов", "m", 1938],
      ["wife", "Лоскутова Вера", "f", 1941],
      ["father", "Кузьма Лоскутов", "m", 1910, 1943],
      ["brother", "Лоскутов Аким", "m", 1935],
      ["nephew", "Лоскутов Савва", "m", 1960],
      ["son", "Игорь Лоскутов", "m", 1963],
      ["daughter", "Римма Сафонова", "f", 1966],
      ["grandson", "Глеб Лоскутов", "m", 1990],
      ["granddaughter", "Злата Лоскутова", "f", 1994],
    ],
    edges: [
      ["me", "spouse", "wife"],
      ["father", "parent", "me"],
      ["father", "parent", "brother"],
      ["brother", "parent", "nephew"],
      ["me", "parent", "son"],
      ["wife", "parent", "son"],
      ["me", "parent", "daughter"],
      ["wife", "parent", "daughter"],
      ["son", "parent", "grandson"],
      ["son", "parent", "granddaughter"],
    ],
  },
  // случай 2: мамины и папины родители — линии сходятся на родителях внуков
  "mother-side": {
    narrator: "me",
    people: [
      ["me", "Зоя Мельник", "f", 1944],
      ["brother", "Мельник Тарас", "m", 1949],
      ["daughter", "Орлова Ксения", "f", 1970],
      ["son-in-law", "Орлов Денис", "m", 1968],
      ["grandson", "Орлов Марк", "m", 1998],
    ],
    edges: [
      ["me", "sibling", "brother"],
      ["me", "parent", "daughter"],
      ["daughter", "spouse", "son-in-law"],
      ["daughter", "parent", "grandson"],
      ["son-in-law", "parent", "grandson"],
    ],
  },
  "father-side": {
    narrator: "me",
    people: [
      ["me", "Орлов Пётр Назарович", "m", 1940],
      ["wife", "Орлова Тамара", "f", 1943],
      ["sister", "Белова Нонна", "f", 1937],
      ["niece", "Белова Юлия", "f", 1965],
      ["son", "Орлов Денис Петрович", "m", 1968],
      ["daughter", "Орлова Лидия", "f", 1973],
      ["daughter-in-law", "Ксения Орлова", "f", 1970],
      ["grandson", "Марк Орлов", "m", 1998],
      ["grandson2", "Гусев Ян", "m", 2001],
    ],
    edges: [
      ["me", "spouse", "wife"],
      ["me", "sibling", "sister"],
      ["sister", "parent", "niece"],
      ["me", "parent", "son"],
      ["wife", "parent", "son"],
      ["me", "parent", "daughter"],
      ["wife", "parent", "daughter"],
      ["son", "spouse", "daughter-in-law"],
      ["son", "parent", "grandson"],
      ["daughter-in-law", "parent", "grandson"],
      ["daughter", "parent", "grandson2"],
    ],
  },
  // чужая книга: те же имена у других людей (годы другие) — связывать нельзя
  stranger: {
    narrator: "me",
    people: [
      ["me", "Вера Степная", "f", 1970],
      ["husband", "Фёдор Степной", "m", 1968],
      ["son", "Глеб", "m", 1995],
    ],
    edges: [
      ["me", "spouse", "husband"],
      ["me", "parent", "son"],
      ["husband", "parent", "son"],
    ],
  },
};

const KEYS = Object.keys(BOOKS) as BookKey[];
const uuid = (n: number) => `00000000-0000-4000-8000-${n.toString(16).padStart(12, "0")}`;
const base = (book: BookKey) => 0xc3a000 + KEYS.indexOf(book) * 0x100;

export const bookId = (book: BookKey) => uuid(base(book));
export const bookStoryteller = (book: BookKey) => uuid(base(book) + 1);
/** id человека книги по ключу: personOf("grandmother", "husband") */
export const personOf = (book: BookKey, key: string) => {
  const i = BOOKS[book].people.findIndex((p) => p[0] === key);
  if (i < 0) throw new Error(`${book}: нет человека ${key}`);
  return uuid(base(book) + 0x10 + i);
};

export function ownBook(book: BookKey): TreeSource {
  const { narrator, people, edges } = BOOKS[book];
  const familyId = bookId(book);
  const me = people.find((p) => p[0] === narrator)!;
  const entities: TreePerson[] = people.map(([key, name, gender, born, died]) => ({
    id: personOf(book, key),
    family_id: familyId,
    kind: "person",
    name_ru: name,
    name_ko: null,
    description: null,
    story_ids: [],
    source: "family",
    birth_year: born,
    death_year: died ?? null,
    gender,
    same_as: null,
  }));
  const relations: TreeEdge[] = edges.map(([a, kind, b]) => ({ from_entity_id: personOf(book, a), to_entity_id: personOf(book, b), kind, source: "family" }));
  return {
    familyId,
    assembler: true,
    storytellers: [{ id: bookStoryteller(book), name: me[1], name_ko: null, birth_year: me[3], death_year: null, photo_url: null, created_at: "2026-12-01T00:00:00Z", gender: me[2], entity_id: personOf(book, narrator) }],
    entities,
    chapters: [],
    relations,
  };
}

/** Та же семья другой книгой: свои id у каждой записи (готовые вымышленные семьи делят id людей между вариантами). */
export function withOwnIds(src: TreeSource, seed: number): TreeSource {
  const own = (id: string) => `${seed.toString(16).padStart(8, "0")}${id.slice(8)}`;
  const opt = (id: string | null | undefined) => (id ? own(id) : null);
  return {
    ...src,
    familyId: own(src.familyId),
    storytellers: src.storytellers.map((s) => ({ ...s, id: own(s.id), entity_id: opt(s.entity_id) })),
    entities: src.entities.map((e) => ({ ...e, id: own(e.id), family_id: own(src.familyId), same_as: opt(e.same_as) })),
    chapters: src.chapters.map((c) => ({ ...c, storyteller_id: own(c.storyteller_id) })),
    relations: src.relations.map((r) => ({ ...r, from_entity_id: own(r.from_entity_id), to_entity_id: own(r.to_entity_id) })),
  };
}
