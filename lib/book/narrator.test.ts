import { describe, expect, it } from "vitest";
import { genderFromAnswers, genderFromName, narratorGender, voiceCaption } from "./narrator";

// Тексты — как у «Сәуле Ахметқызы» (staging, книга Ахметқызы) и демо Ким
const SAULE = [
  "Родилась я в Уштөбе весной 1949 года. Жили мы в саман үй на краю города.",
  "Иногда брал меня в кабину, и я сидела как царица.",
  "Пятый класс, 32 ребенка. Я так волновалась, что забыла перекличку.",
];
const KIM = ["Я родился в 1940 году в Уштобе.", "Потом я работал на тракторе, и я был бригадиром."];

describe("#415 пол рассказчика", () => {
  it("по формам глаголов в русских ответах", () => {
    expect(genderFromAnswers(SAULE)).toBe("f");
    expect(genderFromAnswers(KIM)).toBe("m");
    expect(genderFromAnswers(["Жили мы на краю города. Папа работал шофёром."])).toBeNull(); // не о себе
    expect(genderFromAnswers(["Я сидела дома.", "Я пошёл в школу."])).toBeNull(); // поровну — не угадываем
    expect(genderFromAnswers([null, ""])).toBeNull();
  });

  it("по имени — только явное", () => {
    expect(genderFromName("Пак Мария Николаевна")).toBe("f");
    expect(genderFromName("Сәуле Ахметқызы")).toBe("f");
    expect(genderFromName("Тен Иван Петрович")).toBe("m");
    expect(genderFromName("Ким Чер Су")).toBeNull();
  });

  it("порядок: рассказчик → древо → ответы → имя → нейтрально", () => {
    expect(narratorGender({ storyteller: "m", entity: "f", answers: SAULE })).toBe("m");
    expect(narratorGender({ storyteller: null, entity: "f", answers: KIM })).toBe("f");
    expect(narratorGender({ answers: SAULE, name: "Тен Иван Петрович" })).toBe("f");
    expect(narratorGender({ answers: [], name: "Тен Иван Петрович" })).toBe("m");
    expect(narratorGender({ answers: [], name: "Ким Чер Су" })).toBeNull();
  });

  it("подпись QR", () => {
    expect(voiceCaption("f")).toBe("Послушайте этот рассказ её голосом");
    expect(voiceCaption("m")).toBe("Послушайте этот рассказ его голосом");
    expect(voiceCaption(null)).toBe("Послушайте этот рассказ голосом рассказчика");
  });
});
