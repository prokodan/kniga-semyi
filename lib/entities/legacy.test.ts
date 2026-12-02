// #441: правки имён до #412 — восстановить прежнее написание псевдонимом, где это однозначно; facts глав со старым написанием.
import { describe, expect, it, vi } from "vitest";
import type { StoryFact } from "@/lib/types";
import { isAlias } from "./alias";
import { editDistance, legacyFacts, looksLikeRespelling, planLegacyAliases, type LegacyChapter, type LegacyEntity } from "./legacy";
import { renameFacts } from "./replace";
import { createEntityService, type ChapterText, type EntityRepo, type EntityRow, type NewEntity } from "./service";

vi.mock("server-only", () => ({}));

const F = "fam";
const person = (value: string, relation?: string): StoryFact => ({ type: "person", value, ...(relation ? { relation } : {}) });
const place = (value: string): StoryFact => ({ type: "place", value });
const ent = (id: string, name_ru: string, o: Partial<LegacyEntity> = {}): LegacyEntity => ({ id, kind: "person", name_ru, source: "family", story_ids: [], ...o });
const ch = (id: string, text_ru: string, facts: StoryFact[], o: Partial<LegacyChapter> = {}): LegacyChapter => ({ id, title: null, quote: null, text_ru, facts, ...o });

describe("renameFacts — написание в facts главы", () => {
  it("меняет значение факта, падежи и регистр — как в тексте; остальные поля факта целы", () => {
    const facts: StoryFact[] = [person("Вова", "брат"), place("Уштобе"), { type: "event", value: "Вову забрали в армию", year: 1961 }, { type: "date", value: "1961" }];
    const r = renameFacts(facts, "Вова", "Володя");
    expect(r.count).toBe(2);
    expect(r.facts).toEqual([person("Володя", "брат"), place("Уштобе"), { type: "event", value: "Володю забрали в армию", year: 1961 }, { type: "date", value: "1961" }]);
    expect(facts[0]!.value).toBe("Вова"); // вход не меняем
  });

  it("после замены два одинаковых факта — остаётся один; ничего не поменялось — тот же список", () => {
    const merged = renameFacts([person("Володя", "брат"), person("Вова", "брат"), person("Вова", "сосед")], "Вова", "Володя");
    expect(merged.facts).toEqual([person("Володя", "брат"), person("Володя", "сосед")]);
    const same = renameFacts([person("Анна"), person("Анна")], "Вова", "Володя");
    expect(same).toEqual({ facts: [person("Анна"), person("Анна")], count: 0 });
    expect(renameFacts(null, "Вова", "Володя")).toEqual({ facts: [], count: 0 });
    expect(renameFacts([person("Кимчи")], "Ким", "Цой").count).toBe(0); // только целое слово
  });
});

