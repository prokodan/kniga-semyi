// Л3b (#1317, #1327, флаг interview_lang_full): проверки движка видят уточнения и рассказ на kk / ko / en / uk —
// не спрашивать год и место рождения из анкеты, не спрашивать имя близкого моделью, «тема уже звучала».
import { describe, expect, it } from "vitest";
import { anketaOf, asksAnketa } from "./anketa";
import { createQuestionBank } from "./bank";
import { asksName, asksPlace, topicCues } from "./spine";

const A = anketaOf({ birthYear: 1946, birthPlace: "Уштобе" });

describe("Л3b #1317: анкета — год и место рождения на 5 языках", () => {
  it("год рождения — спрашивать нельзя", () => {
    for (const t of [
      "В каком году вы родились?",
      "In what year were you born?",
      "When were you born?",
      "У якому році ви народилися?",
      "Сіз қай жылы туғансыз?",
      "몇 년도에 태어나셨어요?",
    ])
      expect(asksAnketa(t, A), t).toBe(true);
  });

  it("место рождения — спрашивать нельзя", () => {
    for (const t of ["Где вы родились?", "Where were you born?", "Де ви народилися?", "Сіз қай жерде тудыңыз?", "어디에서 태어나셨어요?"])
      expect(asksAnketa(t, A), t).toBe(true);
  });

  it("на вопросе о рождении любой год — год рождения; на другом вопросе обычный год можно", () => {
    for (const t of ["What year was that?", "Якого року це було?", "Бұл қай жылы болды?", "그게 몇 년이었어요?"]) {
      expect(asksAnketa(t, A, "roots-01"), t).toBe(true);
      expect(asksAnketa(t, A, "work-01"), t).toBe(false);
    }
  });

  it("обычные уточнения и анкета без данных — не срабатывает", () => {
    for (const t of ["What did your mother cook on holidays?", "Що вам найбільше запам'яталося?", "Анаңыз не пісіретін еді?", "어머니는 어떤 분이셨어요?"])
      expect(asksAnketa(t, A), t).toBe(false);
    expect(asksAnketa("When were you born?", anketaOf(null))).toBe(false);
  });
});

describe("Л3b #1317: имя близкого спрашивает правило имён, а не модель — на 5 языках", () => {
  it("вопрос об имени узнаётся", () => {
    for (const t of ["А как её звали?", "What was her name?", "What was your father's name?", "Як її звали?", "Оның аты кім еді?", "성함이 어떻게 되셨어요?", "어머니 이름이 뭐였어요?"])
      expect(asksName(t), t).toBe(true);
  });
  it("обычное уточнение — не вопрос об имени", () => {
    for (const t of ["What do you remember about her?", "Що ви пам'ятаєте про неї?", "Ол туралы не есіңізде?", "그분에 대해 뭐가 기억나세요?"])
      expect(asksName(t), t).toBe(false);
  });
  it("шаблон про место — тоже на 5 языках", () => {
    for (const t of ["А где это было — какое это было место?", "Where was that?", "Де це було?", "Бұл қай жерде болды?", "거기가 어디였어요?"]) expect(asksPlace(t), t).toBe(true);
    expect(asksPlace("What happened next?")).toBe(false);
  });
});

describe("Л3b #1327: «тема уже звучала» — по-английски и по-украински", () => {
  const topics = (t: string) => topicCues(t).map((c) => c.topic);
  it("война, девяностые, армия, депортация", () => {
    expect(topics("My father came back from the war in 1946.")).toContain("war");
    expect(topics("Батько повернувся з війни без ноги.")).toContain("war");
    expect(topics("In the nineties we sold things at the market.")).toContain("nineties");
    expect(topics("У дев’яності роки ми торгували на базарі.")).toContain("nineties");
    expect(topics("He served in the army in Siberia.")).toContain("army");
    expect(topics("Він служив в армії два роки.")).toContain("army");
    expect(topics("They were deported in cattle cars.")).toContain("deportation_1937");
  });
  it("другая война и обычные слова — не Великая Отечественная", () => {
    expect(topics("My uncle fought in Afghanistan, the war was terrible.")).not.toContain("war");
    expect(topics("We went to the front door and waited.")).not.toContain("war");
    expect(topics("We lived near the river and fished every day.")).toEqual([]);
  });
});

describe("Л3b #1327: название раздела на всех языках интерфейса", () => {
  it("bank.blockTitle — ru, ko, kk, en, uk, tr", () => {
    const b = createQuestionBank();
    expect(b.blockTitle("childhood")).toEqual({ ru: "Детство", ko: "어린 시절", kk: "Балалық шақ", en: "Childhood", uk: "Дитинство", tr: "Çocukluk" });
  });
});
