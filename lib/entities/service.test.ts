import { beforeEach, describe, expect, it, vi } from "vitest";
import type { FamilyEntity, Story } from "@/lib/types";
import { createEntityService, EntityError, type ChapterPatch, type ChapterText, type EntityRepo, type NewEntity } from "./service";

const FAM = "fam-1";

/** Хранилище в памяти без server-only: главы и записи словаря тестовой семьи. */
class TestRepo implements EntityRepo {
  rows = new Map<string, FamilyEntity>();
  stories = new Map<string, ChapterText & { family_id: string }>();
  saves: { id: string; patch: ChapterPatch }[] = [];
  private n = 0;

  async list(familyId: string) {
    return [...this.rows.values()].filter((r) => r.family_id === familyId).map((r) => ({ ...r }));
  }
  async insert(row: NewEntity) {
    if ([...this.rows.values()].some((r) => r.family_id === row.family_id && r.name_ru.toLowerCase() === row.name_ru.toLowerCase())) {
      throw new EntityError("conflict", "дубль");
    }
    const e = { ...row, id: `e${++this.n}`, updated_at: "2026-11-25T10:00:00Z" };
    this.rows.set(e.id, e);
    return { ...e };
  }
  async update(id: string, patch: Partial<NewEntity>) {
    const e = { ...this.rows.get(id)!, ...patch };
    this.rows.set(id, e);
    return { ...e };
  }
  async remove(id: string) {
    this.rows.delete(id);
  }
  async chapters(familyId: string) {
    return [...this.stories.values()].filter((s) => s.family_id === familyId).map((s) => {
      const c: Partial<typeof s> = { ...s };
      delete c.family_id;
      return c as ChapterText;
    });
  }
  async saveChapter(id: string, patch: ChapterPatch) {
    this.saves.push({ id, patch });
    const rest = { ...patch };
    delete rest.error;
    Object.assign(this.stories.get(id)!, rest);
  }
  chapter(id: string, c: Partial<ChapterText>, familyId = FAM) {
    this.stories.set(id, {
      id,
      family_id: familyId,
      status: "ready",
      title: null,
      quote: null,
      text_ru: null,
      title_ko: null,
      quote_ko: null,
      text_ko: null,
      ...c,
    });
  }
  entity(e: Partial<FamilyEntity> & Pick<FamilyEntity, "name_ru">): FamilyEntity {
    const row: FamilyEntity = {
      id: `e${++this.n}`,
      family_id: FAM,
      kind: "person",
      name_ko: null,
      description: null,
      story_ids: [],
      source: "auto",
      updated_at: "2026-11-25T09:00:00Z",
      ...e,
    };
    this.rows.set(row.id, row);
    return row;
  }
}

let repo: TestRepo;
let outdated: ReturnType<typeof vi.fn>;
let svc: ReturnType<typeof createEntityService>;

beforeEach(() => {
  repo = new TestRepo();
  outdated = vi.fn(async () => {});
  svc = createEntityService({ repo, markBookOutdated: outdated });
  repo.chapter("s1", {
    title: "Друг Вова",
    quote: "Вова сказал: держись.",
    text_ru: "С Вовой мы жили на одной улице. Вовка — так его звала мать. У Вовы был ЗИЛ.",
    title_ko: "친구 보바",
    quote_ko: "보바가 말했다.",
    text_ko: "보바와 나는 같은 거리에 살았다.",
  });
  repo.chapter("s2", { title: "Уштобе", text_ru: "Мы жили в Уштобе. Вова приезжал летом.", title_ko: "우슈토베", text_ko: "보바는 여름에 왔다." });
  repo.chapter("s3", { title: "Свадьба", text_ru: "Вовочка и Вован тут ни при чём.", text_ko: "결혼식" }); // только части других слов
  repo.chapter("s4", { status: "editing", text_ru: "Вова тоже был тут." }); // ещё собирается — не трогаем
  repo.chapter("x1", { text_ru: "Вова из другой семьи" }, "fam-2");
});

