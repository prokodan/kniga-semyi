// [Р1б] Сторож волны 0 плана «Книги, семья и Род» (docs/v3/ROD.md §15.3): сказка «как сейчас». Таблица WAS — «было»: каких внуков
// берёт сказка и как она их зовёт — в обращении, на входе модели и в посвящении PDF. Р4а (внуки из слоя «семья») с ВЫКЛЮЧЕННЫМ
// флагом обязана дать тот же список. Семьи вымышленные и свои, а не из lib/tree/fixtures: там люди меняются вместе с древом (Р1а).
// Путь — как у страницы: словарь и рёбра семьи → loadTree → writeTale → getTaleView → taleForPdf. ИИ — заглушка, сети нет.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { ai } from "@/lib/ai";
import { getFamilyStore, MemoryFamilyStore } from "@/lib/db/access";
import { getTaleView, taleForPdf, writeTale } from "@/lib/tale";
import { grantTaleAccess } from "@/lib/tale/access";
import { MemoryTreeRepo } from "@/lib/tree/repo";
import type { Story } from "@/lib/types";

beforeEach(() => {
  // без флагов новых волн, что бы ни было включено у того, кто запускает
  vi.stubEnv("FLAGS_ON", "none");
});
afterEach(() => vi.restoreAllMocks());

// ---------------- вымышленные семьи ----------------

type Person = { name: string; g?: "f" | "m"; year?: number; ko?: string; note?: string };
type Rel = [from: string, kind: "parent" | "spouse" | "sibling", to: string];
interface Family {
  narrator: string;
  gender: "f" | "m";
  langs?: ("ru" | "ko")[];
  people: Record<string, Person>;
  rels: Rel[];
  facts?: Story["facts"];
}

/** Обычная семья: дети, внуки, правнук, зять, внук мужа от первого брака, племянница и её сын */
const ORDINARY: Family = {
  narrator: "Орлова Вера Ильинична",
  gender: "f",
  langs: ["ru", "ko"],
  people: {
    vera: { name: "Орлова Вера Ильинична", g: "f", year: 1941 },
    husband: { name: "Орлов Глеб Матвеевич", g: "m", year: 1938 },
    father: { name: "Лугов Илья Петрович", g: "m", year: 1912 },
    sister: { name: "Лугова Зоя Ильинична", g: "f", year: 1944 },
    niece: { name: "Лугова Инна", g: "f", year: 1969 },
    nieceSon: { name: "Лугов Марк", g: "m", year: 1995 },
    son: { name: "Орлов Павел Глебович", g: "m", year: 1965 },
    wife: { name: "Пак Елена", g: "f", year: 1967 },
    daughter: { name: "Орлова Нина Глебовна", g: "f", year: 1968 },
    stepSon: { name: "Орлов Роман Глебович", g: "m", year: 1960 },
    timur: { name: "Орлов Тимур Павлович", g: "m", year: 1992 },
    alina: { name: "Орлова Алина Павловна", g: "f", year: 1988, ko: "오를로바 알리나" },
    dina: { name: "Ким Дина", g: "f", year: 1996, ko: "김디나" },
    stepGrand: { name: "Орлова Злата Романовна", g: "f", year: 1985 },
    nameless: { name: "внук", g: "m", note: "внук" },
    great: { name: "Орлов Лев", g: "m", year: 2015 },
  },
  rels: [
    ["vera", "spouse", "husband"],
    ["father", "parent", "vera"],
    ["father", "parent", "sister"],
    ["sister", "parent", "niece"],
    ["niece", "parent", "nieceSon"],
    ["vera", "parent", "son"],
    ["husband", "parent", "son"],
    ["vera", "parent", "daughter"],
    ["husband", "parent", "daughter"],
    ["husband", "parent", "stepSon"],
    ["son", "spouse", "wife"],
    ["son", "parent", "timur"],
    ["wife", "parent", "timur"],
    ["son", "parent", "alina"],
    ["daughter", "parent", "dina"],
    ["daughter", "parent", "nameless"],
    ["stepSon", "parent", "stepGrand"],
    ["alina", "parent", "great"],
  ],
};

