// [Р1в] Составное родство (#1688), флаг kin_phrases ВКЛЮЧЁН: «дочь брата» — племянница, «внук брата» — внучатый племянник, «брат
// жены» — родня супруга. Выключенный флаг стережёт eval/parity/tree-now.test.ts — тот снимок от этой правки не изменился.
//
// Снимок — eval/parity/tree-kin.snapshot.json: по одной вымышленной семье на язык рассказа. Обновлять осознанно:
//   TREE_KIN_UPDATE=1 npx vitest run eval/parity/tree-kin.test.ts
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { grandchildrenFromTree } from "@/lib/tale/base";
import { loadTree, treeEditor } from "@/lib/tree";
import { treeForBook } from "@/lib/tree/book";
import type { TreeEdge, TreeSource } from "@/lib/tree/build";
import { KIN_LANGS, kinFamily, type KinLang } from "@/lib/tree/fixtures/kin-phrases";
import { MANY_STORYTELLER_ID, manyPeople } from "@/lib/tree/fixtures/many-people";
import { countIds, FAMILIES, MemRepo, pretty, SCREEN, shoot, type Shot } from "./tree-shot";

const FILE = path.join(process.cwd(), "eval/parity/tree-kin.snapshot.json");
const NOW = path.join(process.cwd(), "eval/parity/tree-now.snapshot.json");
const UPDATE = process.env.TREE_KIN_UPDATE === "1";
beforeEach(() => void vi.stubEnv("FLAGS_ON", "none")); // флаг включает сама семья (labs), а не окружение
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

/** Семья, как её отдаёт база: флаг — в labs */
const as = (src: TreeSource, on: boolean): TreeSource => ({ ...src, family: { labs: on ? ["kin_phrases"] : [], source: "family" } });
/** Прежние семьи, у которых с флагом древо полнее: «шурин» прежний разбор не знал — брат жены стоял в «Ещё в рассказах» */
const FULLER = ["братья, книга брата: из глав", "братья, оба в одной семье: из глав"];
const SHOTS: Record<string, () => TreeSource> = {
  ...Object.fromEntries(KIN_LANGS.map((lang) => [lang, () => kinFamily(lang)])),
  ...Object.fromEntries(FULLER.map((name) => [name, FAMILIES[name]!])),
};
const saved = (file: string): Record<string, Shot> => {
  if (!existsSync(file)) throw new Error("нет снимка: TREE_KIN_UPDATE=1 npx vitest run eval/parity/tree-kin.test.ts");
  return JSON.parse(readFileSync(file, "utf8")) as Record<string, Shot>;
};

describe("составное родство: экран и PDF", () => {
  it.runIf(UPDATE)("обновить снимок", async () => {
    const all: Record<string, Shot> = {};
    for (const [name, make] of Object.entries(SHOTS)) {
      countIds();
      all[name] = await shoot(new MemRepo(as(make(), true)));
    }
    writeFileSync(FILE, `${pretty(all)}\n`);
  }, 60_000);

  it.each(Object.entries(SHOTS))("%s: как в снимке; повторное открытие ничего не меняет и не дописывает", async (name, make) => {
    countIds();
    const repo = new MemRepo(as(make(), true));
    const first = JSON.parse(JSON.stringify(await shoot(repo))) as Shot;
    expect(first).toEqual(saved(FILE)[name]);
    const { entities, relations } = structuredClone(repo.src);
    expect(JSON.parse(JSON.stringify(await shoot(repo)))).toEqual(first);
    expect(repo.src.entities).toEqual(entities);
    expect(repo.src.relations).toEqual(relations);
  });

  // родство одним словом флаг не трогает: у прежних семей древо то же до последней линии
  it.each(Object.entries(FAMILIES).filter(([name]) => !FULLER.includes(name)))("%s: с флагом древо такое же, как без него", async (name, make) => {
    countIds();
    expect(JSON.parse(JSON.stringify(await shoot(new MemRepo(as(make(), true)))))).toEqual(saved(NOW)[name]);
  }, 30_000);
});

async function open(repo: MemRepo) {
  const { model, source } = await loadTree(repo.src.familyId, { write: true, repo, layout: SCREEN });
  const label = (n: string) => model.nodes.find((x) => x.name === n)?.label?.ru ?? null;
  const asked = Object.fromEntries(model.others.map((x) => [x.name, x.label?.ru ?? null]));
  return { model, source, label, asked, tale: grandchildrenFromTree(model).map((g) => g.name).sort() };
}

