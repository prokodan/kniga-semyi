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

// ТР1: турецкая книга — «<Фамилия> Ailesi»
describe("заголовок по умолчанию: турецкая книга", () => {
  it("латиница с турецкими буквами — как написана", () => {
    expect(suggestBookTitle("Ahmet Yılmaz", "tr")).toBe("Yılmaz Ailesi");
    expect(suggestBookTitle("Ayşe Öztürk", "tr")).toBe("Öztürk Ailesi");
    expect(suggestBookTitle("Babaanne Fatma Şahin", "tr")).toBe("Şahin Ailesi");
    expect(suggestBookTitle("Harold Smith", "tr")).toBe("Smith Ailesi");
  });
  it("кириллица — турецкой латиницей в именительной форме (İ с точкой)", () => {
    expect(suggestBookTitle("Айгүл Ахметова", "tr")).toBe("Ahmetov Ailesi");
    expect(suggestBookTitle("Мария Иванова", "tr")).toBe("İvanov Ailesi");
    expect(suggestBookTitle("Ерлан Сейтқалиев", "tr")).toBe("Seytkaliev Ailesi");
    expect(suggestBookTitle("Ким Мария", "tr")).toBe("Kim Ailesi");
    expect(defaultTitleIn("Книга семьи Ахметовых", "tr")).toBe("Ahmetov Ailesi");
  });
  it("нет фамилии — «<имя> — aile kitabı»", () => {
    expect(suggestBookTitle("Dede", "tr")).toBe("Dede — aile kitabı");
  });
  it("турецкая латиница не меняет английский заголовок: The … Family — только для ASCII-фамилии", () => {
    expect(suggestBookTitle("Ayşe Öztürk", "en")).toBe("Ayşe Öztürk: a family book");
    expect(suggestBookTitle("Harold Smith", "en")).toBe("The Smith Family");
  });
});

// [Л9a] #1434 (разрешена правка ru-пути, решение Данила 18.12): фамилии с казахской буквы распознаются на всех языках
describe("фамилии с казахской буквы", () => {
  const names = ["Сәуле Әлиева", "Ерлан Қасымов", "Айгүл Ұлықбекова", "Марат Өмаров", "Гүлнар Ғабитова", "Асан Үсенов", "Нұрлан Іргебаев", "Дана Һашимова"];
  it("ru: «Книга семьи …ых» вместо «<имя> — книга семьи»", () => {
    expect(names.map((n) => suggestBookTitle(n, "ru"))).toEqual([
      "Книга семьи Әлиевых", "Книга семьи Қасымовых", "Книга семьи Ұлықбековых", "Книга семьи Өмаровых",
      "Книга семьи Ғабитовых", "Книга семьи Үсеновых", "Книга семьи Іргебаевых", "Книга семьи Һашимовых",
    ]);
  });
  it("kk / uk: множественное число по правилам языка", () => {
    expect(suggestBookTitle("Сәуле Әлиева", "kk")).toBe("Әлиевтер отбасы");
    expect(suggestBookTitle("Ерлан Қасымов", "kk")).toBe("Қасымовтар отбасы");
    expect(suggestBookTitle("Айгүл Ұлықбекова", "kk")).toBe("Ұлықбековтар отбасы");
    expect(suggestBookTitle("Сәуле Әлиева", "uk")).toBe("Родина Әлиевих");
  });
  it("прежнее умолчание «Книга семьи Әлиевых» — на языке книги", () => {
    expect(defaultTitleIn("Книга семьи Әлиевых", "kk")).toBe("Әлиевтер отбасы");
    expect(defaultTitleIn("Книга семьи Қасымовых", "uk")).toBe("Родина Қасымових");
    expect(defaultTitleIn("Книга семьи Әлиевых", "ru")).toBe("Книга семьи Әлиевых");
  });
  it("казахские имена без фамилии — по-прежнему «<имя> — книга семьи»", () => {
    expect(suggestBookTitle("Әжем Гүлнар")).toBe("Әжем Гүлнар — книга семьи");
    expect(suggestBookTitle("Әже Күләш", "kk")).toBe("Әже Күләш — отбасы кітабы");
  });
});
