// Новый /start (флаг start_v2): название книги — подсказка из имени или фамилии рассказчика.
import { describe, expect, it } from "vitest";
import { suggestBookTitle, surnamePlural } from "./start-title";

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