/** Случай 16 плана: брат рассказчика назван, родители — нет; у обоих дети и внуки, у брата — жена */
const BROTHER: Family = {
  narrator: "Тихонов Семён",
  gender: "m",
  people: {
    semyon: { name: "Тихонов Семён", g: "m", year: 1936 },
    son: { name: "Тихонов Олег", g: "m", year: 1962 },
    grand: { name: "Тихонова Майя", g: "f", year: 1990 },
    brother: { name: "Тихонов Аркадий", g: "m", year: 1939 },
    brotherWife: { name: "Белова Рита", g: "f", year: 1942 },
    brotherSon: { name: "Тихонов Игорь", g: "m", year: 1966 },
    brotherGrand: { name: "Тихонова Ульяна", g: "f", year: 1993 },
  },
  rels: [
    ["semyon", "sibling", "brother"],
    ["semyon", "parent", "son"],
    ["son", "parent", "grand"],
    ["brother", "spouse", "brotherWife"],
    ["brother", "parent", "brotherSon"],
    ["brotherWife", "parent", "brotherSon"],
    ["brotherSon", "parent", "brotherGrand"],
  ],
};

/** Та же семья глазами брата: его книга, его внуки */
const BROTHER_BOOK: Family = { ...BROTHER, narrator: "Тихонов Аркадий" };

/** Связей нет: внучка и племянник только названы в рассказе (facts) */
const LOOSE: Family = {
  narrator: "Зимина Клара",
  gender: "f",
  people: { klara: { name: "Зимина Клара", g: "f", year: 1945 } },
  rels: [],
  facts: [
    { type: "person", value: "Яна", relation: "внучка" },
    { type: "person", value: "Денис", relation: "племянник" },
  ] as Story["facts"],
};

/** Древо пустое — имя вписывают руками */
const EMPTY: Family = { narrator: "Зимина Клара", gender: "f", people: {}, rels: [] };

const shuffle = <T,>(list: T[]): T[] => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
};

/** Завести семью. Номера людей всегда новые, порядок людей и связей — случайный: список внуков от них зависеть не должен. */
async function plant(f: Family) {
  const store = getFamilyStore() as MemoryFamilyStore;
  const { family, storyteller } = await store.createFamily({
    name: "Сторож сказки",
    gift_date: null,
    contact: null,
    storyteller: { name: f.narrator, name_ko: null, birth_year: 1940, birth_place: null },
    photo: null,
    ...(f.langs ? { langs: { spoken_langs: ["ru"], culture_packs: ["general"], book_langs: f.langs } } : {}),
  } as Parameters<MemoryFamilyStore["createFamily"]>[0]);
  store.storytellers.get(storyteller.id)!.gender = f.gender;
  const now = new Date().toISOString();
  for (let i = 0; i < 3; i++) {
    const text = `Глава ${i + 1}. Мы жили у реки, летом ловили рыбу, а зимой топили печку и пели песни. `.repeat(6);
    const story = {
      id: crypto.randomUUID(),
      family_id: family.id,
      storyteller_id: storyteller.id,
      session_id: null,
      question_id: null,
      audio_url: null,
      duration_sec: 300,
      transcript: text,
      title: `Глава ${i + 1}`,
      text_ru: text,
      status: "ready",
      facts: i === 0 ? (f.facts ?? []) : [],
      followups: [],
      error: null,
      created_at: now,
      updated_at: now,
    } as unknown as Story;
    store.stories.set(story.id, story);
  }
  const repo = new MemoryTreeRepo();
  const ids = Object.fromEntries(Object.keys(f.people).map((k) => [k, crypto.randomUUID()]));
  const row = (id: string, p: Person) => ({
    id,
    family_id: family.id,
    kind: "person" as const,
    name_ru: p.name,
    name_ko: p.ko ?? null,
    description: p.note ?? null,
    story_ids: [],
    source: "family" as const,
    birth_year: p.year ?? null,
    death_year: null,
    gender: p.g ?? null,
  });
  await repo.insertPeople(shuffle(Object.entries(f.people)).map(([k, p]) => row(ids[k]!, p)));
  await repo.insertEdges(family.id, shuffle(f.rels).map(([a, kind, b]) => ({ from_entity_id: ids[a]!, to_entity_id: ids[b]!, kind, source: "family" as const })));
  await grantTaleAccess(family.id, "little", "gift");
  return {
    id: family.id,
    ids,
    /** Дописать внука на древо после сказки */
    addChild: async (parent: string, p: Person) => {
      const id = crypto.randomUUID();
      await repo.insertPeople([row(id, p)]);
      await repo.insertEdges(family.id, [{ from_entity_id: ids[parent]!, to_entity_id: id, kind: "parent", source: "family" }]);
    },
  };
}

