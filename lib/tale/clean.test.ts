// #523: подстраховка кодом после модели — кириллица в промпте картинки, латинская буква внутри русского слова.
import { describe, expect, it } from "vitest";
import { fixMixedScript, latinPrompt } from "./clean";

describe("fixMixedScript — латинская буква-двойник в русском слове", () => {
  it("«мечтa» (латинская a) → «мечта»; заглавные и несколько букв", () => {
    expect(fixMixedScript("Его мечтa сбылась.")).toBe("Его мечта сбылась.");
    expect(fixMixedScript("Жил-был Ежонoк у peки")).toBe("Жил-был Ежонок у реки");
    expect(fixMixedScript("Cтарый Сурок")).toBe("Старый Сурок");
  });
  it("латинские слова, корё мар латиницей и настоящие смеси не трогаем", () => {
    expect(fixMixedScript("kuksi и Alina")).toBe("kuksi и Alina");
    expect(fixMixedScript("Кукси, бауырсак, апа")).toBe("Кукси, бауырсак, апа");
    expect(fixMixedScript("словоqz")).toBe("словоqz"); // q, z — не двойники: не угадываем
  });
});

describe("latinPrompt — промпт картинки только латиницей", () => {
  const heroes = [
    { name: "Птичка-Иволга", look: "a small golden oriole with a green scarf." },
    { name: "мама Журавлиха", look: "a tall grey mother crane with a red cap" },
    { name: "Ежонок", look: "a tiny hedgehog with a blue backpack" },
    { name: "Сурок", look: "бурый сурок" }, // внешность не по-английски — подставлять нечего
  ];
  it("имя героя в любом падеже → его внешность из look", () => {
    expect(latinPrompt("Птичка-Иволга sings on a birch branch at dawn", heroes)).toBe("a small golden oriole with a green scarf sings on a birch branch at dawn");
    expect(latinPrompt("«Птичку-Иволгу» meets мама Журавлиха by the lake", heroes)).toBe(
      "a small golden oriole with a green scarf meets a tall grey mother crane with a red cap by the lake",
    );
    expect(latinPrompt("Ежонка carries an apple", heroes)).toBe("a tiny hedgehog with a blue backpack carries an apple");
  });
  it("прочие русские слова убираем; пустые кавычки и скобки — тоже", () => {
    expect(latinPrompt("Сурок (старый) looks at the steppe, warm evening light", heroes)).toBe("looks at the steppe, warm evening light");
    expect(latinPrompt("a cozy house, «Дом», evening", [])).toBe("a cozy house, evening");
    expect(latinPrompt("Только русские слова", [])).toBe("a gentle fairy-tale scene");
  });
  it("английский промпт не меняется (сказка 1.0 и уже чистые промпты — байт в байт)", () => {
    const p = "A small grey crane chick with a blue scarf flies over the wide steppe; soft morning light.";
    expect(latinPrompt(p, heroes)).toBe(p);
    expect(latinPrompt(latinPrompt("Ежонок walks", heroes), heroes)).toBe(latinPrompt("Ежонок walks", heroes));
  });
});
