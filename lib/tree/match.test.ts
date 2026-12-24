// Р3а (ROD.md §3.5): нормализация имён на шести языках и баллы. Имена вымышленные.
import { describe, expect, it } from "vitest";
import { ASK_FROM, askWithoutYear, looksGiven, matchNames, parseName, scoreMatch, sureName, type MatchPerson, type NameMatch } from "./match";

const P = (names: string | string[], o: Partial<MatchPerson> = {}): MatchPerson => ({ names: [names].flat(), ko: [], gender: null, birthYears: [], ...o });
const cmp = (a: string, b: string, g: "f" | "m" | null = null) => {
  const r = matchNames(P(a), P(b), g);
  expect(matchNames(P(b), P(a), g), `${b} ↔ ${a}`).toBe(r); // порядок книг не важен
  return r;
};

describe("имена: одно и то же имя", () => {
  it.each<[string, string, string]>([
    ["ru: регистр, ё, дефис и пробелы", "Тян  Анна-Мария", "ТЯН Анна Мария"],
    ["ru: ё → е", "Семёнов Фёдор", "Семенов Федор"],
    ["ru: порядок слов", "Цой Николай Петрович", "Николай Петрович Цой"],
    ["ru: отчества в одной книге нет", "Цой Николай Петрович", "Николай Цой"],
    ["ru: без фамилии, но с отчеством", "Мария Сергеевна", "мария сергеевна"],
    ["ru: пояснения в скобках и родство", "тётя Ким Анна (мамина сестра)", "Ким Анна"],
    ["kk: казахские буквы", "Ахметов Әлихан", "Ахметов Алихан"],
    ["kk: казахские буквы, все", "Қуанышев Өмірғали", "Куанышев Омиргали"],
    ["kk: «-ұлы» — отчество", "Серік Жақыпұлы Нұрланов", "Нурланов Серик"],
    ["kk: «қызы» отдельным словом", "Нұрланова Гүлнар Жақып қызы", "Нурланова Гулнар"],
    ["uk: і, ї, є, ґ, апостроф", "Коваленко Мар'яна", "Коваленко Маряна"],
    ["uk: Сергій = Сергий", "Шевченко Сергій", "Шевченко Сергий"],
    ["корё-сарам: слитно и раздельно", "Ким Чер Су", "Ким Черсу"],
    ["корё-сарам: дефис", "Ким Чер-Су", "Черсу Ким"],
    ["en: транслитерация, Y / I / J", "Tsoy Yulia", "Цой Юлия"],
    ["en: KH / H", "Khan Mikhail", "Хан Михаил"],
    ["en: двойные согласные", "Kim Ana", "Ким Анна"],
    ["en: Ye", "Yekaterina Kim", "Ким Екатерина"],
    ["en: x", "Alexey Kim", "Ким Алексей"],
    ["tr: ş, ı, турецкий регистр", "AYŞE YILMAZ", "Ayşe Yılmaz"],
    ["tr: без диакритики", "Ayşe Yılmaz", "Ayse Yilmaz"],
    ["tr: с русским написанием", "Ayşe Yılmaz", "Айше Йылмаз"],
    ["tr: İ", "İsmail Öztürk", "Ismail Ozturk"],
  ])("%s", (_t, a, b) => {
    expect(cmp(a, b)).toBe("full");
  });

  it("ko: хангыль — точное совпадение без пробелов; русские имена разные — не решает", () => {
    const m = (a: string, b: string, ru = "Чой Анна") => matchNames(P("Цой Анна", { ko: [a] }), P(ru, { ko: [b] }));
    expect(m("최 안나", "최안나")).toBe("full");
    expect(m("최 안나", "최 한나")).toBe("close");
    expect(m("최 안나", "최 안나", "Цой Нина")).toBeNull();
    expect(matchNames(P([], { ko: ["김 안나"] }), P([], { ko: ["김안나"] }))).toBe("full");
  });

  it("прежнее написание, которое семья поправила, — тоже имя человека", () => {
    expect(matchNames(P(["Ким Владимир", "Ким Вова"]), P("Ким Вова"))).toBe("full");
  });
});

