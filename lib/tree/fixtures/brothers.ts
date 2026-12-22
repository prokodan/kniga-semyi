// Р1а (docs/v3/ROD.md §7, случай 16): дедушка и его брат, а родителей в древе нет ни у одного — между ними только связь
// «брат» (sibling). Две книги и та же родня одной семьёй. Люди вымышленные; только тесты: в staging и прод не попадают.
//
// Книга дедушки: жена, дети, внуки; брат только назван. Книга брата: жена со своей роднёй, дети, внуки; дедушка назван братом.
// Р2а и Р3а берут эти же семьи для сборки слоёв и правила §3.6 — людей и связи здесь не менять, только добавлять.
import type { TreeChapter, TreeEdge, TreePerson, TreeSource } from "../build";

/** grandfather — книга дедушки, brother — книга его брата, together — оба рассказчика в одной семье */
export type BrothersBook = "grandfather" | "brother" | "together";
/** story — древо собрано автоматикой из глав; family — всех расставила семья руками */
export type BrothersMade = "story" | "family";

type Side = "grandfather" | "brother";
type G = "f" | "m";
type P = [key: string, name: string, g: G, born: number];
type E = [string, "parent" | "spouse" | "sibling", string];

const FAMILY: Record<BrothersBook, number> = { grandfather: 0xa161, brother: 0xa162, together: 0xa163 };
const uuid = (n: number) => `00000000-0000-4000-8000-${n.toString(16).padStart(12, "0")}`;

export const brothersFamilyId = (book: BrothersBook) => uuid(FAMILY[book]);
export const BROTHERS_STORYTELLER_ID: Record<Side, string> = { grandfather: uuid(0xa164), brother: uuid(0xa165) };

const PEOPLE: P[] = [
  ["grandfather", "Тян Герасим", "m", 1938],
  ["gf-wife", "Тян Клавдия", "f", 1941],
  ["gf-son", "Тян Виталий", "m", 1962],
  ["gf-son-wife", "Тян Жанна", "f", 1964],
  ["gf-daughter", "Ни Лариса", "f", 1966],
  ["gf-gs1", "Тян Артём", "m", 1988],
  ["gf-gd1", "Тян Полина", "f", 1992],
  ["gf-gs2", "Ни Кирилл", "m", 1994],
  ["brother", "Тян Платон", "m", 1942],
  ["br-wife", "Огай Нелли", "f", 1945],
  ["br-wife-father", "Огай Матвей", "m", 1915],
  ["br-wife-mother", "Огай Софья", "f", 1919],
  ["br-wife-brother", "Огай Эдуард", "m", 1949],
  ["br-wife-niece", "Огай Инна", "f", 1975],
  ["br-son", "Тян Станислав", "m", 1968],
  ["br-son-wife", "Тян Алия", "f", 1970],
  ["br-daughter", "Цой Маргарита", "f", 1971],
  ["br-gs1", "Тян Данияр", "m", 1995],
  ["br-gd1", "Тян Камила", "f", 1999],
  ["br-gs2", "Цой Родион", "m", 1998],
];

const EDGES: Record<Side, E[]> = {
  grandfather: [
    ["grandfather", "sibling", "brother"],
    ["grandfather", "spouse", "gf-wife"],
    ["grandfather", "parent", "gf-son"],
    ["gf-wife", "parent", "gf-son"],
    ["grandfather", "parent", "gf-daughter"],
    ["gf-wife", "parent", "gf-daughter"],
    ["gf-son", "spouse", "gf-son-wife"],
    ["gf-son", "parent", "gf-gs1"],
    ["gf-son-wife", "parent", "gf-gs1"],
    ["gf-son", "parent", "gf-gd1"],
    ["gf-son-wife", "parent", "gf-gd1"],
    ["gf-daughter", "parent", "gf-gs2"],
  ],
  brother: [
    ["brother", "sibling", "grandfather"],
    ["brother", "spouse", "br-wife"],
    ["br-wife-father", "spouse", "br-wife-mother"],
    ["br-wife-father", "parent", "br-wife"],
    ["br-wife-mother", "parent", "br-wife"],
    ["br-wife-father", "parent", "br-wife-brother"],
    ["br-wife-mother", "parent", "br-wife-brother"],
    ["br-wife-brother", "parent", "br-wife-niece"],
    ["brother", "parent", "br-son"],
    ["br-wife", "parent", "br-son"],
    ["brother", "parent", "br-daughter"],
    ["br-wife", "parent", "br-daughter"],
    ["br-son", "spouse", "br-son-wife"],
    ["br-son", "parent", "br-gs1"],
    ["br-son-wife", "parent", "br-gs1"],
    ["br-son", "parent", "br-gd1"],
    ["br-son-wife", "parent", "br-gd1"],
    ["br-daughter", "parent", "br-gs2"],
  ],
};