/** Написать сказку и собрать всё, что в ней зависит от внуков */
async function tell(id: string, opts: Parameters<typeof writeTale>[1] = {}) {
  const spy = vi.spyOn(ai, "run");
  const view = await writeTale(id, opts);
  const input = spy.mock.calls.filter((c) => c[0] === "tale").at(-1)?.[1] as { storytellerName: string; gender: string | null; grandchildren: string[]; finale: boolean };
  spy.mockRestore();
  return {
    onPage: view.base!.grandchildren.map((g) => g.name),
    address: view.childName,
    model: input.grandchildren,
    narrator: `${input.storytellerName}, ${view.base!.elder}`,
    dedication: (await taleForPdf(id, "ru")).dedication,
  };
}

// ---------------- «было» ----------------

/** Список внуков «было»: кто на странице, как обращаются, что уходит модели, кому посвящён PDF, как зовут рассказчика */
const WAS = {
  ordinary: {
    onPage: ["Злата", "Алина", "Тимур", "Дина"],
    address: "Злата, Алина, Тимур и Дина",
    model: ["Злата", "Алина", "Тимур", "Дина"],
    narrator: "Вера, бабушка",
    dedication: ["Злата", "Алина", "Тимур", "Дина"],
  },
  brother: { onPage: ["Майя"], address: "Майя", model: ["Майя"], narrator: "Семён, дедушка", dedication: ["Майя"] },
  brotherBook: { onPage: ["Ульяна"], address: "Ульяна", model: ["Ульяна"], narrator: "Аркадий, дедушка", dedication: ["Ульяна"] },
  loose: { onPage: ["Яна"], address: "Яна", model: ["Яна"], narrator: "Клара, бабушка", dedication: ["Яна"] },
};
/** Сколько раз заводим одну семью: номера и порядок строк каждый раз другие */
const TIMES = 8;

describe("сказка «было»: каких внуков берёт", () => {
  it("обычная семья: внуки рассказчицы и мужа по году рождения, только имена; племянников, правнука и «внука» без имени нет", async () => {
    for (let i = 0; i < TIMES; i++) expect(await tell((await plant(ORDINARY)).id)).toEqual(WAS.ordinary);
  });

  it("брат без родителей (случай 16): в книгу деда внуки брата не попадают; в книге брата — только его внуки", async () => {
    for (let i = 0; i < TIMES; i++) {
      expect(await tell((await plant(BROTHER)).id)).toEqual(WAS.brother);
      expect(await tell((await plant(BROTHER_BOOK)).id)).toEqual(WAS.brotherBook);
    }
  });

  it("внучка только названа в рассказе, связей нет — берём её; племянника — нет", async () => {
    for (let i = 0; i < TIMES; i++) expect(await tell((await plant(LOOSE)).id)).toEqual(WAS.loose);
  });

  // Порядок без годов рождения — как строки связей пришли из базы (своего правила у сказки нет), поэтому держим только состав
  it("годов рождения нет: состав тот же, порядок у одной семьи не меняется от показа к показу", async () => {
    const people = Object.fromEntries(Object.entries(ORDINARY.people).map(([k, p]) => [k, { ...p, year: undefined }]));
    for (let i = 0; i < TIMES; i++) {
      const { id } = await plant({ ...ORDINARY, people });
      const names = async () => (await getTaleView(id)).base!.grandchildren.map((g) => g.name);
      const first = await names();
      expect([...first].sort()).toEqual([...WAS.ordinary.onPage].sort());
      expect(await names()).toEqual(first);
    }
  });

  it("одна книга не видит внуков другой: у соседней семьи свой список", async () => {
    const [a, b] = [await plant(ORDINARY), await plant(BROTHER)];
    expect((await getTaleView(a.id)).base!.grandchildren.map((g) => g.name)).toEqual(WAS.ordinary.onPage);
    expect((await getTaleView(b.id)).base!.grandchildren.map((g) => g.name)).toEqual(WAS.brother.onPage);
  });
});