describe("имена: похожи, но не одно", () => {
  it.each<[string, string, string, NameMatch]>([
    ["вариант фамилии Цой / Чой", "Цой Анна", "Чой Анна", "close"],
    ["вариант фамилии Цой / Цхай / Choi", "Цхай Анна", "Anna Choi", "close"],
    ["то же отчество, фамилии нет", "Пак Мария Сергеевна", "Мария Сергеевна", "close"],
    ["только имя", "Анна", "Анна", "given"],
    ["имя и полное имя", "Анна", "Ким Анна Петровна", "given"],
    ["разные фамилии, отчеств нет", "Ким Анна", "Тен Анна", "given"],
    ["разные отчества", "Цой Николай Петрович", "Цой Николай Иванович", null],
    ["разные имена одной фамилии", "Тян Герасим", "Тян Платон", null],
    ["общая фамилия без окончания", "Серик Айдар", "Серик Динара", null],
    ["родство — не имя", "отец", "отец", null],
    ["родство — не имя: мама", "Мама", "Ким Анна", null],
  ])("%s", (_t, a, b, want) => {
    expect(cmp(a, b)).toBe(want);
  });

  it("девичья фамилия: женщина с тем же отчеством — близко, мужчина с другой фамилией — другой человек", () => {
    expect(cmp("Ким Анна Петровна", "Тен Анна Петровна", "f")).toBe("close");
    expect(cmp("Ким Пётр Петрович", "Тен Пётр Петрович", "m")).toBeNull();
    expect(cmp("Ким Пётр", "Тен Пётр", "m")).toBeNull();
  });

  it("разное отчество не перевешивает ни прежнее написание, ни хангыль", () => {
    const a = P(["Цой Николай Петрович", "Цой Николай"], { ko: ["최 니콜라이"] });
    expect(matchNames(a, P(["Цой Николай Иванович", "Цой Николай"], { ko: ["최 니콜라이"] }))).toBeNull();
  });

  it("части имени: фамилия корё-сарам, имя с похожим на фамилию окончанием", () => {
    expect(parseName("Огай Нелли")).toMatchObject({ given: ["neli"], surname: ["ogai"], unsure: false });
    expect(parseName("Марина Светлова")).toMatchObject({ given: ["marina"], surname: ["svetlova"] });
    expect(parseName("Лев Ковалёв")).toMatchObject({ given: ["lev"], surname: ["kovalev"] });
  });
});

describe("баллы", () => {
  const [m, f] = ["m", "f"] as const;
  it("дедушка и его брат: с годом — 6 и 5 баллов, вопрос; без года — 4, общий порог молчит (о рассказчике спросит askWithoutYear)", () => {
    const a = P("Тян Герасим", { gender: m, birthYears: [1938] });
    expect(scoreMatch(a, P("Тян Герасим", { gender: m, birthYears: [1938] }))).toMatchObject({ points: 6, ask: true });
    expect(scoreMatch(a, P("Герасим Тян", { gender: m, birthYears: [1939] }))).toMatchObject({ points: 5, ask: true });
    expect(scoreMatch(a, P("Тян Герасим", { gender: m }))).toMatchObject({ points: 4, ask: false });
    expect(scoreMatch(a, P("Тян Герасим", { gender: m, birthYears: [1944] }))).toMatchObject({ points: 4, ask: false });
  });

  it("совпало только имя — не спрашиваем: пол и год не помогают; связанные родители помогают", () => {
    const [a, b] = [P("Алина", { gender: f, birthYears: [2010] }), P("Алина", { gender: f, birthYears: [2010] })];
    expect(scoreMatch(a, b)).toMatchObject({ points: 4, ask: false });
    expect(scoreMatch(a, b, { parents: true })).toMatchObject({ points: 7, ask: true });
  });

  it("имени нет — не спрашиваем, даже если вся родня связана", () => {
    expect(scoreMatch(P("сын", { gender: m }), P("Тян Артём", { gender: m }), { parents: true, spouse: true, children: true })).toMatchObject({ name: null, ask: false });
  });

  it("пол противоречит — ни вопроса, ни автосвязи; годы дальше десяти лет — автосвязи нет", () => {
    const clash = scoreMatch(P("Ким Саша", { gender: m, birthYears: [1950] }), P("Ким Саша", { gender: f, birthYears: [1950] }), { parents: true });
    expect([clash.ask, sureName(clash)]).toEqual([false, false]);
    const far = scoreMatch(P("Ким Пётр", { birthYears: [1950] }), P("Ким Пётр", { birthYears: [1961] }));
    expect(sureName(far)).toBe(false);
    expect(sureName(scoreMatch(P("Ким Пётр", { birthYears: [1950] }), P("Ким Пётр", { birthYears: [1960] })))).toBe(true);
    expect(sureName(scoreMatch(P("Цой Пётр"), P("Чой Пётр")))).toBe(false);
  });

  it("порог — как в ROD.md §3.5", () => expect(ASK_FROM).toBe(5));

  describe("И4: рассказчик назван в другой книге, года нет", () => {
    const asks = (a: MatchPerson, b: MatchPerson) => {
      const r = askWithoutYear(a, b, scoreMatch(a, b));
      expect(askWithoutYear(b, a, scoreMatch(b, a))).toBe(r);
      return r;
    };
    it.each([
      ["Тян Герасим", "Герасим Тян"],
      ["Цой Николай Петрович", "Николай Цой"],
      ["Нурлан Серик", "Серік Нұрлан"],
      ["Ахметов Әлихан", "Алихан Ахметов"],
      ["Emma Brown", "Brown Emma"],
      ["Ayşe Yılmaz", "Yılmaz Ayşe"],
    ])("%s = %s: полное имя с фамилией — спрашиваем", (a, b) => {
      expect(asks(P(a, { gender: f, birthYears: [1940] }), P(b, { gender: f }))).toBe(true);
      expect(asks(P(a, { gender: f }), P(b, { gender: f }))).toBe(true);
    });
    it.each([
      ["только имя", "Герасим", "Герасим"],
      ["у одного только имя", "Тян Герасим", "Герасим"],
      ["имя и отчество без фамилии", "Мария Сергеевна", "Мария Сергеевна"],
      ["корейское имя без фамилии", "Чер Су", "Чер Су"],
      ["обращение — не фамилия", "Ayşe Hanım", "Ayşe Hanım"],
      ["фамилия — вариант", "Цой Пётр", "Чой Пётр"],
      ["фамилия другая", "Цой Нина", "Пак Нина"],
    ])("%s — не спрашиваем", (_, a, b) => expect(asks(P(a, { gender: f, birthYears: [1940] }), P(b, { gender: f }))).toBe(false));
    it("пол не известен или другой, годы есть и расходятся — не спрашиваем", () => {
      const a = P("Тян Герасим", { gender: m, birthYears: [1938] });
      expect(asks(a, P("Тян Герасим"))).toBe(false);
      expect(asks(a, P("Тян Герасим", { gender: f }))).toBe(false);
      expect(asks(a, P("Тян Герасим", { gender: m, birthYears: [1944] }))).toBe(false);
    });
  });

  it("имена, похожие на фамилию", () => {
    for (const w of ["Яков", "Лев", "Ева", "марина", "Константин", "Тұрсын"]) expect(looksGiven(w), w).toBe(true);
    for (const w of ["Белов", "Белова", "Ильина", "Анна"]) expect(looksGiven(w), w).toBe(false);
  });
});

