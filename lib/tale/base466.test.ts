// #466 общая база сказок: внуки из древа, только имена, «бабушка / дедушка», финал, карточка внешности, языки — и что
// с выключенными флагами little_story / tales_v2 сказка 1.0 не меняется (вход шага tale и промпт картинки байт в байт).
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
import { DEMO_STORIES } from "@/lib/book/pdf/demo";
import { getFamilyStore, MemoryFamilyStore } from "@/lib/db/access";
import { applyPlan, planTree } from "@/lib/tree/build";
import { bigFamily, BIG_STORYTELLER_ID } from "@/lib/tree/fixtures/big-family";
import { layoutTree } from "@/lib/tree/layout";
import type { Story } from "@/lib/types";
import {
  appearanceCard,
  dropFinale,
  elderWord,
  firstName,
  grandchildrenFromTree,
  joinNames,
  latin,
  looksFor,
  namesOnly,
  pickGrandchildren,
  taleStorytellerName,
  withAppearance,
} from "./base";
import { grantTaleAccess } from "./access";
import { getTaleView, illustratePage, translateTale, writeTale } from "./index";

const ENV = { ...process.env };
afterEach(() => {
  process.env = { ...ENV };
  vi.restoreAllMocks();
});

async function family(chapters: number, opts: { name?: string; gender?: "f" | "m"; langs?: { culture_packs: string[]; book_langs: ("ru" | "ko" | "kk")[] } } = {}) {
  const store = getFamilyStore() as MemoryFamilyStore;
  const { family, storyteller } = await store.createFamily({
    name: "Семья Ким",
    gift_date: null,
    contact: null,
    storyteller: { name: opts.name ?? "Ким Чер Су", name_ko: "김철수", birth_year: 1940, birth_place: "Уштобе" },
    photo: null,
    ...(opts.langs ? { langs: opts.langs } : {}),
  } as Parameters<MemoryFamilyStore["createFamily"]>[0]);
  if (opts.gender) store.storytellers.get(storyteller.id)!.gender = opts.gender; // #415: поле /start — главнее ответов
  for (let i = 0; i < chapters; i++) {
    const d = DEMO_STORIES[i % DEMO_STORIES.length]!;
    const story: Story = {
      ...d,
      id: crypto.randomUUID(),
      family_id: family.id,
      storyteller_id: storyteller.id,
      session_id: null,
      question_id: null,
      audio_url: null,
      duration_sec: 300,
      transcript: d.text_ru,
      facts: [],
      followups: [],
      error: null,
      updated_at: d.created_at,
    };
    store.stories.set(story.id, story);
  }
  return { id: family.id, stories: [...store.stories.values()].filter((s) => s.family_id === family.id) };
}