describe("словарь имён: правка записи", () => {
  it("RU: замена во всех главах (текст, заголовок, цитата), перевод — ровно для затронутых", async () => {
    const vova = repo.entity({ name_ru: "Вова", name_ko: "보바", story_ids: ["s1"] });
    const r = await svc.edit(FAM, vova.id, { name_ru: "Володя" });

    expect(r.retranslate).toEqual(["s1", "s2"]);
    expect(repo.stories.get("s1")).toEqual(
      expect.objectContaining({
        title: "Друг Володя",
        quote: "Володя сказал: держись.",
        text_ru: "С Володей мы жили на одной улице. Вовка — так его звала мать. У Володи был ЗИЛ.",
        // старый перевод снят — следующий шаг конвейера translate
        status: "translating",
        title_ko: null,
        text_ko: null,
      }),
    );
    expect(repo.stories.get("s2")!.text_ru).toBe("Мы жили в Уштобе. Володя приезжал летом.");
    expect(repo.stories.get("s3")!.text_ru).toBe("Вовочка и Вован тут ни при чём.");
    expect(repo.stories.get("s3")!.status).toBe("ready");
    expect(repo.stories.get("s4")!.text_ru).toBe("Вова тоже был тут.");
    expect(repo.stories.get("x1")!.text_ru).toBe("Вова из другой семьи");
    expect(repo.saves.map((s) => s.id)).toEqual(["s1", "s2"]);

    expect(r.entity).toEqual(expect.objectContaining({ name_ru: "Володя", source: "family", story_ids: ["s1", "s2"] }));
    expect(outdated).toHaveBeenCalledWith(FAM);
  });

  it("только KR: замена в корейском тексте без перевода", async () => {
    const vova = repo.entity({ name_ru: "Вова", name_ko: "보바" });
    const r = await svc.edit(FAM, vova.id, { name_ko: "보와" });
    expect(r.retranslate).toEqual([]);
    expect(r.koOnly).toEqual(["s1", "s2"]);
    expect(repo.stories.get("s1")).toEqual(expect.objectContaining({ title_ko: "친구 보와", quote_ko: "보와가 말했다.", status: "ready" }));
    expect(repo.stories.get("s1")!.text_ru).toContain("С Вовой");
    expect(r.koFix).toEqual({ from: "보바", to: "보와" });
  });

  it("только описание: главы не трогаем, книгу не помечаем, запись — family", async () => {
    const vova = repo.entity({ name_ru: "Вова", description: "сосед" });
    const r = await svc.edit(FAM, vova.id, { description: "друг детства, сосед по улице" });
    expect(repo.saves).toEqual([]);
    expect(outdated).not.toHaveBeenCalled();
    expect(r.entity).toEqual(expect.objectContaining({ description: "друг детства, сосед по улице", source: "family" }));
  });

  it("после перевода — поправка корейского написания", async () => {
    const vova = repo.entity({ name_ru: "Вова", name_ko: "보바" });
    const r = await svc.edit(FAM, vova.id, { name_ru: "Володя", name_ko: "볼로댜" });
    expect(r.koFix).toEqual({ from: "보바", to: "볼로댜" });
    // конвейер перевёл главу и снова написал «보바»
    Object.assign(repo.stories.get("s2")!, { status: "ready", text_ko: "보바는 여름에 왔다." });
    expect(await svc.fixKorean(FAM, "s2", r.koFix!)).toBe(true);
    expect(repo.stories.get("s2")!.text_ko).toBe("볼로댜는 여름에 왔다.");
  });

  it("имя другой записи — конфликт; чужая семья — не найдено", async () => {
    const vova = repo.entity({ name_ru: "Вова" });
    repo.entity({ name_ru: "Володя" });
    await expect(svc.edit(FAM, vova.id, { name_ru: "володя" })).rejects.toMatchObject({ code: "conflict" });
    await expect(svc.edit("fam-2", vova.id, { name_ru: "Вовик" })).rejects.toMatchObject({ code: "not_found" });
    await expect(svc.edit(FAM, vova.id, { name_ru: "  " })).rejects.toMatchObject({ code: "bad_request" });
  });
});

