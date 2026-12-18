// Л8b (#1388): сказка (по-русски) против истории книги без русского — имена латиницей и kk, сроки на языке рассказа.
import { describe, expect, it } from "vitest";
import { checkText, foreignNameKeys, lifeNumberSet, nameKey } from "./plan";

describe("сверка сказки с историей на языке рассказа", () => {
  it("ключ имени общий у латиницы и кириллицы", () => {
    for (const [a, b] of [["Harold", "Гарольд"], ["Smith", "Смит"], ["John", "Джон"], ["Mary", "Мэри"], ["Charles", "Чарльз"], ["Seitkali", "Сейітқали"]]) expect(nameKey(a!), `${a} / ${b}`).toBe(nameKey(b!));
    expect(nameKey("Harold")).not.toBe(nameKey("Мария"));
    expect(nameKey("Ли")).toBeNull(); // короткое — случайные совпадения
  });

  it("en: имя из английской истории в русской сказке — нарушение «real», как у русской истории", () => {
    const stories = [{ title: "The war", text_ru: "My father Harold Smith came home in spring. Then Harold built a house." }];
    const v = checkText(["Жил-был ёжик. Однажды Гарольд пришёл к реке."], { stories, heroes: [{ name: "Ёжик" }] });
    expect(v.map((x) => x.code)).toContain("real");
  });

  it("имя героя из плана и сказочные слова — не нарушение", () => {
    const stories = [{ title: "Home", text_ru: "Then Harold planted apple trees by the river." }];
    expect(checkText(["Жил-был ёжик Гарольд. Он любил яблоки."], { stories, heroes: [{ name: "Гарольд" }] })).toEqual([]);
    expect(checkText(["Жил-был ёжик. Однажды Ласточка прилетела."], { stories, heroes: [{ name: "Ёжик" }] })).toEqual([]);
  });

  it("kk: имя казахскими буквами сверяется тоже", () => {
    expect(foreignNameKeys([{ title: "Ауыл", text_ru: "Біздің ауылда Сейітқали ата тұрды." }]).has(nameKey("Сейткали")!)).toBe(true);
  });

  it("сроки на языке рассказа: «35 years», «35 жыл», «17 жасында», «35 років» — числа из жизни", () => {
    const life = lifeNumberSet([{ text_ru: "He worked there for 35 years." }, { text_ru: "Ол 17 жасында әскерге кетті." }, { text_ru: "Пропрацювала 42 роки." }]);
    expect([...life].sort()).toEqual([17, 35, 42]);
  });

  it("русская история — как раньше: ключи имён пусты, сроки те же", () => {
    expect(foreignNameKeys([{ title: "Дом", text_ru: "Отец Иван построил дом. Потом Иван ушёл на фронт." }]).size).toBe(0);
    expect([...lifeNumberSet([{ text_ru: "Прожили вместе сорок лет." }])]).toEqual([40]);
  });
});
