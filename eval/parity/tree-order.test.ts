// [Р1г] Постоянный порядок в ряду (#1689) и внуки в сказке (#1692), флаг tree_order ВКЛЮЧЁН: год рождения → порядок упоминания в
// главах → имя (решение Данила 22.12). Порядок не зависит от id и порядка строк в базе. Выключенный флаг стерегут tree-now,
// tale-now и tree-kin: их снимки от этой правки не изменились.
//
// Снимок — eval/parity/tree-order.snapshot.json. Обновлять осознанно:
//   TREE_ORDER_UPDATE=1 npx vitest run eval/parity/tree-order.test.ts
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { grandchildrenFromTree } from "@/lib/tale/base";
import { loadTree } from "@/lib/tree";
import { treeForBook } from "@/lib/tree/book";
import type { TreeEdge, TreePerson, TreeSource } from "@/lib/tree/build";
import { KIN_LANGS, kinFamily } from "@/lib/tree/fixtures/kin-phrases";
import { MANY_STORYTELLER_ID, manyPeople } from "@/lib/tree/fixtures/many-people";
import { countIds, FAMILIES, MemRepo, named, pretty, SCREEN, shoot, type Shot } from "./tree-shot";

const FILE = path.join(process.cwd(), "eval/parity/tree-order.snapshot.json");
const UPDATE = process.env.TREE_ORDER_UPDATE === "1";
beforeEach(() => void vi.stubEnv("FLAGS_ON", "none")); // флаг включает сама семья (labs), а не окружение
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

const as = (src: TreeSource, ...labs: string[]): TreeSource => ({ ...src, family: { labs, source: "family" } });
const plain = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

/** Своё: семьи Р1а с tree_order и семьи Р1в с обоими флагами */
const SHOTS: Record<string, () => TreeSource> = {
  ...Object.fromEntries(Object.entries(FAMILIES).map(([name, make]) => [name, () => as(make(), "tree_order")])),
  ...Object.fromEntries(KIN_LANGS.map((lang) => [`родство ${lang}, оба флага`, () => as(kinFamily(lang), "tree_order", "kin_phrases")])),
};

/** Одинаковая при каждом прогоне «случайность» */
function dice(seed: number) {
  let s = seed;
  const next = () => (s = (s * 48271) % 2147483647) / 2147483647;
  return {
    mix: <T>(list: readonly T[]): T[] => list.map((v) => [next(), v] as const).sort((a, b) => a[0] - b[0]).map(([, v]) => v),
    uuid: () => "xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx".replace(/x/g, () => Math.floor(next() * 16).toString(16)),
  };
}
/** Та же семья с другими id людей и другим порядком строк словаря и связей */
function reshuffled(src: TreeSource, seed: number): TreeSource {
  const { mix, uuid } = dice(seed);
  let text = JSON.stringify(src);
  for (const e of src.entities) text = text.replaceAll(e.id, uuid());
  const out = JSON.parse(text) as TreeSource;
  return { ...out, entities: mix(out.entities), relations: mix(out.relations) };
}
async function everything(src: TreeSource) {
  const repo = new MemRepo(structuredClone(src));
  const shot = await shoot(repo);
  const tales: Record<string, string[]> = {};
  for (const st of src.storytellers) tales[st.name] = grandchildrenFromTree((await loadTree(src.familyId, { viewer: st.id, repo })).model).map((g) => g.name);
  return plain({ shot, tales });
}

describe("постоянный порядок: экран и PDF", () => {
  it.runIf(UPDATE)("обновить снимок", async () => {
    const all: Record<string, Shot> = {};
    for (const [name, make] of Object.entries(SHOTS)) {
      countIds();
      all[name] = await shoot(new MemRepo(make()));
    }
    writeFileSync(FILE, `${pretty(all)}\n`);
  }, 60_000);

  it.each(Object.entries(SHOTS))("%s: как в снимке; другие id и порядок строк ничего не меняют", async (name, make) => {
    if (!existsSync(FILE)) throw new Error("нет снимка: TREE_ORDER_UPDATE=1 npx vitest run eval/parity/tree-order.test.ts");
    countIds();
    const repo = new MemRepo(make());
    const first = plain(await shoot(repo));
    expect(first).toEqual((JSON.parse(readFileSync(FILE, "utf8")) as Record<string, Shot>)[name]);
    const want = await everything(repo.src);
    for (const seed of [11, 222, 3333, 44444]) expect(await everything(reshuffled(repo.src, seed)), `перестановка ${seed}`).toEqual(want);
  }, 60_000);

  // флаг переставляет людей, но не меняет, кто на древе, кем он приходится и с кем связан — в том числе правки семьи
  it.each(Object.entries(SHOTS))("%s: состав, подписи и связи те же, что без tree_order", async (_name, make) => {
    const look = async (src: TreeSource) => {
      countIds();
      const repo = new MemRepo(src);
      const out: unknown[] = [];
      for (const st of src.storytellers) {
        const { model, source } = await loadTree(src.familyId, { write: true, viewer: st.id, repo, layout: SCREEN });
        const m = named(model, source);
        const people = [...m.nodes, ...m.hidden, ...m.others].map((n) => JSON.stringify({ ...n, x: 0, y: 0, order: undefined }));
        const links = m.edges.map((e) => JSON.stringify(e.kind === "parent" ? e : { ...e, from_entity_id: [e.from_entity_id, e.to_entity_id].sort()[0], to_entity_id: [e.from_entity_id, e.to_entity_id].sort()[1] }));
        out.push({ people: people.sort(), links: links.sort(), chips: m.chips.map((c) => `${c.owner} ${c.count}`).sort(), rows: m.rows.map((r) => [r.gen, r.ids.length]) });
      }
      return { out, stored: repo.src.relations };
    };
    const on = make();
    const off = { ...make(), family: { labs: on.family!.labs!.filter((x) => x !== "tree_order"), source: "family" as const } };
    expect(await look(on)).toEqual(await look(off));
  }, 30_000);
});