type Chapter = Omit<TreeChapter, "storyteller_id">;
const person = (value: string, relation?: string) => ({ type: "person" as const, value, ...(relation ? { relation } : {}) });

/** Главы, как после конвейера: родство — словами рассказчика; о родителях никто не говорит */
const CHAPTERS: Record<Side, Chapter[]> = {
  grandfather: [
    { id: "gf-childhood", question_id: "childhood-04", text_ru: "Рос я с братом Платоном, вдвоём пасли коз и делили одну шубу.", facts: [person("Тян Платон", "брат")] },
    { id: "gf-love", question_id: "love-01", text_ru: "Клавдия работала на почте, я приходил без писем.", facts: [person("Тян Клавдия", "жена")] },
    { id: "gf-kids", question_id: "love-04", text_ru: "Виталий строит дома, Лариса учит детей музыке.", facts: [person("Тян Виталий", "сын"), person("Ни Лариса", "дочь")] },
    { id: "gf-son", question_id: "legacy-03", text_ru: "Виталий привозит Артёма и Полину на всё лето.", facts: [person("Тян Виталий", "сын"), person("Тян Артём", "внук"), person("Тян Полина", "внучка")] },
    { id: "gf-daughter", question_id: "legacy-05", text_ru: "Лариса с Кириллом живут рядом.", facts: [person("Ни Лариса", "дочь"), person("Ни Кирилл", "внук")] },
  ],
  brother: [
    { id: "br-childhood", question_id: "childhood-04", text_ru: "Старший брат Герасим научил меня читать.", facts: [person("Тян Герасим", "брат")] },
    { id: "br-love", question_id: "love-01", text_ru: "С Нелли познакомились на стройке. Тесть Матвей был печник, тёща Софья пела.", facts: [person("Огай Нелли", "жена"), person("Огай Матвей", "тесть"), person("Огай Софья", "тёща")] },
    { id: "br-wife-kin", question_id: "love-02", text_ru: "Шурин Эдуард приезжал на майские.", facts: [person("Огай Эдуард", "шурин")] },
    { id: "br-kids", question_id: "love-04", text_ru: "Станислав — моряк, Маргарита — врач.", facts: [person("Тян Станислав", "сын"), person("Цой Маргарита", "дочь")] },
    { id: "br-son", question_id: "legacy-03", text_ru: "У Станислава двое: Данияр и Камила.", facts: [person("Тян Станислав", "сын"), person("Тян Данияр", "внук"), person("Тян Камила", "внучка")] },
    { id: "br-daughter", question_id: "legacy-05", text_ru: "Маргарита привела Родиона в мою мастерскую.", facts: [person("Цой Маргарита", "дочь"), person("Цой Родион", "внук")] },
  ],
};

export function brothersFamily(book: BrothersBook, made: BrothersMade): TreeSource {
  const familyId = brothersFamilyId(book);
  const sides: Side[] = book === "together" ? ["grandfather", "brother"] : [book];
  const id = (k: string) => uuid(0xa1600 + PEOPLE.findIndex((p) => p[0] === k));
  const born = (k: string) => PEOPLE.find((p) => p[0] === k)!;
  const storytellers = sides.map((s, i) => ({
    id: BROTHERS_STORYTELLER_ID[s],
    name: born(s)[1],
    name_ko: null,
    birth_year: born(s)[3],
    death_year: null,
    photo_url: null,
    created_at: `2026-12-0${i + 1}T00:00:00Z`,
    gender: "m" as const,
    entity_id: made === "family" ? id(s) : null,
  }));
  if (made === "story") {
    const chapters = sides.flatMap((s) => CHAPTERS[s].map((c) => ({ ...c, storyteller_id: BROTHERS_STORYTELLER_ID[s] })));
    return { familyId, assembler: true, storytellers, entities: [], chapters, relations: [] };
  }
  // одна связь «брат» на семью: у обеих книг вместе она не двоится
  const edges = sides.flatMap((s, i) => EDGES[s].filter(([, kind]) => kind !== "sibling" || i === 0));
  const keys = new Set(edges.flatMap(([a, , b]) => [a, b]));
  const entities: TreePerson[] = PEOPLE.filter(([k]) => keys.has(k)).map(([k, name, g, b]) => ({
    id: id(k),
    family_id: familyId,
    kind: "person",
    name_ru: name,
    name_ko: null,
    description: null,
    story_ids: [],
    source: "family",
    birth_year: b,
    death_year: null,
    gender: g,
    same_as: null,
  }));
  const relations: TreeEdge[] = edges.map(([a, kind, b]) => ({ from_entity_id: id(a), to_entity_id: id(b), kind, source: "family" }));
  return { familyId, assembler: true, storytellers, entities, chapters: [], relations };
}