describe("правка словаря переписывает и facts глав (#441)", () => {
  class Repo implements EntityRepo {
    rows = new Map<string, EntityRow>();
    chaptersList: ChapterText[] = [];
    saved: { id: string; patch: Record<string, unknown> }[] = [];
    private n = 0;
    async list() {
      return structuredClone([...this.rows.values()]);
    }
    async insert(row: NewEntity) {
      const e = { ...row, id: `e${++this.n}`, updated_at: "t" } as EntityRow;
      this.rows.set(e.id, e);
      return structuredClone(e);
    }
    async update(id: string, patch: Partial<NewEntity>) {
      const next = { ...this.rows.get(id)!, ...patch } as EntityRow;
      this.rows.set(id, next);
      return structuredClone(next);
    }
    async remove(id: string) {
      this.rows.delete(id);
    }
    async chapters() {
      return structuredClone(this.chaptersList);
    }
    async saveChapter(id: string, patch: Record<string, unknown>) {
      this.saved.push({ id, patch });
      Object.assign(this.chaptersList.find((c) => c.id === id)!, patch);
    }
  }
  const chapter = (id: string, text_ru: string, facts: StoryFact[], o: Partial<ChapterText> = {}): ChapterText => ({ id, status: "ready", title: "Глава", quote: null, text_ru, title_ko: "장", quote_ko: null, text_ko: "본문", facts, ...o });

  async function setup() {
    const repo = new Repo();
    const outdated: string[] = [];
    const svc = createEntityService({ repo, markBookOutdated: async (f) => void outdated.push(f) });
    const e = await repo.insert({ family_id: F, kind: "person", name_ru: "Зейнеп қызы", name_ko: null, description: null, story_ids: ["a", "b", "c"], source: "auto" });
    repo.chaptersList = [
      chapter("a", "Маму звали Зейнеп қызы.", [person("Зейнеп қызы", "мать"), place("Талдықорған")]),
      // текст этой главы уже с новым написанием (правка до #441), а в facts — старое
      chapter("b", "Зейнеп Касымкызы пекла хлеб.", [person("Зейнеп қызы", "мать")]),
      chapter("c", "Про неё здесь ни слова.", [person("Сейіт", "дед")]),
      chapter("d", "Зейнеп қызы ещё расшифровывается.", [person("Зейнеп қызы")], { status: "editing" }),
    ];
    return { repo, svc, e, outdated };
  }

  it("правка имени: facts меняются вместе с текстом; только facts — без перевода, статуса и «книга устарела»", async () => {
    const { repo, svc, e, outdated } = await setup();
    const res = await svc.edit(F, e.id, { name_ru: "Зейнеп Касымкызы" });
    expect(res.retranslate).toEqual(["a"]);
    const byId = new Map(repo.chaptersList.map((c) => [c.id, c]));
    expect(byId.get("a")).toMatchObject({ text_ru: "Маму звали Зейнеп Касымкызы.", status: "translating", text_ko: null, facts: [person("Зейнеп Касымкызы", "мать"), place("Талдықорған")] });
    // одна запись на главу: текст и facts вместе
    expect(repo.saved.filter((s) => s.id === "a")).toHaveLength(1);
    expect(byId.get("b")).toMatchObject({ status: "ready", text_ko: "본문", facts: [person("Зейнеп Касымкызы", "мать")] });
    expect(repo.saved.find((s) => s.id === "b")!.patch).toEqual({ facts: [person("Зейнеп Касымкызы", "мать")] });
    expect(repo.saved.some((s) => s.id === "c")).toBe(false);
    // глава в работе — её facts перепишет конвейер (словарь и псевдоним у него уже будут)
    expect(repo.saved.some((s) => s.id === "d")).toBe(false);
    expect(outdated).toEqual([F]);
    // прежнее написание — скрытым псевдонимом (#412)
    expect([...repo.rows.values()].filter((r) => isAlias(r)).map((r) => r.name_ru)).toEqual(["Зейнеп қызы"]);
  });

  it("«Это тот же…»: facts лишней записи переходят на главную; правка только описания facts не трогает", async () => {
    const { repo, svc, e } = await setup();
    const main = await repo.insert({ family_id: F, kind: "person", name_ru: "Зейнеп Касымкызы", name_ko: null, description: null, story_ids: ["b"], source: "family" });
    await svc.merge(F, e.id, main.id);
    expect(repo.chaptersList.find((c) => c.id === "b")!.facts).toEqual([person("Зейнеп Касымкызы", "мать")]);
    repo.saved.length = 0;
    await svc.edit(F, main.id, { description: "мама рассказчицы" });
    expect(repo.saved).toEqual([]);
  });
});