describe("только имена", () => {
  it.each([
    ["Ким Анна Петровна", "Анна"],
    ["Валентина Ивановна", "Валентина"],
    ["Ким Чер Су", "Чер Су"],
    ["Серік Жақыпұлы", "Серік"],
    ["Иванова Анна", "Анна"],
    ["Марина Иванова", "Марина"],
    ["Гүлнар", "Гүлнар"],
    ["Ли София Максимовна", "София"],
    ["Ахметжанов Нурсултан Бауыржанович", "Нурсултан"],
    ["Нұрланов Әлихан Нұрланұлы", "Әлихан"],
    ["Жақыпова Гүлнар Серікқызы", "Гүлнар"],
  ])("%s → %s", (full, first) => expect(firstName(full)).toBe(first));

  // #1739 (флаг tale_names): имя узнаём по списку имён, а не только по окончанию фамилии
  it.each([
    ["Белов Яков", "Белов", "Яков"],
    ["Белова Ева", "Белова", "Ева"],
    ["Лев Толстой", "Толстой", "Лев"],
    ["Гусев Лев", "Гусев", "Лев"],
    ["Гусев Константин", "Константин", "Константин"],
    ["Марина Ткач", "Ткач", "Марина"],
    ["Ткач Марина", "Ткач", "Марина"],
  ])("«%s»: без флага %s, с флагом %s", (full, was, now) => {
    expect(firstName(full)).toBe(was);
    expect(firstName(full, true)).toBe(now);
  });

  it.each(["Ким Анна Петровна", "Валентина Ивановна", "Ким Чер Су", "Серік Жақыпұлы", "Иванова Анна", "Марина Иванова", "Гүлнар", "Ли София Максимовна", "Нұрланов Әлихан Нұрланұлы", "Яков Львович", "Ли Ева", "Emma Brown", "김안나", ""])(
    "«%s»: флаг ничего не меняет",
    (full) => expect(firstName(full, true)).toBe(firstName(full)),
  );

  it("#1739: подстраховка в тексте убирает фамилию, а не имя", () => {
    expect(namesOnly("Внук Белов Яков нашёл камешек.", ["Белов Яков"], true)).toBe("Внук Яков нашёл камешек.");
  });

  it("подстраховка в тексте: отчества в любом падеже, фамилии рядом с именем, «(бабушка)»", () => {
    expect(namesOnly("Жила-была девочка Валентина Петровна. Все любили Валентину Петровну.")).toBe("Жила-была девочка Валентина. Все любили Валентину.");
    expect(namesOnly("Девочка Ким Анна пошла к реке, а Анна Ким вернулась.", ["Ким Анна Петровна"])).toBe("Девочка Анна пошла к реке, а Анна вернулась.");
    expect(namesOnly("Девочка Валентина (бабушка) пошла в школу.")).toBe("Девочка Валентина пошла в школу.");
    expect(namesOnly("Әлихан Нұрланұлы и Айгерим Серікқызы пошли в аул.")).toBe("Әлихан и Айгерим пошли в аул.");
    // обычные слова, имена и места не трогаем
    expect(namesOnly("Алина Сұлу смотрела, как Древняя река течёт.")).toBe("Алина Сұлу смотрела, как Древняя река течёт.");
    expect(namesOnly("В Уштобе было тепло, мама варила кукси.", ["Ким Чер Су"])).toBe("В Уштобе было тепло, мама варила кукси.");
  });

  it("обращение ко всем внукам", () => {
    expect(joinNames(["Алина"])).toBe("Алина");
    expect(joinNames(["Алина", "Тимур"])).toBe("Алина и Тимур");
    expect(joinNames(["Алина", "Тимур", "Сабина"])).toBe("Алина, Тимур и Сабина");
    expect(joinNames(["Әлихан", "Айгерим"], "kk")).toBe("Әлихан мен Айгерим");
  });
});

describe("внуки из древа (#459: рёбра TreeModel.edges)", () => {
  const src = bigFamily();
  let n = 0;
  const plan = planTree(src, () => `p${++n}`);
  const model = layoutTree(applyPlan(src, plan), plan.claims, BIG_STORYTELLER_ID);

  it("дети детей рассказчика и супруги — только имена, по году; племянники и правнуки — нет", () => {
    const gk = grandchildrenFromTree(model);
    expect(gk.map((g) => g.name)).toEqual(["София", "Даниил", "Милана"]);
    expect(gk.map((g) => g.gender)).toEqual(["f", "m", "f"]);
  });

  it("#474: имя хангылем из древа (name_ko) идёт к внуку — только имя; написания нет — null", () => {
    const withKo = { ...model, nodes: model.nodes.map((n) => (n.name === "София" || n.realName?.includes("София") ? { ...n, nameKo: "김소피아", realName: "Ким София" } : { ...n, nameKo: n.nameKo ?? null })) };
    const gk = grandchildrenFromTree(withKo);
    expect(gk.find((g) => g.name === "София")?.nameKo).toBe("소피아");
    expect(gk.find((g) => g.name === "Даниил")?.nameKo ?? null).toBeNull();
  });

  it("по умолчанию все отмечены; снятая галочка — по id, новые внуки — отмечены", () => {
    const gk = grandchildrenFromTree(model);
    expect(pickGrandchildren(gk, null)).toHaveLength(3);
    expect(pickGrandchildren(gk, [gk[1]!.id]).map((g) => g.name)).toEqual(["София", "Милана"]);
  });

  it("нет рассказчика на древе — пусто", () => {
    expect(grandchildrenFromTree({ ...model, viewer: null })).toEqual([]);
  });
});