describe("словарь имён: добавить и объединить", () => {
  it("добавить вручную: главы с упоминанием находятся сами", async () => {
    const r = await svc.add(FAM, { kind: "place", name_ru: "Уштобе", name_ko: "우슈토베", description: "посёлок, где жила семья" });
    expect(r.entity).toEqual(expect.objectContaining({ kind: "place", source: "family", story_ids: ["s2"] }));
    expect(repo.saves).toEqual([]);
    await expect(svc.add(FAM, { name_ru: "уштобе" })).rejects.toMatchObject({ code: "conflict" });
  });

  it("объединить «Вова» в «Володя»: замена в главах, одна запись, главы вместе", async () => {
    const vova = repo.entity({ name_ru: "Вова", name_ko: "보바", story_ids: ["s1"], description: "друг" });
    const volodya = repo.entity({ name_ru: "Володя", name_ko: "볼로댜", story_ids: ["s9"] });
    const r = await svc.merge(FAM, vova.id, volodya.id);

    expect(r.retranslate).toEqual(["s1", "s2"]);
    // #412: «Вова» остаётся скрытым прежним написанием «Володи» — в словаре одна запись
    expect(repo.rows.get(vova.id)).toEqual(expect.objectContaining({ same_as: volodya.id, source: "auto", story_ids: [] }));
    expect((await svc.list(FAM)).map((e) => e.name_ru)).toEqual(["Володя"]);
    expect(r.entity).toEqual(
      expect.objectContaining({ id: volodya.id, name_ru: "Володя", name_ko: "볼로댜", description: "друг", source: "family", story_ids: ["s9", "s1", "s2"] }),
    );
    expect(r.koFix).toEqual({ from: "보바", to: "볼로댜" });
    expect(repo.stories.get("s1")!.text_ru).toContain("С Володей");
  });

  it("#138: слово корё мар — правка KR меняет только словарь, корейские главы не трогает", async () => {
    repo.chapter("w1", { text_ru: "Аппади работал в колхозе.", text_ko: "아버지는 콜호스에서 일하셨다. 친구의 아버지도 왔다." });
    const word = repo.entity({ name_ru: "аппади", name_ko: "아버지", kind: "word", story_ids: ["w1"] });
    const r = await svc.edit(FAM, word.id, { name_ko: "아바이" });
    expect(r.koOnly).toEqual([]);
    expect(r.koFix).toBeNull();
    expect(repo.stories.get("w1")!.text_ko).toBe("아버지는 콜호스에서 일하셨다. 친구의 아버지도 왔다.");
    expect(repo.rows.get(word.id)).toEqual(expect.objectContaining({ name_ko: "아바이", source: "family" }));
    expect(outdated).not.toHaveBeenCalled();
  });

  it("#138: слово — правка RU по-прежнему во всех главах с новым переводом, но без koFix", async () => {
    repo.chapter("w2", { text_ru: "Мама варила кукси.", text_ko: "어머니가 국수를 끓이셨다." });
    const word = repo.entity({ name_ru: "кукси", name_ko: "국수", kind: "word" });
    const r = await svc.edit(FAM, word.id, { name_ru: "куксу", name_ko: "국시" });
    expect(r.retranslate).toEqual(["w2"]);
    expect(r.koFix).toBeNull();
    expect(repo.stories.get("w2")!.text_ru).toBe("Мама варила куксу.");
  });

  it("#138: объединение со словом — корейский текст глав не меняется", async () => {
    repo.chapter("w3", { text_ru: "Мама пела.", text_ko: "어머니가 노래했다." }); // слово только в корейском
    const a = repo.entity({ name_ru: "омани", name_ko: "어머니", kind: "word" });
    const b = repo.entity({ name_ru: "оммани", name_ko: "엄마", kind: "word" });
    const r = await svc.merge(FAM, a.id, b.id);
    expect(r.koFix).toBeNull();
    expect(repo.stories.get("w3")!.text_ko).toBe("어머니가 노래했다.");
  });

  it("список: люди → места → слова, по алфавиту", async () => {
    repo.entity({ name_ru: "кукси", kind: "word" });
    repo.entity({ name_ru: "Уштобе", kind: "place" });
    repo.entity({ name_ru: "Ерлан" });
    repo.entity({ name_ru: "Аня" });
    expect((await svc.list(FAM)).map((e) => e.name_ru)).toEqual(["Аня", "Ерлан", "Уштобе", "кукси"]);
  });
});