type Row = { on: Record<string, string>; asks: string[]; tale: string[] };
/** Кем человек стоит на древе с флагом; asks — кого ждёт «Ещё в рассказах»; tale — кого зовёт сказка */
const EXPECT: Record<KinLang, Row> = {
  ru: {
    on: {
      "Ларина Инга": "племянница",
      "Ларин Савва": "внучатый племянник",
      "Ларина Рената": "жена брата",
      "Быков Глеб": "брат супруга",
      "Быкова Агния": "тёща",
      "Ларин Тихон": "дядя",
      "Ларин Прохор": "папа",
      "Ларина Майя": "внучка",
    },
    asks: ["Рогов Назар", "Сомова Эльза", "Чижова Нора", "Юрьева Тая"],
    tale: ["Майя"],
  },
  koryo: {
    on: { "Ли Роза": "племянница", "Ким Прасковья": "свекровь", "Ли Пен Су": "дядя", "Тен Ок Сун": "бабушка", "Тен Анна": "мама" },
    asks: ["Ли Тимур"],
    tale: [],
  },
  uk: {
    on: { "Гончар Мирослава": "племянница", "Гончар Назар": "внучатый племянник", "Кравець Богдан": "брат супруга", "Гончар Устим": "дядя", "Гончар Соломія": "дочь" },
    asks: [],
    tale: [],
  },
  kk: {
    on: { "Сәрсен Бақыт": "дядя", "Сәрсен Жанна": "племянница", "Сәрсен Алихан": "внучатый племянник", "Сәрсен Ерлан": "брат", Дәурен: "сын" },
    asks: ["Күләш", "Рысбек"],
    tale: [],
  },
  en: {
    on: { "Mills Clara": "племянница", "Mills Owen": "внучатый племянник", "Harper Frank": "брат супруга", "Harper Susan": "дочь" },
    asks: ["Bell Walter", "Mills Rose"],
    tale: [],
  },
  ko: {
    on: { 한수빈: "племянница", 한도윤: "внучатый племянник", 박상호: "брат супруга", 한태식: "дядя", 박지훈: "сын" },
    asks: ["최말순"],
    tale: [],
  },
  tr: {
    on: { "Yıldız Selin": "племянница", "Yıldız Can": "внучатый племянник", "Demir Orhan": "брат супруга", "Yıldız Nuri": "дядя или тётя" },
    asks: ["Kaya Ayla"],
    tale: [],
  },
  mixed: {
    on: { "Пак Дина": "племянница", "Пак Руслан": "внучатый племянник", "Ни Виктор": "брат супруга", "Ни Олеся": "родня" },
    asks: [],
    tale: [],
  },
};

describe("составное родство: кто кому кто", () => {
  it.each(KIN_LANGS)("%s", async (lang) => {
    const { label, asked, tale } = await open(new MemRepo(as(kinFamily(lang), true)));
    const want = EXPECT[lang];
    expect(Object.fromEntries(Object.keys(want.on).map((n) => [n, label(n)]))).toEqual(want.on);
    expect(Object.keys(asked).sort()).toEqual([...want.asks].sort());
    expect(tale).toEqual(want.tale);
  });

  it("без флага — как раньше: племянница записана дочерью, внук брата попадает в сказку", async () => {
    const { label, tale } = await open(new MemRepo(as(kinFamily("ru"), false)));
    expect(label("Ларина Инга")).toBe("дочь");
    expect(label("Быков Глеб")).toBe("брат");
    expect(tale).toEqual(["Майя", "Савва"]);
  });

  it("непонятое родство: слова рассказа вместо догадки — на экране, но не в PDF", async () => {
    const { model, source, asked } = await open(new MemRepo(as(kinFamily("ru"), true)));
    expect(asked).toMatchObject({ "Сомова Эльза": "мать внуков", "Рогов Назар": "крёстный сына", "Чижова Нора": "жена Виктора" });
    const pdf = treeForBook(model, ["ru"], { source })!;
    const core = JSON.stringify(pdf.core);
    for (const name of ["Сомова", "Рогов", "Чижова"]) expect(core).not.toContain(name);
  });
});

it("«шурин» — брат жены: был в «Ещё в рассказах», с флагом стоит на древе рядом с сестрой", async () => {
  const name = FULLER[0]!;
  expect((await open(new MemRepo(as(FAMILIES[name]!(), false)))).asked).toHaveProperty("Огай Эдуард");
  expect((await open(new MemRepo(as(FAMILIES[name]!(), true)))).label("Огай Эдуард")).toBe("брат супруга");
});