// ---------------- само правило ----------------

const FAMILY = "00000000-0000-4000-8000-0000000000f1";
const uid = (n: number) => `00000000-0000-4000-8000-${n.toString(16).padStart(12, "0")}`;
type P = { name: string; year?: number; gender?: "f" | "m"; same?: string };
/** Рассказчица «Ася» и её семья; mentions — в каком порядке людей назвали в главах */
function family(people: P[], links: [string, string, TreeEdge["kind"]][], mentions: string[][] = [], labs = ["tree_order"]): TreeSource {
  const all: P[] = [{ name: "Ася", year: 1950, gender: "f" }, ...people];
  const id = (name: string) => uid(1 + all.findIndex((p) => p.name === name));
  const st = uid(900);
  return {
    familyId: FAMILY,
    family: { labs, source: "family" },
    assembler: true,
    storytellers: [{ id: st, name: "Ася", birth_year: 1950, death_year: null, birth_place: null, name_ko: null, photo_url: null, entity_id: id("Ася"), gender: "f", created_at: "2026-01-01T00:00:00Z" }] as unknown as TreeSource["storytellers"],
    chapters: mentions.map((names, i) => ({ id: uid(800 + i), storyteller_id: st, facts: names.map((value) => ({ type: "person" as const, value })), question_id: null, text_ru: null })),
    entities: all.map((p): TreePerson => ({
      id: id(p.name), family_id: FAMILY, kind: "person", name_ru: p.name, name_ko: null, description: null, story_ids: [], source: "family",
      birth_year: p.year ?? null, death_year: null, gender: p.gender ?? null, same_as: p.same ? id(p.same) : null,
    }) as TreePerson),
    relations: links.map(([from, to, kind]) => ({ from_entity_id: id(from), to_entity_id: id(to), kind, source: "family" })),
  };
}
async function open(src: TreeSource) {
  const { model, source } = await loadTree(FAMILY, { repo: new MemRepo(src), layout: SCREEN });
  const m = named(model, source);
  const row = (rel: number) => m.rows.find((r) => r.rel === rel)?.ids ?? [];
  return { row, pdf: named(treeForBook(model, ["ru"], { source }), source)!, tale: grandchildrenFromTree(model).map((g) => g.name) };
}