describe("#311 словарь имён: казахское написание (книга RU + KZ)", () => {
  it("правка name_kk → главы с этим именем переводим на казахский заново, остальные не трогаем", async () => {
    const drop = vi.fn(async (id: string) => void id);
    const kk = createEntityService({ repo, markBookOutdated: outdated, dropTranslations: drop });
    const vova = repo.entity({ name_ru: "Вова", name_ko: "보바", story_ids: ["s1"] });
    const r = await kk.edit(FAM, vova.id, { name_kk: "Вова" }, { kk: true });

    expect(r.retranslate).toEqual(["s1", "s2"]); // s3 — только части других слов, s4 — ещё собирается, x1 — другая семья
    expect(drop.mock.calls.map((c) => c[0])).toEqual(["s1", "s2"]);
    expect(repo.saves).toEqual([
      { id: "s1", patch: { status: "translating", error: null } },
      { id: "s2", patch: { status: "translating", error: null } },
    ]);
    expect(repo.stories.get("s1")!.text_ru).toBe("С Вовой мы жили на одной улице. Вовка — так его звала мать. У Вовы был ЗИЛ.");
    expect(r.entity).toEqual(expect.objectContaining({ name_kk: "Вова", source: "family" }));
    expect(r.koFix).toBeNull();
    expect(outdated).toHaveBeenCalledWith(FAM);
  });

  it("то же написание или слово — без перевода; новое RU — kk этих глав снимается вместе с остальным", async () => {
    const drop = vi.fn(async (id: string) => void id);
    const kk = createEntityService({ repo, markBookOutdated: outdated, dropTranslations: drop });
    const word = repo.entity({ name_ru: "Вова", kind: "word" });
    expect((await kk.edit(FAM, word.id, { name_kk: "Бова" }, { kk: true })).retranslate).toEqual([]);
    repo.rows.delete(word.id);

    const vova = repo.entity({ name_ru: "Вова", name_kk: "Вова" } as Parameters<typeof repo.entity>[0]);
    expect((await kk.edit(FAM, vova.id, { name_kk: "Вова" }, { kk: true })).retranslate).toEqual([]);
    expect(drop).not.toHaveBeenCalled();

    const r = await kk.edit(FAM, vova.id, { name_ru: "Володя" }, { kk: true });
    expect(r.retranslate).toEqual(["s1", "s2"]);
    expect(drop.mock.calls.map((c) => c[0])).toEqual(["s1", "s2"]);
  });

  it("без опции kk (RU + KR) name_kk не читается и не пишется, переводы kk не трогаем", async () => {
    const drop = vi.fn(async (id: string) => void id);
    const ko = createEntityService({ repo, markBookOutdated: outdated, dropTranslations: drop });
    const vova = repo.entity({ name_ru: "Вова", name_ko: "보바" });
    const r = await ko.edit(FAM, vova.id, { name_kk: "Вова" });
    expect(r.retranslate).toEqual([]);
    expect(r.entity).not.toHaveProperty("name_kk");
    const added = await ko.add(FAM, { name_ru: "Ерлан", name_kk: "Ерлан" });
    expect(added.entity).not.toHaveProperty("name_kk");
    await ko.edit(FAM, vova.id, { name_ru: "Володя" });
    expect(drop).not.toHaveBeenCalled();
  });

  it("объединение у RU + KZ: казахское написание остающейся записи, иначе — убранной", async () => {
    const kk = createEntityService({ repo, markBookOutdated: outdated, dropTranslations: async () => {} });
    const a = repo.entity({ name_ru: "Вова", name_kk: "Бова" } as Parameters<typeof repo.entity>[0]);
    const b = repo.entity({ name_ru: "Володя" });
    const r = await kk.merge(FAM, a.id, b.id, { kk: true });
    expect(r.entity).toEqual(expect.objectContaining({ name_ru: "Володя", name_kk: "Бова" }));
  });
});

