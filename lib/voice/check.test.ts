// Г2: автопроверка дубля — сравнение распознанного с текстом фразы (чистые функции).
import { describe, expect, it } from "vitest";
import { checkHeard, checkOf, checkReason, compareHeard, detectLang, retakeIndex, retakeNumber, sameLang, tokens } from "./check";

describe("Г2 язык распознанного", () => {
  it("по письму и буквам языка", () => {
    expect(detectLang("How did your family celebrate?")).toBe("en");
    expect(detectLang("Ailenizde bayramlar nasıl kutlanırdı?")).toBe("tr");
    expect(detectLang("어린 시절 어디에서 사셨어요?")).toBe("ko");
    expect(detectLang("Сіздің балалық шағыңыз қайда өтті?")).toBe("kk");
    expect(detectLang("Де минуло ваше дитинство і юність?")).toBe("uk");
    expect(detectLang("Где прошло ваше детство?")).toBe("ru");
    expect(detectLang("…")).toBe("other");
  });

  it("брак: английская фраза прозвучала по-русски — язык не тот", () => {
    expect(sameLang("Tell me about your mother.", "Расскажите о вашей маме.", "en").ok).toBe(false);
    expect(sameLang("Tell me about your mother.", "Tell me about your mother.", "en").ok).toBe(true);
  });

  it("брак: казахская фраза прозвучала по-русски (казахские буквы потерялись)", () => {
    const r = sameLang("Әкеңіз туралы айтып беріңізші.", "Экениз туралы айтып бериниз.", "kk");
    expect(r.ok).toBe(false);
    expect(r.heardLang).toBe("ru");
  });

  it("брак: украинская фраза с русскими буквами (ы э ъ ё)", () => {
    expect(sameLang("Розкажіть про маму.", "Расскажыте про маму.", "uk").ok).toBe(false);
  });

  it("фраза без своих букв: хватает того же письма; распознанное со своими буквами — тоже свой язык", () => {
    expect(sameLang("Rahmet.", "Rahmet.", "tr").ok).toBe(true);
    expect(sameLang("Anne", "Anneniz", "tr").ok).toBe(true);
    expect(sameLang("Рахмет.", "Рахмет.", "kk").ok).toBe(true);
  });
});

describe("Г2 сравнение слов", () => {
  it("без пунктуации и регистра; турецкий нижний регистр (İ → i, I → ı)", () => {
    expect(tokens("Hello, World! — it's me.", "en")).toEqual(["hello", "world", "it's", "me"]);
    expect(tokens("İstanbul'da IŞIK", "tr")).toEqual(["istanbul'da", "ışık"]);
    expect(tokens("Ещё раз", "kk")).toEqual(["еще", "раз"]);
  });

  it("корейский — по слогам, пробелы распознавания не важны", () => {
    const r = compareHeard("어린 시절 어디에서 사셨어요?", "어린시절 어디에서 사셨어요", "ko");
    expect(r.ok).toBe(true);
    expect(r.match).toBe(1);
  });

  it("совпадение ≥ 90 % проходит; потеряно слово в короткой фразе — нет", () => {
    expect(compareHeard("Tell me about your mother.", "tell me about your mother", "en").ok).toBe(true);
    const r = compareHeard("Tell me about your mother.", "Tell me about mother.", "en");
    expect(r.ok).toBe(false);
    expect(r.reason).toMatch(/совпадение 80 %/);
  });

  it("лишние слова — брак; из инструкции стиля — помечены", () => {
    const style = "Speak warmly and slowly, like a caring interviewer.";
    const r = compareHeard("Tell me about your mother.", "Speak warmly. Tell me about your mother.", "en", style);
    expect(r.ok).toBe(false);
    expect(r.extra).toEqual(["speak", "warmly"]);
    expect(r.fromStyle).toEqual(["speak", "warmly"]);
    expect(r.reason).toMatch(/лишние слова: «speak», «warmly» \(есть из инструкции стиля\)/);
  });

  it("число цифрой может прозвучать словами — не лишнее", () => {
    expect(compareHeard("Chapter 3.", "Chapter three.", "en").ok).toBe(true);
    expect(compareHeard("Chapter 21.", "Chapter twenty one.", "en").ok).toBe(true);
    // до двух слов на число — не лишние (число словами); больше — лишние
    expect(compareHeard("Chapter 3.", "Chapter three. Please say it.", "en").ok).toBe(false);
  });

  it("распознано пусто — брак", () => {
    const r = compareHeard("Hello.", "  ", "en");
    expect(r.ok).toBe(false);
    expect(r.empty).toBe(true);
  });

  it("брак языка ловится и при совпадении слов транслитом", () => {
    const r = compareHeard("Әже туралы айтыңызшы.", "Әже туралы айтыңызшы.", "kk");
    expect(r.ok).toBe(true);
    expect(compareHeard("Әже туралы айтыңызшы.", "Аже туралы айтынызшы.", "kk").ok).toBe(false);
  });
});

describe("Г2 итог в строке клипа", () => {
  it("ok / fail, причина и распознанный текст", () => {
    const ok = checkOf(compareHeard("Hello there.", "Hello there", "en"), "Hello there");
    expect(ok.check_status).toBe("ok");
    expect(ok.check_score).toBeNull();
    expect(checkHeard(ok.check_note)).toBe("Hello there");
    const bad = checkOf(compareHeard("Hello there.", "Привет", "en"), "Привет");
    expect(bad.check_status).toBe("fail");
    expect(checkReason(bad.check_note)).toMatch(/язык: ru вместо en/);
  });

  it("оценка носителя ниже 3 — брак (когда оценка будет)", () => {
    expect(checkOf(compareHeard("Hello.", "Hello", "en"), "Hello", 2).check_status).toBe("fail");
    expect(checkOf(compareHeard("Hello.", "Hello", "en"), "Hello", 4).check_status).toBe("ok");
  });

  it("номер повтора дубля в слоте", () => {
    expect(retakeIndex(4, 4)).toBe(0);
    expect(retakeIndex(retakeNumber(4, 1), 4)).toBe(1);
    expect(retakeIndex(retakeNumber(4, 2), 4)).toBe(2);
  });
});
