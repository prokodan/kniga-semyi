// [И1] #1697: чьё это родство — о самом рассказчике или о другом. Все ответы и имена вымышлены. Чистые правила, без ИИ.
import { describe, expect, it } from "vitest";
import { foreignTouch, kinClaims, kinNames, ownSlots } from "./multi";
import { childrenFrom, ownChildrenFrom } from "./spine";

describe("чьё имя: «отец мужа Иван» — не муж, «сестра мамы Галя» — не мама", () => {
  it.each([
    // [ответ, своё, чужое]
    ["Отец мужа Иван Петрович был строгий.", {}, ["Иван Петрович"]],
    ["Отца мужа звали Иван.", {}, ["Иван"]],
    ["Сестра мамы Галя приехала к нам.", {}, ["Галя"]],
    ["Мамина сестра Галя жила рядом.", {}, ["Галя"]],
    ["Жена брата Валя пекла хлеб.", {}, ["Валя"]],
    ["Мать моего мужа звали Анна Кирилловна.", {}, ["Анна Кирилловна"]],
    ["У сестры муж Пётр работал в шахте.", {}, ["Пётр"]],
    ["Его отец Степан был кузнец.", {}, ["Степан"]],
    ["Баба Аня, мама мужа, жила с нами.", {}, ["Аня"]],
    ["Маму звали Вера, а сестру мамы звали Галя.", { R3: ["Вера"] }, ["Галя"]],
    ["Мужа звали Сергей, а отца мужа — Иван.", { L1: ["Сергей"] }, ["Иван"]],
    ["Мой муж Сергей работал шофёром.", { L1: ["Сергей"] }, []],
    ["Мама моей мамы Прасковья растила нас.", { R5: ["Прасковья"] }, []],
    // казахский
    ["Күйеуімнің әкесі Ерлан болған.", {}, ["Ерлан"]],
    ["Анамның сіңлісі Гүлнар келді.", {}, ["Гүлнар"]],
    ["Анамның аты Сәуле.", { R3: ["Сәуле"] }, []],
    // английский
    ["My husband's father Ivan was strict.", {}, ["Ivan"]],
    ["My mother's sister Helen came to live with us.", {}, ["Helen"]],
    ["Father of my husband, Ivan, was strict.", {}, ["Ivan"]],
    ["My mother in law Olga was kind.", {}, ["Olga"]],
    ["Galya's husband Ivan drank.", {}, ["Ivan"]],
    ["My husband Peter was a miner.", { L1: ["Peter"] }, []],
    // турецкий
    ["Kocamın babası Mehmet çok sertti.", {}, ["Mehmet"]],
    ["Annemin kardeşi Ayşe geldi.", {}, ["Ayşe"]],
    ["Kocamın adı Hasan.", { L1: ["Hasan"] }, []],
    // корейский
    ["어머니의 언니 이름은 영희였어요.", {}, ["영희"]],
    ["어머니 이름은 순자였어요.", { R3: ["순자"] }, []],
    // украинский
    ["Батько чоловіка Іван був суворий.", {}, ["Іван"]],
    ["Сестра мами Галя жила з нами.", {}, ["Галя"]],
    ["Мій чоловік Петро був шофер.", { L1: ["Петро"] }, []],
  ] as [string, Record<string, string[]>, string[]][])("%s", (text, own, others) => {
    expect(kinClaims(text)).toEqual({ own, others });
  });

  it("прежний разбор (флаг выключен) не меняется: ошибка #1697 на месте", () => {
    expect(kinNames("Отец мужа Иван Петрович был строгий.")).toEqual({ L1: ["Иван Петрович"] });
    expect(kinNames("Сестра мамы Галя приехала.")).toEqual({ R3: ["Галя"] });
  });

  it("слот от модели: чужое имя не проходит, своё и слоты не про имя — как есть; без флага — тот же массив", () => {
    const said = "Отец мужа Иван был строгий, а муж Сергей добрый.";
    const slots = [{ id: "L1.name", value: "Иван" }, { id: "R4.name", value: "Иван" }, { id: "R4.work", value: "кузнец" }, { id: "L2.names", value: "Аня, Иван" }];
    expect(ownSlots({ own_kin: 1 }, slots, said)).toEqual([{ id: "R4.work", value: "кузнец" }, { id: "L2.names", value: "Аня" }]);
    expect(ownSlots({ own_kin: 1 }, [{ id: "L1.name", value: "Сергей" }], said)).toEqual([{ id: "L1.name", value: "Сергей" }]);
    expect(ownSlots({}, slots, said)).toBe(slots);
  });

  it("«об этом уже рассказано»: кусок о чужом человеке — не о своём", () => {
    const foreign: [string, string][] = [["R4", "Отец мужа был сапожник"], ["R3", "сестра мамы пекла пироги"], ["L2", "дети сестры росли с нами"], ["R4", "My husband's father was a miner"], ["R4", "күйеуімнің әкесі ұста болған"], ["R4", "kocamın babası ustaydı"], ["R4", "남편의 아버지는 목수였어요"], ["R4", "батько чоловіка був коваль"]];
    for (const [item, cue] of foreign) expect(foreignTouch({ item, cue }), cue).toBe(true);
    const own: [string, string][] = [["R4", "Папа был сапожник"], ["R4", "отец мужа и мой отец дружили"], ["L1", "познакомились на свадьбе сестры"], ["R5", "мама мамы растила нас"], ["H6", "отец мужа воевал"], ["R4", "아버지는 목수였어요"], ["L1", "увидел Галю"]];
    for (const [item, cue] of own) expect(foreignTouch({ item, cue }), cue).toBe(false);
  });
});