describe("разбор правок до #412 — planLegacyAliases", () => {
  it("похожие написания: общее слово, общее начало, мало правок; уменьшительное — нет", () => {
    expect(looksLikeRespelling("Зейнеп қызы", "Зейнеп Касымкызы")).toBe(true);
    expect(looksLikeRespelling("У штабе", "Уштобе")).toBe(true);
    expect(looksLikeRespelling("Ерлан", "Ерланбек")).toBe(true);
    expect(looksLikeRespelling("Тамбор", "Тамбов")).toBe(true);
    // уменьшительное имя — не опечатка: решает человек
    expect(looksLikeRespelling("Вова", "Володя")).toBe(false);
    expect(looksLikeRespelling("Шура", "Александра")).toBe(false);
    expect(looksLikeRespelling("Анна", "анна")).toBe(false); // то же написание — не правка
    expect(editDistance("уштабе", "уштобе")).toBe(1);
  });

  it("старое написание в facts, новое в тексте, записи нет — добавить псевдоним и поправить facts", () => {
    const entities = [ent("m", "Зейнеп Касымкызы"), ent("s", "Сейіт", { source: "auto" })];
    const chapters = [
      ch("a", "Маму звали Зейнеп Касымкызы, деда — Сейіт.", [person("Зейнеп қызы", "мать"), person("Сейіт", "дед")]),
      ch("b", "Зейнеп Касымкызы пекла хлеб.", [person("Зейнеп қызы", "мать"), place("Талдықорған")]),
    ];
    const plan = planLegacyAliases(entities, chapters);
    expect(plan.unclear).toEqual([]);
    expect(plan.renames).toEqual([{ from: "Зейнеп қызы", entityId: "m", to: "Зейнеп Касымкызы", kind: "person", chapters: ["a", "b"], alias: { do: "insert" } }]);
    const facts = legacyFacts(plan, chapters);
    expect(facts.get("a")).toEqual([person("Зейнеп Касымкызы", "мать"), person("Сейіт", "дед")]);
    expect(facts.get("b")).toEqual([person("Зейнеп Касымкызы", "мать"), place("Талдықорған")]);
  });

  it("«вернувшаяся строка» (auto, нет ни в одном тексте) — станет псевдонимом; псевдоним уже есть — только facts", () => {
    const chapters = [ch("a", "Мы жили в Уштобе.", [place("У штабе")])];
    const returned = planLegacyAliases([ent("m", "Уштобе", { kind: "place" }), ent("r", "У штабе", { kind: "place", source: "auto", story_ids: ["a"] })], chapters);
    expect(returned.renames[0]).toMatchObject({ from: "У штабе", to: "Уштобе", kind: "place", alias: { do: "convert", rowId: "r", storyIds: ["a"] } });
    const aliased = planLegacyAliases([ent("m", "Уштобе", { kind: "place" }), ent("al", "У штабе", { kind: "place", source: "auto", same_as: "m" })], chapters);
    expect(aliased.renames[0]!.alias).toEqual({ do: "none" });
  });

  it("не трогаем: написание есть в тексте; новое имя уже в facts (другой человек); запись не семьи; вид другой", () => {
    // проверка самих условий: без них пара «Ерлан → Ерланбек» находится
    expect(planLegacyAliases([ent("m", "Ерланбек")], [ch("a", "Ерланбек рано ушёл в армию.", [person("Ерлан", "брат")])]).renames).toHaveLength(1);
    // факт живой — имя в тексте есть (в падеже)
    expect(planLegacyAliases([ent("m", "Ерланбек")], [ch("a", "Ерлана и Ерланбека звали обедать.", [person("Ерлан")])])).toEqual({ renames: [], unclear: [] });
    // оба брата названы в facts — «Ерлан» не старое написание «Ерланбека»
    expect(planLegacyAliases([ent("m", "Ерланбек")], [ch("a", "Ерланбек рано ушёл в армию.", [person("Ерлан", "брат"), person("Ерланбек", "брат")])])).toEqual({ renames: [], unclear: [] });
    // запись автоматическая — её семья не правила, значит и правки не было
    expect(planLegacyAliases([ent("m", "Ерланбек", { source: "auto" })], [ch("a", "Ерланбек рано ушёл.", [person("Ерлан")])])).toEqual({ renames: [], unclear: [] });
    // уменьшительное имя — не похоже на правку написания
    expect(planLegacyAliases([ent("m", "Володя")], [ch("a", "Володя рано ушёл.", [person("Вова")])])).toEqual({ renames: [], unclear: [] });
    // человек ≠ место
    expect(planLegacyAliases([ent("m", "Уштобе", { kind: "place" })], [ch("a", "Мы жили в Уштобе.", [person("Уштабе")])]).renames).toEqual([]);
    // обычный факт без дословного имени в тексте и без похожей записи семьи
    expect(planLegacyAliases([ent("m", "Уштобе", { kind: "place" })], [ch("a", "Жили мы в Уштобе, на Дальнем Востоке не были.", [place("Дальний Восток")])])).toEqual({ renames: [], unclear: [] });
    // глава без текста (ещё собирается)
    expect(planLegacyAliases([ent("m", "Ерланбек")], [ch("a", "", [person("Ерлан")])])).toEqual({ renames: [], unclear: [] });
  });

  it("неоднозначное — человеку: два кандидата, разные главы ведут к разным записям, написание занято", () => {
    const two = planLegacyAliases([ent("m1", "Ерланбек"), ent("m2", "Ерлановна")], [ch("a", "Ерланбек и Ерлановна пришли.", [person("Ерлан")])]);
    expect(two.renames).toEqual([]);
    expect(two.unclear).toEqual([{ value: "Ерлан", kind: "person", chapters: ["a"], candidates: ["m1", "m2"], why: "ambiguous" }]);

    const conflict = planLegacyAliases(
      [ent("m1", "Ерланбек"), ent("m2", "Ерлановна")],
      [ch("a", "Ерланбек пришёл.", [person("Ерлан")]), ch("b", "Ерлановна пришла.", [person("Ерлан")])],
    );
    expect(conflict.unclear.map((u) => u.why)).toEqual(["conflict"]);

    // строка семьи с таким написанием — семья сама её завела
    const family = planLegacyAliases([ent("m", "Уштобе", { kind: "place" }), ent("r", "У штабе", { kind: "place", source: "family" })], [ch("a", "Мы жили в Уштобе.", [place("У штабе")])]);
    expect(family.unclear.map((u) => u.why)).toEqual(["taken"]);
    // автоматическая строка, которая где-то в тексте есть, — живая запись
    const alive = planLegacyAliases(
      [ent("m", "Ерланбек"), ent("r", "Ерлан", { source: "auto", story_ids: ["b"] })],
      [ch("a", "Ерланбек рано ушёл.", [person("Ерлан")]), ch("b", "Сосед Ерлан помогал.", [person("Ерлан", "сосед")])],
    );
    expect(alive.renames).toEqual([]);
    expect(alive.unclear.map((u) => u.why)).toEqual(["taken"]);
    // псевдоним другой записи
    const other = planLegacyAliases([ent("m", "Ерланбек"), ent("x", "Ержан"), ent("al", "Ерлан", { source: "auto", same_as: "x" })], [ch("a", "Ерланбек рано ушёл.", [person("Ерлан")])]);
    expect(other.unclear.map((u) => u.why)).toEqual(["taken"]);
  });
});
