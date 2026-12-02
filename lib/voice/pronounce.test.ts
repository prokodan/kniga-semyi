import { describe, expect, it } from "vitest";
import { acceptSay, hasKazakhLetters, KK_TO_RU, plusToStress, pronounceText, ruRule, STRESS, stripStress, wordKey, wordsInText } from "./pronounce";

describe("#572 правило произношения по буквам", () => {
  it("все девять казахских букв → русские, регистр сохраняется", () => {
    expect(ruRule("ү ө қ ғ ұ і ә ң һ")).toBe("у о к г у и э н х");
    expect(ruRule("Ү Ө Қ Ғ Ұ І Ә Ң Һ")).toBe("У О К Г У И Э Н Х");
    expect(Object.keys(KK_TO_RU)).toHaveLength(18);
  });

  it("имена и места словаря", () => {
    expect(ruRule("Үштөбе")).toBe("Уштобе");
    expect(ruRule("Бибігүл")).toBe("Бибигул");
    expect(ruRule("Сәуле")).toBe("Сэуле");
    expect(ruRule("Қаратал")).toBe("Каратал");
    expect(ruRule("Ғалым Құлов")).toBe("Галым Кулов");
    expect(ruRule("Анна Петровна")).toBe("Анна Петровна"); // русское — без изменений
  });

  it("hasKazakhLetters / stripStress / wordKey", () => {
    expect(hasKazakhLetters("Үштөбе")).toBe(true);
    expect(hasKazakhLetters("Уштобе")).toBe(false);
    expect(stripStress(`Уштобе${STRESS}`)).toBe("Уштобе");
    expect(wordKey("  Анна   Петровна ")).toBe("анна петровна");
  });

  it("plusToStress: «Уштобе+» и «Уштобе'» → знак ударения после гласной", () => {
    expect(plusToStress("Уштобе+")).toBe(`Уштобе${STRESS}`);
    expect(plusToStress("Бибигу'ль")).toBe(`Бибигу${STRESS}ль`);
    expect(plusToStress("Ким+")).toBe("Ким+"); // после согласной — не ударение
  });
});

describe("#572 форма от модели: только ударение", () => {
  it("та же форма с одним знаком ударения после гласной — принимаем", () => {
    expect(acceptSay("Уштобе", `Уштобе${STRESS}`)).toBe(`Уштобе${STRESS}`);
    expect(acceptSay("Анна Петровна", `А${STRESS}нна Петро${STRESS}вна`)).toBe(`А${STRESS}нна Петро${STRESS}вна`);
  });

  it("е ↔ э и е ↔ ё — можно (так звучат имена)", () => {
    expect(acceptSay("Уштобе", `Уштобэ${STRESS}`)).toBe(`Уштобэ${STRESS}`);
  });

  it("другие буквы, лишние слова, два ударения в слове, ударение после согласной — нет", () => {
    expect(acceptSay("Уштобе", "Уш-Тобе")).toBeNull();
    expect(acceptSay("Уштобе", `Талдыкорган${STRESS}`)).toBeNull();
    expect(acceptSay("Уштобе", `У${STRESS}штобе${STRESS}`)).toBeNull();
    expect(acceptSay("Уштобе", `Уш${STRESS}тобе`)).toBeNull();
    expect(acceptSay("Уштобе", "")).toBeNull();
  });
});

describe("#572 текст для синтеза", () => {
  const words = [
    { word: "Үштөбе", say: `Уштобе${STRESS}` },
    { word: "Бибігүл", say: `Бибигу${STRESS}л` },
    { word: "Анна Петровна", say: `А${STRESS}нна Петро${STRESS}вна` },
    { word: "Анна", say: `А${STRESS}нна` },
  ];

  it("слово словаря → форма произношения; на экране текст не меняется (функция чистая)", () => {
    const shown = "Вы говорили, что выросли в Үштөбе. Каким был ваш дом?";
    expect(pronounceText(shown, words)).toBe(`Вы говорили, что выросли в Уштобе${STRESS}. Каким был ваш дом?`);
    expect(shown).toContain("Үштөбе");
  });

  it("короткое окончание сохраняется, регистр первой буквы — как в тексте", () => {
    expect(pronounceText("А Бібігүлге кто помогал?", words)).toBe("А Бибигулге кто помогал?"); // другое написание — правило букв
    expect(pronounceText("А бибігүлге кто помогал?", [{ word: "Бибігүл", say: `Бибигу${STRESS}л` }])).toBe(`А бибигу${STRESS}лге кто помогал?`);
  });

  it("фраза из двух слов раньше одного; оставшиеся казахские буквы — правилом", () => {
    expect(pronounceText("Анна Петровна и Анна жили в Қаратале", words)).toBe(
      `А${STRESS}нна Петро${STRESS}вна и А${STRESS}нна жили в Каратале`,
    );
  });

  it("слово внутри другого слова не трогаем", () => {
    expect(pronounceText("Аннушка пришла", words)).toBe("Аннушка пришла");
  });

  it("wordsInText: точно и с окончанием до трёх букв", () => {
    expect(wordsInText("Расскажите про Үштөбе и Бибігүлге", ["Үштөбе", "Бибігүл", "Алматы"])).toEqual(["Үштөбе", "Бибігүл"]);
  });
});