describe("«детей нет» — только о самом рассказчике", () => {
  const NONE = { none: true, one: false, has: false };
  const NOTHING = { none: false, one: false, has: false };

  it.each([
    "Детей у нас не было.", "У нас, к сожалению, детей не было.", "Мы бездетные.", "Мы жили вдвоём, детей не было.", "Муж умер рано, детей у нас не было.",
    "Біздің балаларымыз болған жоқ.", "Бала көрмедік.", "우리는 아이가 없었어요.", "We never had children.", "My husband and I had no children.",
    "Дітей у нас не було.", "Çocuğumuz olmadı.",
  ])("о себе — на любом вопросе: %s", (t) => {
    expect(ownChildrenFrom(t, false)).toEqual(NONE);
    expect(ownChildrenFrom(t, true)).toEqual(NONE);
  });

  it.each(["Детей нет.", "Детей не было, бог не дал.", "Муж умер рано, детей не было.", "자식이 없어요."])("без «у нас» — только в ответе на вопрос о детях: %s", (t) => {
    expect(ownChildrenFrom(t, true)).toEqual(NONE);
    expect(ownChildrenFrom(t, false)).toEqual(NOTHING);
  });

  it.each([
    "У сестры детей не было.", "У меня был старший брат. У брата детей не было.", "У меня была сестра, детей у неё не было.", "У сестры Гали жизнь не сложилась. Детей не было.",
    "У Гали детей не было.", "Тётя у меня бездетная была.", "Соседка наша бездетная.", "У мужа детей не было.", "«У меня детей нет», — говорила тётя.",
    // не о людях или не навсегда — сомневаемся, вопрос прозвучит
    "У нас в деревне детей не было.", "Долго не было детей.", "Больше детей у нас не было.", "Детей у нас тогда ещё не было.", "Детей у нас не было?",
    "Әпкемнің баласы болмады.", "Ауылда бала болған жоқ.", "언니는 아이가 없었어요.", "우리 언니는 아이가 없었어요.", "우리 마을에는 아이가 없었어요.", "남편은 아이가 없었어요.",
    "My sister had no children.", "Anna had no children.", "There were no children in the village school.", "We didn't have children yet.",
    "У сестри дітей не було.", "У селі дітей не було.", "Ablamın çocuğu olmadı.", "Bizim köyde çocuk yoktu.", "Kocamın çocuğu yoktu.",
  ])("не о себе или не ясно — ничего не решаем: %s", (t) => {
    expect(ownChildrenFrom(t, true)).toEqual(NOTHING);
    expect(ownChildrenFrom(t, false)).toEqual(NOTHING);
  });

  it.each([
    "У нас двое детей. А у сестры детей не было.", "У нас двое детей, а у сестры детей не было.", "У нас долго не было детей, потом родился сын.",
    "Детей у нас нет, а мой сын Коля приёмный.", "Біздің үш баламыз болды.", "우리는 아이가 셋이었어요.", "We had three children.", "У нас було троє дітей.", "İki çocuğumuz var.",
  ])("свои дети есть: %s", (t) => {
    expect(ownChildrenFrom(t, false)).toEqual({ none: false, one: false, has: true });
  });

  it("один ребёнок — тоже только свой", () => {
    expect(ownChildrenFrom("У меня один сын.", false).one).toBe(true);
    expect(ownChildrenFrom("У брата один сын.", true)).toEqual(NOTHING);
    expect(ownChildrenFrom("Отец мой был единственный сын.", true)).toEqual(NOTHING);
  });

  it("прежний разбор (флаг выключен) не меняется: ошибка #1697 на месте", () => {
    expect(childrenFrom("У меня был старший брат. У брата детей не было.", false)).toBe("none");
    expect(childrenFrom("У нас двое детей. А у сестры детей не было.", false)).toBe("none");
  });
});
