// Новый /start (флаг start_v2): название книги — подсказка из имени или фамилии рассказчика.
import { describe, expect, it } from "vitest";
import { baseOfPlural, defaultTitleIn, kkPlural, suggestBookTitle, surnameBase, surnamePlural } from "./start-title";

describe("подсказка названия книги", () => {
  it("фамилия → «Книга семьи …ых»", () => {
    expect(suggestBookTitle("Мария Иванова")).toBe("Книга семьи Ивановых");
    expect(suggestBookTitle("Иванов Пётр")).toBe("Книга семьи Ивановых");
    expect(suggestBookTitle("Валентин Петрович Сорокин")).toBe("Книга семьи Сорокиных");
    expect(suggestBookTitle("Сәуле Ахметова")).toBe("Книга семьи Ахметовых");
    expect(suggestBookTitle("Анна Ковальская")).toBe("Книга семьи Ковальских");
    expect(suggestBookTitle("бабушка Петрова")).toBe("Книга семьи Петровых");
  });

  it("фамилии корё-сарам не склоняются", () => {
    expect(suggestBookTitle("Ким Мария")).toBe("Книга семьи Ким");
    expect(suggestBookTitle("Мария Пак")).toBe("Книга семьи Пак");
  });

  it("без фамилии — как зовут в семье", () => {
    expect(suggestBookTitle("бабушка Галя")).toBe("Бабушка Галя — книга семьи");
    expect(suggestBookTitle("Ирина Сергеевна")).toBe("Ирина Сергеевна — книга семьи");
    expect(suggestBookTitle("Әжем Гүлнар")).toBe("Әжем Гүлнар — книга семьи");
    expect(suggestBookTitle("Дедушка Константин")).toBe("Дедушка Константин — книга семьи");
    expect(suggestBookTitle("Марина")).toBe("Марина — книга семьи");
    expect(suggestBookTitle("  ")).toBe("");
    expect(suggestBookTitle(undefined)).toBe("");
  });

  it("имена на -ин / -ина — не фамилии, отчества — тоже", () => {
    expect(surnamePlural("Галина")).toBeNull();
    expect(surnamePlural("Екатерина")).toBeNull();
    expect(surnamePlural("Ивановна")).toBeNull();
    expect(surnamePlural("Петрович")).toBeNull();
    expect(surnamePlural("Пушкин")).toBe("Пушкиных");
  });
});

// Л8b (A-06, #1399): заголовок по умолчанию — правилами основного языка книги, не языка интерфейса
describe("заголовок по умолчанию на пяти языках книги", () => {
  const cases: Record<"ru" | "kk" | "en" | "uk" | "ko", [string, string][]> = {
    ru: [["Айгүл Ахметова", "Книга семьи Ахметовых"], ["Ким Мария", "Книга семьи Ким"], ["Harold Smith", "Harold Smith — книга семьи"]],
    kk: [["Айгүл Ахметова", "Ахметовтар отбасы"], ["Ерлан Сейтқалиев", "Сейтқалиевтер отбасы"], ["Сәуле Ахметова", "Ахметовтар отбасы"], ["Ким Мария", "Ким отбасы"], ["Әжем Гүлнар", "Әжем Гүлнар — отбасы кітабы"]],
    en: [["Harold Smith", "The Smith Family"], ["Grandma Mary Jones", "The Jones Family"], ["Айгүл Ахметова", "Айгүл Ахметова: a family book"]],
    uk: [["Олена Петрова", "Родина Петрових"], ["Анна Ковальская", "Родина Ковальських"], ["Ким Мария", "Родина Ким"]],
    ko: [["Ким Мария", "김씨 가족"], ["Мария Пак", "박씨 가족"], ["Анна Иванова", "Анна Иванова — 가족의 책"]],
  };
  for (const [lang, list] of Object.entries(cases) as [keyof typeof cases, [string, string][]][]) {
    it(`${lang}: ${list.map(([, t]) => t).join(" · ")}`, () => {
      for (const [name, title] of list) expect(suggestBookTitle(name, lang)).toBe(title);
    });
  }
  it("без языка — как раньше (ru): байт в байт", () => {
    expect(suggestBookTitle("Мария Иванова")).toBe(suggestBookTitle("Мария Иванова", "ru"));
    expect(suggestBookTitle("бабушка Галя", "ru")).toBe("Бабушка Галя — книга семьи");
  });
  it("именительная форма фамилии и казахское множественное число", () => {
    expect(surnameBase("Ахметова")).toBe("Ахметов");
    expect(surnameBase("Ковальская")).toBe("Ковальский");
    expect(surnameBase("Галина")).toBeNull();
    expect(baseOfPlural("Ивановых")).toBe("Иванов");
    expect(["Ахметов", "Әлиев", "Пушкин", "Ли", "Сейтқали"].map(kkPlural)).toEqual(["Ахметовтар", "Әлиевтер", "Пушкиндер", "Лилер", "Сейтқалилер"]);
  });
  it("прежнее русское умолчание на обложке книги на другом языке — правилом её языка; своё название семьи не трогаем", () => {
    expect(defaultTitleIn("Книга семьи Ахметовых", "kk")).toBe("Ахметовтар отбасы");
    expect(defaultTitleIn("Книга семьи Ахметовых", "uk")).toBe("Родина Ахметових");
    expect(defaultTitleIn("Книга семьи Ким", "ko")).toBe("김씨 가족");
    expect(defaultTitleIn("Harold Smith — книга семьи", "en")).toBe("The Smith Family");
    expect(defaultTitleIn("Книга семьи Ахметовых", "ru")).toBe("Книга семьи Ахметовых");
    expect(defaultTitleIn("Наша история", "kk")).toBeNull();
    expect(defaultTitleIn("Книга семьи: Ким", "kk")).toBeNull(); // шаблон с двоеточием — titleIn, как раньше
  });
});