describe("постоянный порядок: год → упоминание → имя", () => {
  const kids: P[] = [{ name: "Яна" }, { name: "Вера" }, { name: "Борис" }, { name: "Глеб", year: 1980 }, { name: "Дина", year: 1975 }];
  const links = kids.map((k): [string, string, "parent"] => ["Ася", k.name, "parent"]);
  const want = ["Дина", "Глеб", "Яна", "Борис", "Вера"]; // годы; потом названные в главах; потом по имени

  it("дети: экран и PDF", async () => {
    const src = family(kids, links, [["Ася", "Яна"], []]);
    const { row, pdf } = await open(src);
    expect(row(1)).toEqual(want);
    expect(pdf.core.children!.list.map((c) => c.unit[0]!.name)).toEqual(want);
    for (const seed of [5, 66, 777]) expect((await open(reshuffled(src, seed))).row(1)).toEqual(want);
  });

  it("упоминание считается по порядку глав, в любом падеже и под прежним именем", async () => {
    const people: P[] = [{ name: "Анна" }, { name: "Тимур" }, { name: "Рома" }, { name: "Роман Старший", same: "Рома" }];
    const src = family(people, [["Ася", "Анна", "parent"], ["Ася", "Тимур", "parent"], ["Ася", "Рома", "parent"]], [["Роман Старший"], ["Тимур", "Анну"]]);
    expect((await open(src)).row(1)).toEqual(["Рома", "Тимур", "Анна"]);
  });

  it("сестра с мужем стоит по своему году, а не по году мужа", async () => {
    const people: P[] = [{ name: "Мать", gender: "f", year: 1920 }, { name: "Зоя", gender: "f", year: 1945 }, { name: "Лев", gender: "m", year: 1930 }, { name: "Ким", gender: "m", year: 1940 }];
    const src = family(people, [["Мать", "Ася", "parent"], ["Мать", "Зоя", "parent"], ["Мать", "Ким", "parent"], ["Зоя", "Лев", "spouse"]]);
    expect((await open(src)).row(0)).toEqual(["Ким", "Лев", "Зоя", "Ася"]);
  });

  it("родители супруга не сдвигают старшего ребёнка, и один известный родитель из пары — тоже", async () => {
    const people: P[] = [
      { name: "Пётр", gender: "m", year: 1948 }, { name: "Старшая", gender: "f", year: 1970 }, { name: "Средний", gender: "m", year: 1973 }, { name: "Младшая", gender: "f", year: 1979 },
      { name: "Зять", gender: "m", year: 1969 }, { name: "Сват", gender: "m", year: 1940 },
    ];
    const src = family(people, [
      ["Ася", "Пётр", "spouse"], ["Ася", "Старшая", "parent"], ["Пётр", "Старшая", "parent"], ["Ася", "Средний", "parent"], ["Пётр", "Средний", "parent"], ["Пётр", "Младшая", "parent"],
      ["Старшая", "Зять", "spouse"], ["Сват", "Зять", "parent"],
    ]);
    expect((await open(src)).row(1)).toEqual(["Зять", "Старшая", "Средний", "Младшая"]);
  });

  it("внуки в сказке: порядок и выбор из тёзок не зависят от строк базы; флаг выключен — как раньше", async () => {
    const people: P[] = [{ name: "Сын" }, { name: "Яков" }, { name: "Алина Ким" }, { name: "Алина Пак", year: 2001 }, { name: "Богдан" }];
    const rel: [string, string, "parent"][] = [["Ася", "Сын", "parent"], ["Сын", "Яков", "parent"], ["Сын", "Алина Ким", "parent"], ["Сын", "Алина Пак", "parent"], ["Сын", "Богдан", "parent"]];
    const src = family(people, rel, [["Яков"]]);
    for (const seed of [0, 5, 66, 777]) expect((await open(seed ? reshuffled(src, seed) : src)).tale).toEqual(["Алина", "Яков", "Богдан"]);
    const off = family(people, [...rel].reverse(), [["Яков"]], []);
    expect((await open(off)).tale).toEqual(["Алина", "Богдан", "Яков"]);
  });

  it("внуки от разных детей: порядок общий, а не по родителям; из тёзок сказка зовёт первого по порядку", async () => {
    const people: P[] = [{ name: "Старший", year: 1970 }, { name: "Младший", year: 1975 }, { name: "Яков" }, { name: "Алина Ким" }, { name: "Борис" }, { name: "Алина Пак", year: 2001 }];
    const src = family(people, [
      ["Ася", "Старший", "parent"], ["Ася", "Младший", "parent"], ["Старший", "Яков", "parent"], ["Старший", "Алина Ким", "parent"], ["Младший", "Борис", "parent"], ["Младший", "Алина Пак", "parent"],
    ], [["Борис"]]);
    const { model } = await loadTree(FAMILY, { repo: new MemRepo(src) });
    expect(grandchildrenFromTree(model).map((g) => [g.name, g.birthYear])).toEqual([["Алина", 2001], ["Борис", null], ["Яков", null]]);
  });

  it("PDF: дети обоих супругов — одним порядком", async () => {
    const people: P[] = [{ name: "Пётр", gender: "m" }, { name: "Яна" }, { name: "Анна" }];
    const src = family(people, [["Ася", "Пётр", "spouse"], ["Ася", "Яна", "parent"], ["Пётр", "Анна", "parent"]]);
    expect((await open(src)).pdf.core.children!.list.map((c) => c.unit[0]!.name)).toEqual(["Анна", "Яна"]);
  });
});

it("600 человек: раскладка с флагом не медленнее 800 мс", async () => {
  const src = as(manyPeople(600), "tree_order");
  const repo = new MemRepo(src);
  await loadTree(src.familyId, { repo, viewer: MANY_STORYTELLER_ID, layout: SCREEN });
  const at = performance.now();
  await loadTree(src.familyId, { repo, viewer: MANY_STORYTELLER_ID, layout: SCREEN });
  expect(performance.now() - at).toBeLessThan(process.env.CI ? 1600 : 800);
}, 30_000);
