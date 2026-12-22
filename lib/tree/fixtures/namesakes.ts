// И4 (docs/v3/ROD.md §3.5): книги одного владельца, где рассказчик одной назван в другой БЕЗ года рождения, а рядом — его тёзки.
// По ним считаем вопросы «Это один человек?»: сколько верных и сколько ложных, до правила И4 и после. Люди вымышленные; только тесты.
import type { TreeEdge, TreePerson, TreeSource } from "../build";

type G = "f" | "m";
/** who — кто это на самом деле: одинаковое who в двух книгах — один человек */
type P = [who: string, name: string, g: G, born?: number];
type E = [from: string, kind: "parent" | "spouse" | "sibling", to: string];
interface Book {
  /** Первый — рассказчик: его год пишут на /start */
  people: P[];
  edges: E[];
}

const BOOKS: Record<string, Book> = {
  // дедушка: брат, сестра и внук, названный в его честь
  zahar: {
    people: [["zahar", "Рогов Захар", "m", 1936], ["stepan", "Рогов Степан", "m"], ["anna-sister", "Рогова Анна", "f"], ["ilya", "Рогов Илья", "m", 1961], ["zahar-grandson", "Рогов Захар", "m"], ["vera", "Вера", "f"]],
    edges: [["zahar", "sibling", "stepan"], ["zahar", "sibling", "anna-sister"], ["zahar", "parent", "ilya"], ["ilya", "parent", "zahar-grandson"], ["ilya", "spouse", "vera"]],
  },
  // его брат: дедушка назван братом; сын брата — тоже Захар
  stepan: {
    people: [["stepan", "Степан Рогов", "m", 1940], ["zahar", "Захар Рогов", "m"], ["zahar-nephew", "Рогов Захар", "m"], ["maria", "Мария Сергеевна", "f"], ["cher-su", "Чер Су", "m"]],
    edges: [["stepan", "sibling", "zahar"], ["stepan", "parent", "zahar-nephew"], ["stepan", "spouse", "maria"], ["maria", "sibling", "cher-su"]],
  },
  // бабушка с другой стороны: полная тёзка сестры дедушки
  anna: {
    people: [["anna", "Рогова Анна", "f", 1945], ["nina", "Пак Нина", "f"], ["nurlan", "Нурлан Серик", "m"]],
    edges: [["anna", "sibling", "nina"], ["anna", "parent", "nurlan"]],
  },
  // её сестра, замужем: фамилия другая — вопроса нет и быть не может
  nina: { people: [["nina", "Цой Нина", "f", 1948], ["anna", "Рогова Анна", "f"]], edges: [["nina", "sibling", "anna"]] },
  // казахское имя из двух слов: фамилию по виду не отличить
  nurlan: { people: [["nurlan", "Серик Нурлан", "m", 1970], ["anna", "Анна Рогова", "f"]], edges: [["anna", "parent", "nurlan"]] },
  // на /start вписали только имя, имя с отчеством, корейское имя без фамилии
  vera: { people: [["vera-other", "Вера", "f", 1950]], edges: [] },
  maria: { people: [["maria-other", "Мария Сергеевна", "f", 1938]], edges: [] },
  "cher-su": { people: [["cher-su-other", "Чер Су", "m", 1931]], edges: [] },
};

const KEYS = Object.keys(BOOKS);
const uuid = (n: number) => `00000000-0000-4000-8000-${n.toString(16).padStart(12, "0")}`;
const base = (book: string) => 0xc4a000 + KEYS.indexOf(book) * 0x100;
const people = new Map(KEYS.flatMap((b) => BOOKS[b]!.people.map(([who], i) => [uuid(base(b) + 0x10 + i), who] as const)));

/** Кто это на самом деле */
export const whoIs = (personId: string): string => people.get(personId)!;

export function namesakeBooks(): TreeSource[] {
  return KEYS.map((key) => {
    const { people: list, edges } = BOOKS[key]!;
    const id = (who: string) => uuid(base(key) + 0x10 + list.findIndex((p) => p[0] === who));
    const familyId = uuid(base(key));
    const [who, name, gender, born] = list[0]!;
    const entities: TreePerson[] = list.map(([w, n, g, year]) => ({
      id: id(w),
      family_id: familyId,
      kind: "person",
      name_ru: n,
      name_ko: null,
      description: null,
      story_ids: [],
      source: "family",
      birth_year: year ?? null,
      death_year: null,
      gender: g,
      same_as: null,
    }));
    const relations: TreeEdge[] = edges.map(([a, kind, b]) => ({ from_entity_id: id(a), to_entity_id: id(b), kind, source: "family" }));
    return {
      familyId,
      assembler: true,
      storytellers: [{ id: uuid(base(key) + 1), name, name_ko: null, birth_year: born ?? null, death_year: null, photo_url: null, created_at: "2026-12-01T00:00:00Z", gender, entity_id: id(who) }],
      entities,
      chapters: [],
      relations,
    };
  });
}