describe("флаг включили у семьи, где древо уже собрано по-старому", () => {
  /** Древо открывали без флага: в базе автосвязи прежнего разбора («Инга — дочь») */
  const opened = async (lang: KinLang = "ru") => {
    const repo = new MemRepo(as(kinFamily(lang), false));
    await open(repo);
    repo.src = as(repo.src, true);
    return repo;
  };
  const id = (repo: MemRepo, name: string) => repo.src.entities.find((e) => e.name_ru === name)!.id;
  /** «Поставить на место»: в памяти теста правка удаляет связи человека, как в базе */
  const editor = (repo: MemRepo) => {
    repo.deleteEdgesOf = async (_f?: string, ids: string[] = []) => {
      repo.src.relations = repo.src.relations.filter((r) => !ids.includes(r.from_entity_id) && !ids.includes(r.to_entity_id));
    };
    return treeEditor(repo);
  };
  const edges = (list: TreeEdge[]) => list.map((e) => JSON.stringify(e)).sort();

  it.each(KIN_LANGS)("%s: древо то же, что у новой семьи; старые связи в базе целы", async (lang) => {
    const repo = await opened(lang);
    const before = edges(repo.src.relations);
    const got = await open(repo);
    const want = EXPECT[lang];
    expect(Object.fromEntries(Object.keys(want.on).map((n) => [n, got.label(n)]))).toEqual(want.on);
    expect(Object.keys(got.asked).sort()).toEqual([...want.asks].sort());
    expect(got.tale).toEqual(want.tale);
    expect(edges(repo.src.relations)).toEqual(expect.arrayContaining(before));
    const after = structuredClone(repo.src);
    expect((await open(repo)).model).toEqual(got.model);
    expect(repo.src).toEqual(after);
  });

  it("место поставила семья — флаг его не меняет", async () => {
    const repo = await opened();
    await editor(repo).place(repo.src.familyId, id(repo, "Ларина Инга"), "daughter", id(repo, "Ларин Захар"));
    await editor(repo).place(repo.src.familyId, id(repo, "Быков Глеб"), "brother", id(repo, "Ларин Захар"));
    const { label } = await open(repo);
    expect(label("Ларина Инга")).toBe("дочь");
    expect(label("Быков Глеб")).toBe("брат");
    expect(label("Ларин Савва")).toBe("внучатый племянник");
  });

  it("семья добавила дочь к племяннице — племянница остаётся племянницей", async () => {
    const repo = new MemRepo(as(kinFamily("ru"), false));
    await open(repo);
    await editor(repo).add(repo.src.familyId, { name: "Ларина Зоя", role: "daughter", other: id(repo, "Ларина Инга") });
    repo.src = as(repo.src, true);
    const { label, tale } = await open(repo);
    expect(label("Ларина Инга")).toBe("племянница");
    expect(label("Ларина Зоя")).toBe("внучатая племянница");
    expect(tale).toEqual(["Майя"]);
  });

  it("непонятого человека семья ставит на место сама", async () => {
    const repo = await opened();
    await open(repo);
    await editor(repo).place(repo.src.familyId, id(repo, "Сомова Эльза"), "wife", id(repo, "Ларин Егор"));
    const { label, asked } = await open(repo);
    expect(label("Сомова Эльза")).toBe("невестка");
    expect(asked).not.toHaveProperty("Сомова Эльза");
  });

  it("пол, взятый из чужого слова, исправлен: «жены брат» — мужчина", async () => {
    const src = kinFamily("ru");
    const change = (s: string | null | undefined) => (s === "брат жены" ? "жены брат" : s);
    src.entities = src.entities.map((e) => ({ ...e, description: change(e.description) ?? null }));
    src.chapters = src.chapters.map((c) => ({ ...c, facts: (c.facts ?? []).map((f) => ({ ...f, relation: change(f.relation) ?? undefined })) }));
    const repo = new MemRepo(as(src, false));
    await open(repo);
    repo.src = as(repo.src, true);
    const { label, model } = await open(repo);
    expect(label("Быков Глеб")).toBe("брат супруга");
    expect(model.nodes.find((n) => n.name === "Быков Глеб")!.gender).toBe("m");
  });
});

it("600 человек с флагом — не медленнее порога нынешнего древа", async () => {
  const runs: number[] = [];
  for (let i = 0; i < 3; i++) {
    const src = manyPeople(600);
    const repo = new MemRepo(as(src, true));
    const from = performance.now();
    await loadTree(src.familyId, { write: true, viewer: MANY_STORYTELLER_ID, repo, layout: SCREEN });
    runs.push(performance.now() - from);
  }
  expect(Math.min(...runs)).toBeLessThan(process.env.CI ? 1600 : 800);
}, 60_000);