// Тип Story должен содержать поля ChapterText — иначе репозиторий Supabase отдаст не то.
const _check: ChapterText = {} as Pick<Story, Exclude<keyof ChapterText, "original">>;
void _check;

describe("#412: прежнее написание не возвращается строкой", () => {
  it("правка имени: прежнее написание — скрытый псевдоним главной записи", async () => {
    const z = repo.entity({ name_ru: "Зейнеп қызы", story_ids: ["s1"] });
    const r = await svc.edit(FAM, z.id, { name_ru: "Зейнеп Касымкызы" });
    expect(r.entity).toEqual(expect.objectContaining({ name_ru: "Зейнеп Касымкызы", source: "family" }));
    const alias = [...repo.rows.values()].find((e) => e.name_ru === "Зейнеп қызы");
    expect(alias).toEqual(expect.objectContaining({ same_as: z.id, source: "auto", story_ids: [], kind: "person" }));
    expect((await svc.list(FAM)).map((e) => e.name_ru)).toEqual(["Зейнеп Касымкызы"]);
  });

  it("новое извлечение того же написания (шаг edit) — глава уходит главной записи, новой строки нет", async () => {
    const { mergeEntities } = await import("@/lib/pipeline/entities");
    const z = repo.entity({ name_ru: "Зейнеп қызы", story_ids: ["s1"] });
    await svc.edit(FAM, z.id, { name_ru: "Зейнеп Касымкызы" });
    const changes = mergeEntities(await repo.list(FAM), [{ kind: "person", name_ru: "Зейнеп қызы", description: null }], FAM, "s7");
    expect(changes.inserts).toEqual([]);
    expect(changes.updates).toEqual([{ id: z.id, patch: { story_ids: ["s1", "s7"] } }]);
  });

  it("регистр / ё — без псевдонима; вернули прежнее написание — псевдоним убран", async () => {
    const z = repo.entity({ name_ru: "Зейнеп қызы", story_ids: ["s1"] });
    await svc.edit(FAM, z.id, { name_ru: "Зейнеп Қызы" });
    expect(repo.rows.size).toBe(1);
    await svc.edit(FAM, z.id, { name_ru: "Зейнеп Касымкызы" });
    await svc.edit(FAM, z.id, { name_ru: "Зейнеп Қызы" });
    const names = [...repo.rows.values()].map((e) => `${e.name_ru}${e.same_as ? " →" : ""}`).sort();
    expect(names).toEqual(["Зейнеп Касымкызы →", "Зейнеп Қызы"]);
  });

  it("Р5е: запись удаляют — сначала сказать, кто теперь её человек; псевдоним остаётся — говорить не о чем", async () => {
    const moved: string[][] = [];
    const rod = createEntityService({ repo, markBookOutdated: outdated, personMerged: async (_f, from, into) => void moved.push([from, into, String((await repo.list(FAM)).some((e) => e.id === from))]) });
    const a = repo.entity({ name_ru: "Семён" });
    const b = repo.entity({ name_ru: "Семен" });
    await rod.merge(FAM, a.id, b.id);
    expect(moved).toEqual([[a.id, b.id, "true"]]);
    await rod.edit(FAM, b.id, { name_ru: "Семён Ильич" });
    const alias = (await repo.list(FAM)).find((e) => e.same_as === b.id)!;
    await rod.edit(FAM, b.id, { name_ru: "Семен" });
    expect(moved.slice(1)).toEqual([[alias.id, b.id, "true"]]);
    const c = repo.entity({ name_ru: "Сеня" });
    await rod.merge(FAM, c.id, b.id);
    expect(moved).toHaveLength(2);
  });

  it("имя — прежнее написание другой записи: понятный конфликт", async () => {
    const z = repo.entity({ name_ru: "Зейнеп қызы", story_ids: ["s1"] });
    const a = repo.entity({ name_ru: "Айжан", story_ids: ["s2"] });
    await svc.edit(FAM, z.id, { name_ru: "Зейнеп Касымкызы" });
    await expect(svc.edit(FAM, a.id, { name_ru: "Зейнеп қызы" })).rejects.toMatchObject({ code: "conflict", message: expect.stringContaining("прежнее написание «Зейнеп Касымкызы»") });
  });

  it("#414 п. 6: «Имя верное» — запись family без правки глав; псевдоним не подтверждается", async () => {
    const z = repo.entity({ name_ru: "Уштобе", kind: "place", story_ids: ["s2"] });
    const e = await svc.confirm(FAM, z.id);
    expect(e).toEqual(expect.objectContaining({ id: z.id, name_ru: "Уштобе", source: "family" }));
    expect(repo.saves).toEqual([]);
    expect(outdated).not.toHaveBeenCalled();
    const v = repo.entity({ name_ru: "Вова", story_ids: ["s1"] });
    await svc.edit(FAM, v.id, { name_ru: "Володя" });
    const alias = [...repo.rows.values()].find((x) => x.name_ru === "Вова")!;
    await expect(svc.confirm(FAM, alias.id)).rejects.toMatchObject({ code: "not_found" });
  });
});