describe("пол и финал", () => {
  it("бабушка / дедушка на языках книги; не знаем — null", () => {
    expect(elderWord("f")).toBe("бабушка");
    expect(elderWord("m", "kk")).toBe("ата");
    expect(elderWord("f", "ko")).toBe("할머니");
    expect(elderWord(null)).toBeNull();
    expect(taleStorytellerName("Ким Анна Петровна", "f")).toBe("Анна (бабушка)");
    expect(taleStorytellerName("Ким Чер Су", null)).toBe("Чер Су");
  });

  it("финал выключен — «эта девочка — твоя бабушка» уходит, остальное остаётся", () => {
    expect(dropFinale("Весной вся семья собирается за столом. Эта девочка — твоя бабушка!")).toBe("Весной вся семья собирается за столом.");
    expect(dropFinale("Теперь этот мальчик — твой дедушка. И он помнит всё, будто это было вчера.")).toBe("И он помнит всё, будто это было вчера.");
    // всё ушло бы — оставляем как было
    expect(dropFinale("Эта девочка — твоя бабушка.")).toBe("Эта девочка — твоя бабушка.");
  });
});

describe("карточка внешности", () => {
  it("пакет семьи → явная внешность; general — по фамилии / имени", () => {
    expect(looksFor(["general", "koryo"], "Ким Чер Су")).toBe("east_asian");
    expect(looksFor(["kz"], "Гүлнар")).toBe("central_asian");
    expect(looksFor(["general"], "Пак Ольга")).toBe("east_asian");
    expect(looksFor(["general"], "Серік Жақыпұлы")).toBe("central_asian");
    expect(looksFor(["general", "tr"], "Ali Gül")).toBe("anatolian"); // А5
    expect(looksFor(["koryo", "tr"], "Ким Ольга")).toBe("east_asian");
    expect(looksFor(["ua"], "Оксана Петренко")).toBe("eastern_european");
    expect(looksFor(null, "Иванова Анна")).toBe("eastern_european");
  });

  it("одна карточка: имя латиницей, пол, внуки, без текста на картинке; без карточки — промпт сцены как есть", () => {
    const card = appearanceCard({ storytellerName: "Ким Анна Петровна", gender: "f", packs: ["koryo"], grandchildren: [{ name: "Әлихан", gender: "m" }] });
    expect(card).toContain("Anna: as a little girl");
    expect(card).toContain("East Asian");
    expect(card).toContain("Alikhan (boy)");
    expect(card).toContain("No text");
    expect(card).not.toMatch(/[а-яё]/i);
    expect(latin("Әлихан")).toBe("Alikhan");
    expect(withAppearance("a boy by the river", card)).toBe(`${card}\n\nScene: a boy by the river`);
    expect(withAppearance("a boy by the river", undefined)).toBe("a boy by the river");
  });
});

describe("«История для самых маленьких» — база сказок у всех (2C-4: сказки 1.0 нет)", () => {
  it("имя без фамилии + пол, карточка внешности в каждой картинке, финал выключается, перевод — картинки общие", async () => {
    const { id } = await family(3, { name: "Ким Анна Петровна", gender: "f" });
    await grantTaleAccess(id, "little", "gift"); // #532: подарок открыт (книга целиком — lib/book/complete.test.ts)
    const { ai } = await import("@/lib/ai");
    const spy = vi.spyOn(ai, "run");
    const view = await writeTale(id, { childName: "Алиса", finale: false });
    const call = spy.mock.calls.find((c) => c[0] === "tale")!;
    // #470: пол и внуки — явными полями, а не в скобках имени
    expect(call[1]).toMatchObject({ storytellerName: "Анна", gender: "f", grandchildren: ["Алиса"], finale: false });
    expect(view.base?.finale).toBe(false);
    expect(view.base?.elder).toBe("бабушка");
    expect(view.base?.langs).toEqual(["ru", "ko"]);
    // заглушка tale.json кончается «Теперь этот мальчик — твой дедушка.» — финал выключен, фразы нет
    expect(view.pages.at(-1)!.text).not.toMatch(/твой дедушка/);
    for (const p of view.pages) expect(p.text).not.toMatch(/Петровн/);

    await illustratePage(id, 0);
    const ill = spy.mock.calls.find((c) => c[0] === "illustrate")!;
    expect((ill[1] as { prompt: string }).prompt).toMatch(/^Characters — draw them exactly the same on every page: Anna: as a little girl/);

    const ko = await translateTale(id, "ko");
    expect(ko.pages).toHaveLength(view.pages.length);
    const again = await getTaleView(id);
    expect(again.base?.texts.ko?.pages).toEqual(ko.pages);
    expect(again.illustrated).toBe(1); // перевод картинки не трогает
    await expect(translateTale(id, "kk")).rejects.toMatchObject({ code: "bad_lang" }); // казахского нет в книге
  });
});