// [И-контроль] «Только имя без фамилии — не задавать» (решение Данила 22.12): обращение и второе имя — не фамилия
describe("имя без фамилии: обращение, двойное имя", () => {
  const ask = (a: string, b = a, gender: "f" | "m" = "f") => {
    const [x, y] = [P(a, { gender, birthYears: [1940] }), P(b, { gender })];
    return askWithoutYear(x, y, scoreMatch(x, y));
  };
  it.each(["Баба Нюра", "тётка Глаша", "дід Панас", "тітка Оксана", "Aunt Mary", "Uncle Bob", "Granny Rose", "Prof. Ahmet", "Ayşe teyze", "Hasan amca", "FATMA HALA", "Ayşe Hanım", "Ерлан мырза", "Гүлнар әпке"])(
    "«%s» — обращение и имя: не спрашиваем",
    (name) => {
      expect(parseName(name)).toMatchObject({ size: 1, surname: null });
      expect(ask(name)).toBe(false);
    },
  );
  it.each(["Анна Мария", "Mary Jane", "Mehmet Ali", "Ali Rıza", "Fatma Nur", "Мария старшая", "Анна Петровна"])("«%s» — фамилии нет: не спрашиваем", (name) => expect(ask(name)).toBe(false));
  it.each([["Баба Нюра Рогова", "Рогова Нюра"], ["Aunt Mary Smith", "Mary Smith"], ["Mehmet Ali Yılmaz", "Mehmet Ali Yılmaz"], ["Emma Brown", "Emma Brown"], ["Hala Ahmed", "Hala Ahmed"], ["Нина Ивановна Петрова", "Петрова Нина"], ["Abdullah Gül", "Abdullah Gül"]])(
    "«%s» и «%s» — имя и фамилия: спрашиваем",
    (a, b) => expect(ask(a, b)).toBe(true),
  );
  it("обращение само — не имя; одно имя с годом — всё ещё только имя; старший и младший — не один человек", () => {
    expect(cmp("баба", "баба")).toBe("given");
    expect(cmp("Баба Нюра", "Баба Глаша")).toBeNull();
    const nura = P("Баба Нюра", { gender: "f", birthYears: [1938] });
    expect(scoreMatch(nura, nura)).toMatchObject({ name: "given", ask: false });
    expect(sureName(scoreMatch(nura, nura))).toBe(false);
    expect(cmp("Рогов Захар старший", "Рогов Захар младший")).not.toBe("full");
  });
});