// U3: находки Данила (staging, семья корё-сарам) — 4: корейское написание пересчитывается после правки; 5: правка не ломает падеж.
describe("U3: правка «Подпосьет» → «Посьет»", () => {
  beforeEach(() => {
    repo.chapter("p1", {
      title: "Родители",
      text_ru: "Родители из Подпосьета. Про Подпосьет мне омани рассказывала.",
      text_ko: "부모님은 퐛포시 출신이다.",
      facts: [{ type: "place", value: "Подпосьета" }],
    });
    repo.chapter("t1", { title: "Дорога", text_ru: "Нас в Товарнике привезли.", text_ko: "화물차" });
  });

  it("4: корейское «퐛포시» посчитано от ошибки — после правки RU становится написанием глоссария 포시에트", async () => {
    const e = repo.entity({ kind: "place", name_ru: "Подпосьет", name_ko: "퐛포시", story_ids: ["p1"] });
    const r = await svc.edit(FAM, e.id, { name_ru: "Посьет", name_ko: "퐛포시" }); // форма прислала прежнее KR
    expect(r.entity).toEqual(expect.objectContaining({ name_ru: "Посьет", name_ko: "포시에트" }));
    expect(r.koFix).toEqual({ from: "퐛포시", to: "포시에트" });
  });

  it("4: корейское, которое семья вписала сама, не трогаем; поменяла KR сама — её вариант", async () => {
    const mine = repo.entity({ kind: "place", name_ru: "Подпосьет", name_ko: "포셋", source: "family", story_ids: ["p1"] });
    expect((await svc.edit(FAM, mine.id, { name_ru: "Посьет" })).entity?.name_ko).toBe("포셋");
    const auto = repo.entity({ kind: "place", name_ru: "Кукуево", name_ko: "퐛포시" });
    expect((await svc.edit(FAM, auto.id, { name_ru: "Посьетка", name_ko: "포시예트카" })).entity?.name_ko).toBe("포시예트카");
  });

  it("5 (флаг book_assembler): прежнее написание в падеже — падеж сохраняется: «из Посьета», не «из Посьет»", async () => {
    const e = repo.entity({ kind: "place", name_ru: "Подпосьета", story_ids: ["p1"] });
    await svc.edit(FAM, e.id, { name_ru: "Посьет" }, { inflect: true });
    expect(repo.stories.get("p1")!.text_ru).toBe("Родители из Посьета. Про Посьет мне омани рассказывала.");
    const t = repo.entity({ kind: "place", name_ru: "Товарнике", story_ids: ["t1"] });
    await svc.edit(FAM, t.id, { name_ru: "Товарник" }, { inflect: true });
    expect(repo.stories.get("t1")!.text_ru).toBe("Нас в Товарнике привезли.");
  });

  it("5: без флага — как раньше (только точная форма)", async () => {
    const e = repo.entity({ kind: "place", name_ru: "Подпосьета", story_ids: ["p1"] });
    await svc.edit(FAM, e.id, { name_ru: "Посьет" });
    expect(repo.stories.get("p1")!.text_ru).toBe("Родители из Посьет. Про Подпосьет мне омани рассказывала.");
  });
});