describe("сказка «было»: имена", () => {
  it("на древе никого: обращение — вписанное руками имя, посвящения нет; имя не вписали — обращения нет", async () => {
    const typed = await tell((await plant(EMPTY)).id, { childName: "Алиса" });
    expect(typed).toEqual({ onPage: [], address: "Алиса", model: ["Алиса"], narrator: "Клара, бабушка", dedication: [] });
    const nobody = await tell((await plant(EMPTY)).id);
    expect(nobody).toMatchObject({ address: null, model: [], dedication: [] });
  });

  it("внуки на древе есть — вписанное руками имя не берём", async () => {
    expect(await tell((await plant(ORDINARY)).id, { childName: "Алиса" })).toEqual(WAS.ordinary);
  });

  it("сняли галочку — внука нет в обращении, на входе модели и в посвящении; сняли всех — обращения нет", async () => {
    const f = await plant(ORDINARY);
    const without = ["Злата", "Алина", "Дина"];
    expect(await tell(f.id, { excluded: [f.ids.timur!] })).toEqual({ ...WAS.ordinary, address: "Злата, Алина и Дина", model: without, dedication: without });
    const all = await plant(ORDINARY);
    expect(await tell(all.id, { excluded: ["stepGrand", "alina", "timur", "dina"].map((k) => all.ids[k]!) })).toMatchObject({ address: null, model: [], dedication: [] });
  });

  it("корейский PDF: посвящение хангылем и только имя; кому не написали — кириллицей", async () => {
    const f = await plant(ORDINARY);
    await tell(f.id);
    expect((await taleForPdf(f.id, "ko")).dedication).toEqual(["Злата", "알리나", "Тимур", "디나"]);
  });
});

describe("сказка «было»: готовую не трогаем", () => {
  it("внук появился после сказки: текст, обращение и посвящение прежние, страница предлагает написать заново; заново — уже с ним", async () => {
    const f = await plant(BROTHER);
    await tell(f.id);
    const before = await getTaleView(f.id);
    expect(before.grandchildrenChanged).toBeUndefined();
    await f.addChild("son", { name: "Тихонов Ян", g: "m", year: 1998 });

    const after = await getTaleView(f.id);
    expect({ title: after.title, pages: after.pages, childName: after.childName, updatedAt: after.updatedAt }).toEqual({
      title: before.title,
      pages: before.pages,
      childName: before.childName,
      updatedAt: before.updatedAt,
    });
    expect((await taleForPdf(f.id, "ru")).dedication).toEqual(["Майя"]);
    expect(after.base!.grandchildren.map((g) => g.name)).toEqual(["Майя", "Ян"]);
    expect(after.grandchildrenChanged).toBe(true);
    expect((await writeTale(f.id)).updatedAt).toBe(before.updatedAt); // повторный запрос не переписывает

    expect(await tell(f.id, { again: true })).toEqual({
      onPage: ["Майя", "Ян"],
      address: "Майя и Ян",
      model: ["Майя", "Ян"],
      narrator: "Семён, дедушка",
      dedication: ["Майя", "Ян"],
    });
  });

  it("внук появился у брата — в книге деда ничего не изменилось", async () => {
    const f = await plant(BROTHER);
    await tell(f.id);
    await f.addChild("brotherSon", { name: "Тихонов Фёдор", g: "m", year: 1999 });
    const view = await getTaleView(f.id);
    expect(view.base!.grandchildren.map((g) => g.name)).toEqual(["Майя"]);
    expect(view.grandchildrenChanged).toBeUndefined();
  });
});