describe("чат U (флаг name_spelling): правка написания — замена при показе, главы не трогаем", () => {
  type Row = Parameters<NonNullable<Parameters<typeof createEntityService>[0]["recordSpelling"]>>[1];
  let saved: Row[];
  let spelling: ReturnType<typeof createEntityService>;
  beforeEach(() => {
    saved = [];
    spelling = createEntityService({ repo, markBookOutdated: outdated, recordSpelling: async (_f, row) => (saved.push(row), true) });
  });

  it("RU и KR: замена сохранена, ни одна глава не переписана, перевода и «книга устарела» нет", async () => {
    const vova = repo.entity({ name_ru: "Вова", name_ko: "보바", story_ids: ["s1"] });
    const r = await spelling.edit(FAM, vova.id, { name_ru: "Володя", name_ko: "볼로댜" }, { spelling: true });
    expect(r).toEqual(expect.objectContaining({ retranslate: [], koOnly: [], koFix: null, spelled: true }));
    expect(saved).toEqual([{ from_ru: "Вова", to_ru: "Володя", from_ko: "보바", to_ko: "볼로댜", entity_id: vova.id, source: "names" }]);
    expect(repo.saves).toEqual([]);
    expect(outdated).not.toHaveBeenCalled();
    expect(repo.stories.get("s1")!.text_ru).toContain("С Вовой");
    // главы, где прежнее написание встречается, — в записи (s4 ещё собирается, x1 — другая семья)
    expect(repo.rows.get(vova.id)!.story_ids.sort()).toEqual(["s1", "s2"]);
    expect(repo.rows.get(vova.id)!).toEqual(expect.objectContaining({ name_ru: "Володя", name_ko: "볼로댜", source: "family" }));
    // #412: прежнее написание — псевдоним, как и без флага
    expect([...repo.rows.values()].some((e) => e.name_ru === "Вова" && e.same_as === vova.id)).toBe(true);
  });

  it("человек с ролью вместо имени («отец» → «Ким Ён Хо»): русское не заменяем — каждое «отец» в главах трогать нельзя", async () => {
    const dad = repo.entity({ name_ru: "отец" });
    const r = await spelling.edit(FAM, dad.id, { name_ru: "Ким Ён Хо" }, { spelling: true });
    expect(saved).toEqual([]);
    expect(r.spelled).toBeUndefined(); // ответ — просто «Сохранили»
    expect(r.retranslate).toEqual([]);
    expect(repo.saves).toEqual([]);
  });

  it("10 правок подряд — каждая сохраняется сразу, без пересборок и переводов", async () => {
    const names = ["Вова", "Аня", "Галя", "Ерлан", "Света", "Тимур", "Сауле", "Нюра", "Ким", "Пак"];
    const ids = names.map((n) => repo.entity({ name_ru: n }).id);
    for (const [i, id] of ids.entries()) {
      const r = await spelling.edit(FAM, id, { name_ru: `${names[i]}а-${i}` }, { spelling: true });
      expect(r.retranslate).toEqual([]);
    }
    expect(saved.map((s) => s.from_ru)).toEqual(names);
    expect(repo.saves).toEqual([]);
    expect(outdated).not.toHaveBeenCalled();
  });

  it("«Это тот же…»: замена «Вова → Володя» при показе, главы не трогаем", async () => {
    const vova = repo.entity({ name_ru: "Вова", name_ko: "보바" });
    const volodya = repo.entity({ name_ru: "Володя", name_ko: "볼로댜" });
    const r = await spelling.merge(FAM, vova.id, volodya.id, { spelling: true });
    expect(r).toEqual(expect.objectContaining({ retranslate: [], koOnly: [], spelled: true }));
    expect(saved).toEqual([{ from_ru: "Вова", to_ru: "Володя", from_ko: "보바", to_ko: "볼로댜", entity_id: volodya.id, source: "names" }]);
    expect(repo.saves).toEqual([]);
  });

  it("без опции spelling — как раньше (главы переписаны, замена не пишется)", async () => {
    const vova = repo.entity({ name_ru: "Вова", name_ko: "보바" });
    const r = await spelling.edit(FAM, vova.id, { name_ru: "Володя" });
    expect(r.retranslate).toEqual(["s1", "s2"]);
    expect(r.spelled).toBeUndefined();
    expect(saved).toEqual([]);
  });
});

// Л5b (#1375, флаг book_any_lang): переименование в словаре — и в оригиналах историй на языке рассказа, по правилам языка.
describe("словарь имён: история на языке рассказа", () => {
  let repo2: TestRepo;
  let saved: { id: string; lang: string; t: { title: string | null; text: string | null; quote: string | null } }[];
  const make = () =>
    createEntityService({
      repo: repo2,
      markBookOutdated: async () => {},
      dropTranslations: async () => {},
      saveOriginal: async (id, lang, t) => {
        saved.push({ id, lang, t });
        return true;
      },
    });
  beforeEach(() => {
    repo2 = new TestRepo();
    saved = [];
  });

  it("kk: все формы имени, переводы заново; русская глава — как раньше", async () => {
    repo2.chapter("kk1", { original: { lang: "kk", title: "Асан туралы", text: "Асанның үйі. Асанға хат. Асанов басқа.", quote: null } });
    repo2.chapter("ru1", { text_ru: "Асан пришёл, Асана ждали." });
    const e = repo2.entity({ name_ru: "Асан" });
    const r = await make().edit(FAM, e.id, { name_ru: "Әлібек" });
    expect(saved).toEqual([{ id: "kk1", lang: "kk", t: { title: "Әлібек туралы", text: "Әлібектің үйі. Әлібекке хат. Асанов басқа.", quote: null } }]);
    expect(r.retranslate.sort()).toEqual(["kk1", "ru1"]);
    expect(repo2.stories.get("ru1")!.text_ru).toBe("Әлібек пришёл, Әлібека ждали."); // русская глава — прежнее правило replaceRu
  });

  it("ko: корейское написание, 조사 по 받침", async () => {
    repo2.chapter("ko1", { original: { lang: "ko", title: null, text: "영숙이 왔다. 영숙은 웃었다.", quote: null } });
    const e = repo2.entity({ name_ru: "Ёнсук", name_ko: "영숙" });
    const r = await make().edit(FAM, e.id, { name_ko: "영수" });
    expect(saved[0]?.t.text).toBe("영수가 왔다. 영수는 웃었다.");
    expect(r.retranslate).toEqual(["ko1"]);
  });

  it("en: имя с 's; без совпадений — глава не трогается", async () => {
    repo2.chapter("en1", { original: { lang: "en", title: null, text: "Harold's dog met Harold.", quote: null } });
    repo2.chapter("en2", { original: { lang: "en", title: null, text: "No names here.", quote: null } });
    const e = repo2.entity({ name_ru: "Harold" });
    const r = await make().edit(FAM, e.id, { name_ru: "Harald" });
    expect(saved).toEqual([{ id: "en1", lang: "en", t: { title: null, text: "Harald's dog met Harald.", quote: null } }]);
    expect(r.retranslate).toEqual(["en1"]);
  });

  it("без saveOriginal оригинал не переписывается (как до Л5b)", async () => {
    repo2.chapter("uk1", { original: { lang: "uk", title: null, text: "Оксана і Оксани", quote: null } });
    const e = repo2.entity({ name_ru: "Оксана" });
    const r = await createEntityService({ repo: repo2, markBookOutdated: async () => {} }).edit(FAM, e.id, { name_ru: "Олеся" });
    expect(r.retranslate).toEqual([]);
  });
});
